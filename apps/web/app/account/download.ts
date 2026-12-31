import { readSessions, readSettings, readWorkouts } from '../phone/storage'

/** Everything you've made and logged, as one file. It comes from the phone, so it works with no signal. */
export async function trainingFile(now: Date): Promise<File> {
  const [workouts, sessions, settings] = await Promise.all([readWorkouts(), readSessions(), readSettings()])
  const training = { downloadedAt: now.toISOString(), workouts, sessions, settings }
  const name = `my-training-${training.downloadedAt.slice(0, 10)}.json`
  return new File([JSON.stringify(training, null, 2)], name, { type: 'application/json' })
}

/** Gives you the file: the share sheet on an iPhone, where you can pick "Save to Files", or a download anywhere else. */
export async function giveFile(file: File): Promise<void> {
  // An app on an iPhone's Home Screen has nowhere to show a download.
  const canShare = navigator.maxTouchPoints > 0 && navigator.canShare?.({ files: [file] })
  if (!canShare) return download(file)

  await navigator.share({ files: [file] }).catch((error: unknown) => {
    const closedIt = error instanceof DOMException && error.name === 'AbortError'
    // Chrome on Android says it can share any file, then only shares some kinds. This isn't one of them.
    if (!closedIt) download(file)
  })
}

function download(file: File) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = file.name
  link.click()
  // It's still reading the file just after the click, so this waits before letting go of it.
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
}
