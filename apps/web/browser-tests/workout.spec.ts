import { expect, test, type Locator, type Page } from '@playwright/test'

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

/** Waits first, like a person would. The main button ignores taps just after it changes. */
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
