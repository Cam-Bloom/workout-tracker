import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { barColours } from './parts/BarColour'

// Reads the real colours out of app.css, so changing one there is checked here.
const css = readFileSync(new URL('./app.css', import.meta.url), 'utf8')

type Theme = 'light' | 'dark'

function colour(theme: Theme, name: string): string {
  const value = new RegExp(`--color-${name}: ([^;]+);`).exec(css)?.[1]
  const [light, dark = light] = value?.match(/#[0-9a-f]{6}/g) ?? []
  const found = theme === 'light' ? light : dark
  if (!found) throw new Error(`There's no colour called ${name}`)
  return found
}

/** How bright a colour looks, from 0 to 1. The sums are from the accessibility rules (WCAG 2). */
function brightness(hex: string): number {
  const [red = 0, green = 0, blue = 0] = [1, 3, 5].map((start) => {
    const value = parseInt(hex.slice(start, start + 2), 16) / 255
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrast(a: string, b: string): number {
  const [lighter = 0, darker = 0] = [brightness(a), brightness(b)].sort((x, y) => y - x)
  return (lighter + 0.05) / (darker + 0.05)
}

function expectReadable(theme: Theme, text: string, background: string) {
  expect(contrast(colour(theme, text), colour(theme, background))).toBeGreaterThanOrEqual(4.5)
}

describe.each<Theme>(['light', 'dark'])('in %s', (theme) => {
  test.each([
    ['ink', 'ground'],
    ['ink', 'key'],
    ['ground', 'ink'],
    ['dim', 'ground'],
    ['dim', 'key'],
    ['error', 'ground'],
  ])('%s text on %s is easy enough to read', (text, background) => {
    expectReadable(theme, text, background)
  })
})

// The resting screen uses the light colours, even when your phone's in dark mode.
test.each(['rest', 'rest-spent'])('ink text on %s is easy enough to read', (background) => {
  expectReadable('light', 'ink', background)
})

test('the colours written out for the phone match ours', () => {
  const manifest: unknown = JSON.parse(readFileSync(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'))
  const ground = colour('light', 'ground')
  expect(manifest).toMatchObject({ background_color: ground, theme_color: ground })
  expect(barColours).toEqual({ light: ground, dark: colour('dark', 'ground'), rest: colour('light', 'rest') })
})
