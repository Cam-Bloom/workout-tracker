import type { Moment } from '@workout/rules'
import type { Session, Settings, Workout } from '@workout/shared'
import { clear, createStore, get, getMany, promisifyRequest, set, setMany, update, type UseStore } from 'idb-keyval'
import type { Account } from '../account/signIn'
import { momentAfter } from './moment'

// Everything you make or log is saved in the browser's database on your phone (IndexedDB).
// Each function finishes once it's really saved. So wait for it before you show a set as logged.

const LONGEST_WAIT = 4000

let store = openStore()

let tellSaved = () => {}

/** Calls this after you've made or changed anything. */
export function afterEverySave(tell: () => void) {
  tellSaved = tell
}

export async function saveSession(session: Session): Promise<void> {
  await withStore((store) => set(`session:${session.id}`, session, store))
  tellSaved()
}

type Change<T> = (saved: T, moment: Moment) => T

/** Changes a workout you're doing, or did, and gives back the new one. */
export function changeSession(id: string, change: Change<Session>): Promise<Session> {
  return changeSaved(`session:${id}`, change)
}

/** Changes a workout you can start, and gives back the new one. */
export function changeWorkout(id: string, change: Change<Workout>): Promise<Workout> {
  return changeSaved(`workout:${id}`, change)
}

/** Changes a workout you're doing, and the one it came from. If something goes wrong, neither is saved. */
export async function changeSessionAndWorkout(
  [sessionId, changeSession]: [string, Change<Session>],
  [workoutId, changeWorkout]: [string, Change<Workout>],
): Promise<{ session: Session; workout: Workout }> {
  const changed = await withStore((store) =>
    store('readwrite', async (records) => {
      const oldSession = await promisifyRequest<Session | undefined>(records.get(`session:${sessionId}`))
      const oldWorkout = await promisifyRequest<Workout | undefined>(records.get(`workout:${workoutId}`))
      if (!oldSession || !oldWorkout) throw new Error('One of them isn’t on this phone')

      const session = changeSession(oldSession, momentAfter(oldSession.updatedAt))
      const workout = changeWorkout(oldWorkout, momentAfter(oldWorkout.updatedAt))
      try {
        records.put(session, `session:${sessionId}`)
        records.put(workout, `workout:${workoutId}`)
      } catch (error) {
        // The browser would still save the first one.
        records.transaction.abort()
        throw error
      }
      await promisifyRequest(records.transaction)
      return { session, workout }
    }),
  )
  tellSaved()
  return changed
}

/**
 * Starts from the copy on your phone. Reading and saving happen together, so an old copy in another tab can't replace a
 * newer one.
 */
async function changeSaved<T extends { updatedAt: string }>(key: string, change: Change<T>): Promise<T> {
  let changed: T | undefined
  await withStore((store) =>
    update<T>(
      key,
      (saved) => {
        if (!saved) throw new Error(`There's no "${key}" on this phone`)
        changed = change(saved, momentAfter(saved.updatedAt))
        return changed
      },
      store,
    ),
  )
  if (!changed) throw new Error('It saved without making the change')
  tellSaved()
  return changed
}

/** Saves all of them, or none if something goes wrong. */
export async function saveWorkouts(workouts: Workout[]): Promise<void> {
  await withStore((store) => setMany(workouts.map((workout) => [`workout:${workout.id}`, workout]), store))
  tellSaved()
}

export function readSession(id: string): Promise<Session | undefined> {
  return withStore((store) => get<Session>(`session:${id}`, store))
}

export function readWorkout(id: string): Promise<Workout | undefined> {
  return withStore((store) => get<Workout>(`workout:${id}`, store))
}

/** The one a session came from, if you've still got it. */
export async function readItsWorkout({ workoutId }: Session): Promise<Workout | undefined> {
  const workout = workoutId === null ? undefined : await readWorkout(workoutId)
  return workout?.deletedAt === null ? workout : undefined
}

export function readSessions(): Promise<Session[]> {
  return withStore((store) => readAll<Session>('session:', store))
}

export function readWorkouts(): Promise<Workout[]> {
  return withStore((store) => readAll<Workout>('workout:', store))
}

export type Training = { workouts: Workout[]; sessions: Session[]; settings: Settings | null }

/** Something your account hasn't got, and the API address it goes to. */
export type Unsent =
  | { id: string; address: '/api/workouts'; record: Workout }
  | { id: string; address: '/api/sessions'; record: Session }
  | { id: 'settings'; address: '/api/settings'; record: Settings }

// `sent:<id>` is the `updatedAt` your account has. If the one on the phone is different, it needs sending.

/** Everything that's new or changed since it was last sent. */
export async function readUnsent(): Promise<Unsent[]> {
  const [workouts, sessions, settings] = await Promise.all([readWorkouts(), readSessions(), readSettings()])
  const all: Unsent[] = [
    ...workouts.map((record) => ({ id: record.id, address: '/api/workouts' as const, record })),
    ...sessions.map((record) => ({ id: record.id, address: '/api/sessions' as const, record })),
    { id: 'settings', address: '/api/settings', record: settings },
  ]
  const sent = await withStore((store) => getMany<string>(all.map(({ id }) => `sent:${id}`), store))
  return all.filter(({ record }, index) => (sent[index] ? sent[index] !== record.updatedAt : isWorthSending(record)))
}

