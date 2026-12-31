type Email = { apiKey: string; from: string }

/** Sends a sign-in code with Resend. */
export async function emailCode({ apiKey, from }: Email, email: string, code: string): Promise<void> {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${apiKey}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from,
      to: email,
      subject: `${code} is your sign-in code`,
      text: `Your code is ${code}. It works for 5 minutes.\n\nIf you didn't ask for it, you can ignore this email.`,
    }),
  })
  if (!response.ok) throw new Error(`Resend couldn't send a code. It said ${response.status}: ${await response.text()}`)
}
