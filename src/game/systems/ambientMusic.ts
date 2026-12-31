// A quiet, slow chord loop made in the browser, so there are no audio files to load.
const chords = [[261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7]]
let context: AudioContext | undefined
let timer: number | undefined
let index = 0

function playChord(): void {
  if (!context) return
  const now = context.currentTime
  chords[index % chords.length].forEach((frequency, i) => {
    const note = context!.createOscillator()
    const gain = context!.createGain()
    note.type = 'sine'
    note.frequency.value = frequency
    gain.gain.setValueAtTime(0.0001, now + i * 0.35)
    gain.gain.exponentialRampToValueAtTime(0.025, now + i * 0.35 + 0.8)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.8)
    note.connect(gain).connect(context!.destination)
    note.start(now + i * 0.35)
    note.stop(now + 5)
  })
  index += 1
}

export function startAmbient(): void {
  context ??= new AudioContext()
  void context.resume()
  if (timer !== undefined) return
  playChord()
  timer = window.setInterval(playChord, 4500)
}

export function stopAmbient(): void {
  window.clearInterval(timer)
  timer = undefined
}
