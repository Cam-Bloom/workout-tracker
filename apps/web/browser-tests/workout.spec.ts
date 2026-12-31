import { expect, test, type Locator, type Page, type Route } from '@playwright/test'
import type { Training } from '../app/phone/storage'

test.beforeEach(async ({ page }) => {
  await page.goto('/plans/upper-legs-4')
  await tap(page.getByRole('button', { name: 'Add to my workouts' }))
  await expect(page.getByText('Next up')).toBeVisible()
})

test('log a set with no signal, close the app, and carry on', async ({ page, context }) => {
  // The app's files are saved on the first visit. This waits until they are.
  await page.evaluate(() => navigator.serviceWorker.ready)
  await context.setOffline(true)
  await page.reload()

  await start(page)
  await tap(page.getByRole('button', { name: 'Log set 1' }))
  await expect(page.getByRole('timer')).toBeVisible()
  await page.close()

  const reopened = await context.newPage()
  await reopened.goto('/')
  await expect(reopened.getByRole('heading', { name: 'Bench press' })).toBeVisible()
  await expect(reopened.getByText('60 kg × 5')).toBeVisible()
  await expect(reopened.getByRole('button', { name: 'I’ve done set 2' })).toBeVisible()
})

test('a double tap logs one set', async ({ page }) => {
  await start(page)
  await doubleTap(page.getByRole('button', { name: 'Log set 1' }))
  await expect(page.getByRole('button', { name: 'I’ve done set 2' })).toBeVisible()
})

test('a double tap can’t press something that’s just come up under your finger', async ({ page }) => {
  await start(page)
  const logged = page.getByRole('button', { name: 'Undo' })

  // The list closes, and "Log set 1" is under it.
  await tap(page.getByRole('button', { name: /see all/ }))
  await tap(page.getByRole('button', { name: 'Add exercises' }))
  await tap(page.getByRole('button', { name: /^Back squat/ }))
  await doubleTap(page.getByRole('button', { name: 'Add 1 exercise' }))
  await expect(page.getByText('1 of 7')).toBeVisible()
  await expect(logged).toBeHidden()

  // The exercise list opens, and one tap on it would swap.
  await tap(page.getByRole('button', { name: 'Change this' }))
  await doubleTap(page.getByRole('button', { name: 'Something else' }))
  await expect(page.getByRole('heading', { name: 'Instead of Bench press' })).toBeVisible()
  await tap(page.getByRole('button', { name: 'Cancel' }))

  // The question has its own Remove, in the same place.
  await tap(page.getByRole('button', { name: 'Log set 1' }))
  await tap(page.getByRole('button', { name: 'I’ve done set 2' }))
  await tap(page.getByRole('button', { name: /see all/ }))
  await tap(page.getByRole('button', { name: 'Finish now' }))
  await tap(page.getByRole('button', { name: /^Bench press/ }))
  await doubleTap(page.getByRole('group', { name: 'Set 1' }).getByRole('button', { name: 'Remove' }))
  await expect(page.getByText('Remove set 1?')).toBeVisible()
})

test('an old tab can’t lose what you logged in another', async ({ page, context }) => {
  await start(page)
  const other = await context.newPage()
  await other.goto(page.url())
  await pickWeight(other)
  await tap(other.getByRole('button', { name: 'Log set 1' }))
  await tap(other.getByRole('button', { name: 'I’ve done set 2' }))
  await expect(other.getByRole('button', { name: 'I’ve done set 3' })).toBeVisible()

  await tap(page.getByRole('button', { name: 'Log set 1' }))
  await expect(page.getByRole('button', { name: 'I’ve done set 3' })).toBeVisible()
})

