const danceNotes = [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23]

export class AudioManager {
  private context?: AudioContext
  private masterGain?: GainNode
  private noteTimer?: number
  private noteIndex = 0
  private volume = 0.14
  private muted = false

  startDanceMusic(): void {
    if (!this.context) {
      this.context = new AudioContext()
      this.masterGain = this.context.createGain()
      this.masterGain.gain.value = this.muted ? 0 : this.volume
      this.masterGain.connect(this.context.destination)
    }

    void this.context.resume()
    this.stopDanceMusic()
    this.noteIndex = 0
    this.playNextNote()
    this.noteTimer = window.setInterval(() => this.playNextNote(), 430)
  }

  stopDanceMusic(): void {
    if (this.noteTimer !== undefined) {
      window.clearInterval(this.noteTimer)
      this.noteTimer = undefined
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted
    if (this.masterGain && this.context) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : this.volume, this.context.currentTime, 0.04)
    }
  }

  setVolume(volume: number): void {
    this.volume = Math.max(0, Math.min(0.35, volume))
    if (this.masterGain && this.context && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.context.currentTime, 0.04)
    }
  }

  private playNextNote(): void {
    if (!this.context || !this.masterGain) return

    const oscillator = this.context.createOscillator()
    const envelope = this.context.createGain()
    const now = this.context.currentTime
    oscillator.type = 'sine'
    oscillator.frequency.value = danceNotes[this.noteIndex % danceNotes.length]
    envelope.gain.setValueAtTime(0.0001, now)
    envelope.gain.exponentialRampToValueAtTime(0.18, now + 0.04)
    envelope.gain.exponentialRampToValueAtTime(0.0001, now + 0.38)
    oscillator.connect(envelope)
    envelope.connect(this.masterGain)
    oscillator.start(now)
    oscillator.stop(now + 0.4)
    this.noteIndex += 1
  }
}

export const audioManager = new AudioManager()
