let audio: AudioContext | undefined

/** Call this when someone taps. Browsers don't let a page make a sound until they have. */
export function getReadyToBeep() {
  // On iPhones, this plays it over your music and doesn't stop it. It's still quiet if your phone's on silent.
  const { audioSession }: Navigator & { audioSession?: { type: string } } = navigator
  if (audioSession) audioSession.type = 'ambient'

  audio ??= new AudioContext()
  turnOn()
}

/** Phones stop a page's sound when you leave it, so it needs turning on again. */
function turnOn() {
  if (document.visibilityState === 'visible') void audio?.resume().catch(console.error)
}

/** Beeps twice at that time. Gives you a way to cancel it. */
export function beepAt(time: number): () => void {
  const timer = setTimeout(() => {
    // If your phone was locked, this runs when you open it again. By then it's too late to be any use.
    const isLate = Date.now() - time > 2000
    if (isLate || audio?.state !== 'running') return
    playNote(audio, audio.currentTime)
    playNote(audio, audio.currentTime + 0.25)
  }, time - Date.now())
  document.addEventListener('visibilitychange', turnOn)
  return () => {
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', turnOn)
  }
}

function playNote(audio: AudioContext, start: number) {
  const note = audio.createOscillator()
  note.frequency.value = 880
  // It fades in and out, because starting or stopping at full volume makes a click.
  const volume = audio.createGain()
  volume.gain.setValueAtTime(0, start)
  volume.gain.linearRampToValueAtTime(0.5, start + 0.02)
  volume.gain.linearRampToValueAtTime(0, start + 0.18)
  note.connect(volume).connect(audio.destination)
  note.start(start)
  note.stop(start + 0.18)
}