test('the number pad stays open if your rest ends while you’re typing', async ({ page }) => {
  await page.clock.install()
  await page.goto('/')
  await start(page)
  await tap(page.getByRole('button', { name: 'Log set 1' }))
  await expect(page.getByRole('timer')).toBeVisible()
  await tap(page.getByRole('button', { name: /^60/ }))
  const pad = page.getByRole('dialog')
  await tap(pad.getByRole('button', { name: '7', exact: true }))

  await page.clock.runFor('03:00')
  await expect(page.getByRole('timer')).toBeHidden()

  await tap(pad.getByRole('button', { name: '0', exact: true }))
  await tap(pad.getByRole('button', { name: 'Done' }))
  await expect(page.getByRole('button', { name: /^70/ })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Log set 2' })).toBeVisible()
})

test('going back closes the exercise list, and keeps what you’ve built', async ({ page }) => {
  await tap(page.getByRole('link', { name: 'New workout' }))
  await tap(page.getByRole('button', { name: 'Add exercises' }))
  const list = page.getByRole('dialog', { name: 'Add exercises' })
  await tap(list.getByRole('button', { name: /^Back squat/ }))
  await tap(list.getByRole('button', { name: 'Add 1 exercise' }))
  await expect(list).toBeHidden()

  await tap(page.getByRole('button', { name: 'Add exercises' }))
  await expect(list).toBeVisible()
  await page.goBack()
  await expect(list).toBeHidden()
  await expect(page.getByRole('button', { name: /^Back squat/ })).toBeVisible()

  await page.goBack()
  await expect(page.getByRole('dialog', { name: 'Leave without saving?' })).toBeVisible()
})

test('a keyboard keeps its place when the exercise changes', async ({ page }) => {
  await start(page)
  await tap(page.getByRole('button', { name: 'Change this' }))
  await page.getByRole('button', { name: 'Skip it today' }).press('Enter')
  await tap(page.getByRole('dialog').getByRole('button', { name: 'Cancel' }))
  await expect(page.getByRole('heading', { name: 'Barbell row', exact: true })).toBeVisible()
  await expect(page.getByRole('main')).toBeFocused()
})

test('what you log with no signal is saved online when it comes back', async ({ page, context }, { project }) => {
  await signIn(page, `${project.name}@example.com`)
  await start(page)
  await tap(page.getByRole('button', { name: 'Log set 1' }))
  await expect.poll(() => setsOnline(page)).toBe(1)

  await context.setOffline(true)
  await tap(page.getByRole('button', { name: 'I’ve done set 2' }))
  await tap(page.getByRole('button', { name: 'I’ve done set 3' }))
  await expect(page.getByText('Bench press, set 3')).toBeVisible()
  expect(await setsOnline(page)).toBe(1)

  await context.setOffline(false)
  await expect.poll(() => setsOnline(page)).toBe(3)
})

test('a setting you change on another phone changes on this one too', async ({ page, browser }, { project }) => {
  const email = `settings-${project.name}@example.com`
  await signIn(page, email)
  await tap(page.getByRole('link', { name: 'Account' }))
  const beep = page.getByRole('switch', { name: 'Beep when it’s over' })
  await expect(beep).toBeChecked()

  const otherPhone = await (await browser.newContext(project.use)).newPage()
  await otherPhone.goto('/')
  await signIn(otherPhone, email)
  await tap(otherPhone.getByRole('link', { name: 'Account' }))
  await tap(otherPhone.getByRole('switch', { name: 'Beep when it’s over' }))

  // Going back to the app asks for the newest. It's tried a few times, in case the other phone's still sending.
  await expect(async () => {
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
    await expect(beep).not.toBeChecked({ timeout: 1000 })
  }).toPass({ timeout: 8000 })
})

test('going back to your old phone doesn’t undo what you did on another one', async ({ page, browser }, { project }) => {
  const email = `two-phones-${project.name}@example.com`
  await signIn(page, email)
  await start(page)
  await tap(page.getByRole('button', { name: 'Log set 1' }))
  await expect.poll(() => setsOnline(page)).toBe(1)
  await page.goto('about:blank')

  const otherPhone = await (await browser.newContext(project.use)).newPage()
  await otherPhone.goto('/')
  await signIn(otherPhone, email)
  await tap(otherPhone.getByRole('button', { name: 'I’ve done set 2' }))
  await tap(otherPhone.getByRole('button', { name: 'I’ve done set 3' }))
  await expect.poll(() => setsOnline(otherPhone)).toBe(3)

  await page.goto('/')
  await expect(page.getByText('Bench press, set 3')).toBeVisible()
  await tap(page.getByRole('button', { name: 'Undo' }))
  await expect.poll(() => setsOnline(page)).toBe(2)
})

test.describe('when the API is slow or goes wrong', () => {
  // The part that works with no signal would hide these requests from the test.
  test.use({ serviceWorkers: 'block' })

  test('fixing the code while it’s being checked still signs you in', async ({ page }, { project }) => {
    const email = `typo-${project.name}@example.com`
    const code = await sendCode(page, email)
    await page.route('**/api/auth/sign-in/email-otp', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1000))
      await route.continue()
    })
    const wrong = code.slice(0, 5) + ((Number(code[5]) + 1) % 10)
    await page.getByLabel('Six numbers').fill(wrong)
    await page.getByLabel('Six numbers').fill(code)
    await expect(page.getByRole('link', { name: 'Account' })).toBeVisible()
  })

  test('if deleting your account goes wrong, you can try again with the same code', async ({ page }, { project }) => {
    await typeCodeToDelete(page, `delete-${project.name}@example.com`)
    await page.route('**/api/auth/delete-user', (route) => route.fulfill({ status: 500, json: {} }), { times: 1 })
    await tap(page.getByRole('button', { name: 'Delete it all' }))
    await expect(page.getByText('That isn’t working right now')).toBeVisible()
    await tap(page.getByRole('button', { name: 'Delete it all' }))
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible()
  })

  test('if your account’s deleted but the answer gets lost, trying again finishes it', async ({ page }, { project }) => {
    await typeCodeToDelete(page, `lost-${project.name}@example.com`)
    const loseAnswer = async (route: Route) => {
      await route.fetch()
      await route.abort()
    }
    await page.route('**/api/auth/delete-user', loseAnswer, { times: 1 })
    await tap(page.getByRole('button', { name: 'Delete it all' }))
    await expect(page.getByText('You need signal for that')).toBeVisible()
    await tap(page.getByRole('button', { name: 'Delete it all' }))
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible()
  })
})