/**
 * Your account doesn't need one you deleted before it was ever sent, or started without logging a set, or settings you
 * haven't changed.
 */
function isWorthSending(record: Unsent['record']): boolean {
  if (!('deletedAt' in record)) return record.updatedAt !== firstSettings.updatedAt
  const isEmpty = 'startedAt' in record && record.exercises.every(({ logged }) => logged.length === 0)
  return record.deletedAt === null && !isEmpty
}

export function markSent({ id, record }: Unsent): Promise<void> {
  return withStore((store) => set(`sent:${id}`, record.updatedAt, store))
}

/**
 * Puts what's in your account on the phone, unless the phone has something newer. Says if it changed anything.
 * If you've signed out since asking for it, it isn't kept.
 */
export function saveFromAccount(accountId: string, { workouts, sessions, settings }: Training): Promise<boolean> {
  const inAccount = [
    ...workouts.map((record) => ({ key: `workout:${record.id}`, id: record.id, record })),
    ...sessions.map((record) => ({ key: `session:${record.id}`, id: record.id, record })),
    ...(settings ? [{ key: 'settings', id: 'settings', record: settings }] : []),
  ]
  return withStore((store) =>
    store('readwrite', async (records) => {
      // In the same go as saving it, so signing out can't clear the phone in between.
      const account = await promisifyRequest<Account | undefined>(records.get('account'))
      if (account?.id !== accountId) return false

      let changed = false
      for (const { key, id, record } of inAccount) {
        const mine = await promisifyRequest<Unsent['record'] | undefined>(records.get(key))
        if (!mine || mine.updatedAt < record.updatedAt) {
          records.put(record, key)
          changed = true
        }
        records.put(record.updatedAt, `sent:${id}`)
      }
      records.put(true, 'hasSeenAccount')
      await promisifyRequest(records.transaction)
      return changed
    }),
  )
}

// The oldest time there is, so anything you choose is newer.
const firstSettings: Settings = { restStartsItself: true, restSound: true, updatedAt: new Date(0).toISOString() }

export async function readSettings(): Promise<Settings> {
  const saved = await withStore((store) => get<Settings>('settings', store))
  return { ...firstSettings, ...saved }
}

export async function changeSettings(changed: Partial<Omit<Settings, 'updatedAt'>>): Promise<Settings> {
  const settings = await readSettings()
  const { now } = momentAfter(settings.updatedAt)
  const next = { ...settings, ...changed, updatedAt: now }
  await withStore((store) => set('settings', next, store))
  tellSaved()
  return next
}

export function saveAccount(account: Account): Promise<void> {
  return withStore((store) => set('account', account, store))
}

/** Who's signed in, if anyone. */
export function readAccount(): Promise<Account | undefined> {
  return withStore((store) => get<Account>('account', store))
}

/** Whether this phone's ever had what's in your account, even if that was nothing. */
export async function hasSeenAccount(): Promise<boolean> {
  return (await withStore((store) => get<boolean>('hasSeenAccount', store))) ?? false
}

/** Everything goes. For signing out, once it's all in your account. */
export function clearPhone(): Promise<void> {
  return withStore((store) => clear(store))
}

/** Phones can clear a website's data when they're short of space. This asks yours not to. */
export async function askToKeepData(): Promise<void> {
  // Older phones don't have it, and it's fine if yours says no.
  await navigator.storage?.persist?.().catch(() => false)
}

function openStore(): UseStore {
  return createStore('workout-tracker', 'records')
}

function readAll<T>(prefix: string, store: UseStore): Promise<T[]> {
  const keys = IDBKeyRange.bound(prefix, `${prefix}\uffff`)
  return store('readonly', (records) => promisifyRequest<T[]>(records.getAll(keys)))
}

/** iPhones can drop the connection while the app's in the background, so this tries once more on a new one. */
async function withStore<T>(work: (store: UseStore) => Promise<T>): Promise<T> {
  try {
    return await inTime(store, work)
  } catch {
    store = openStore()
    return inTime(store, work)
  }
}

/**
 * Safari can also leave it waiting for ever, with no error, so this gives up after a while.
 * It cancels the save too. If it went through later, trying again would save it twice.
 */
function inTime<T>(store: UseStore, work: (store: UseStore) => Promise<T>): Promise<T> {
  let gaveUp = false
  let transaction: IDBTransaction | undefined
  const cancellable: UseStore = (mode, use) =>
    store(mode, (records) => {
      if (gaveUp) throw new Error('This came too late')
      transaction = records.transaction
      return use(records)
    })

  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      gaveUp = true
      reject(new Error('Your phone took too long to save or load'))
      transaction?.abort()
    }, LONGEST_WAIT)
    work(cancellable)
      .then(resolve, reject)
      .finally(() => clearTimeout(timer))
  })
}
