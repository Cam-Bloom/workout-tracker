import { Hono } from 'hono'
import type { Auth } from './auth/auth.ts'
import { signedIn } from './auth/signedIn.ts'
import { checkedBody } from './checkedBody.ts'
import type { Database } from './db/database.ts'
import { sessionInput, settingsInput, workoutInput } from './training/input.ts'
import { readTraining } from './training/read.ts'
import { saveSession, saveSettings, saveWorkout } from './training/save.ts'

/** Every address the API answers. */
export function createApi(db: Database, auth: Auth) {
  return new Hono()
    .basePath('/api')
    .all('/auth/*', (c) => auth.handler(c.req.raw))
    .get('/training', signedIn(auth), async (c) => c.json(await readTraining(db, c.var.userId)))
    .put('/workouts', signedIn(auth), checkedBody(workoutInput), async (c) => {
      const result = await saveWorkout(db, c.var.userId, c.req.valid('json'))
      return c.json({ result }, result === 'not yours' ? 409 : 200)
    })
    .put('/sessions', signedIn(auth), checkedBody(sessionInput), async (c) => {
      const result = await saveSession(db, c.var.userId, c.req.valid('json'))
      return c.json({ result }, result === 'not yours' ? 409 : 200)
    })
    .put('/settings', signedIn(auth), checkedBody(settingsInput), async (c) =>
      c.json({ result: await saveSettings(db, c.var.userId, c.req.valid('json')) }),
    )
}