async function signIn(page: Page, email: string) {
  const code = await sendCode(page, email)
  await page.getByLabel('Six numbers').fill(code)
  await expect(page.getByLabel('Six numbers')).toBeHidden()
}

/** Signs in, then stops just before the last tap. */
async function typeCodeToDelete(page: Page, email: string) {
  await signIn(page, email)
  await tap(page.getByRole('link', { name: 'Account' }))
  await tap(page.getByRole('link', { name: 'Delete my account' }))
  await tap(page.getByRole('button', { name: 'Send me a code' }))
  await page.getByLabel('Six numbers').fill(await newestCode(page, email))
}

/** Starts from the home screen, and stops on the page that asks for the code. */
async function sendCode(page: Page, email: string): Promise<string> {
  await tap(page.getByRole('link', { name: 'Sign in' }))
  await page.getByLabel('Your email').fill(email)
  await tap(page.getByRole('button', { name: 'Send me a code' }))
  return newestCode(page, email)
}

async function newestCode(page: Page, email: string): Promise<string> {
  await expect(page.getByLabel('Six numbers')).toBeVisible()
  return (await page.request.get(`/api/code-for/${email}`)).text()
}

/** Asks the API. This doesn't go through the page, so it works while the page has no signal. */
async function setsOnline(page: Page): Promise<number> {
  const { user } = await (await page.request.get('/api/auth/get-session')).json()
  const response = await page.request.get('/api/training', { headers: { 'x-account': user.id } })
  const { sessions }: Training = await response.json()
  return sessions.flatMap(({ exercises }) => exercises).flatMap(({ logged }) => logged).length
}

/** Starts the first workout, with 60 kg for the first exercise. */
async function start(page: Page) {
  await tap(page.getByRole('button', { name: 'Start Upper body 1' }))
  await pickWeight(page)
}

/** It asks for a weight by itself the first time you do an exercise. */
async function pickWeight(page: Page) {
  const pad = page.getByRole('dialog')
  await tap(pad.getByRole('button', { name: '6', exact: true }))
  await tap(pad.getByRole('button', { name: '0', exact: true }))
  await tap(pad.getByRole('button', { name: 'Done' }))
  await expect(pad).toBeHidden()
}

/** Waits first, like a person would. A quick tap on something new is ignored, see doubleTaps.ts. */
async function tap(target: Locator) {
  await expect(target).toBeVisible()
  await target.page().waitForTimeout(750)
  await target.tap()
}

/** Two quick taps in the same place, whatever's there by the second one. */
async function doubleTap(target: Locator) {
  await expect(target).toBeVisible()
  await target.page().waitForTimeout(750)
  const box = await target.boundingBox()
  if (!box) throw new Error('There’s nothing to tap')
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
  await target.page().touchscreen.tap(x, y)
  await target.page().waitForTimeout(200)
  await target.page().touchscreen.tap(x, y)
}
