// The phone reads these from the page's head, where our colour tokens don't work, so they're written out again.
// colours.test.ts checks they still match.
export const barColours = { light: '#f6f8f7', dark: '#14191c', rest: '#ffa629' }

/** Colours the strip behind the phone's clock and battery to match the screen. */
export function BarColour({ resting }: { resting: boolean }) {
  if (resting) return <meta name="theme-color" content={barColours.rest} />
  return (
    <>
      <meta name="theme-color" media="(prefers-color-scheme: light)" content={barColours.light} />
      <meta name="theme-color" media="(prefers-color-scheme: dark)" content={barColours.dark} />
    </>
  )
}
