import { validator } from 'hono/validator'
import type { ZodType } from 'zod'

/** Checks what was sent. If it doesn't fit, it says which part is wrong and goes no further. */
export function checkedBody<T>(schema: ZodType<T>) {
  return validator('json', (body, c) => {
    const checked = schema.safeParse(body)
    if (checked.success) return checked.data
    const wrong = checked.error.issues.map(({ path, message }) => `${path.join('.')}: ${message}`)
    return c.json({ error: 'wrong input', wrong }, 400)
  })
}
