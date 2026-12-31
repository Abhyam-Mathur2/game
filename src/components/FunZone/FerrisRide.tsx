import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import './ferrisRide.css'
import { FerrisScene } from './FerrisScene'

const lines = [
  "Ready for a ride? Don't tell me you're scared!",
  "Look at the view from here! Everything looks so tiny.",
  "You know what? I think I like having you here more than the view.",
  "Don't smile like that. I'm trying to concentrate!",
]
// How long each moving or paused step lasts, in milliseconds.
const durations = [800, 4500, 4500, 4500]

export function FerrisRide({ onStart }: { onStart: () => void }) {
  const [step, setStep] = useState<number | null>(null)

  useEffect(() => {
    if (step === null || step >= durations.length) return
    const timer = window.setTimeout(() => setStep(step + 1), durations[step])
    return () => window.clearTimeout(timer)
  }, [step])

  const done = step === durations.length
  const where = step === null || step === 0 ? 'ground' : done || step === 3 ? 'down' : 'top'
  const line = step === null ? '' : lines[Math.min(step, lines.length - 1)]

  const stage = step !== null && createPortal(
    <div className="ride-stage" role="dialog" aria-label="Ferris wheel ride">
      <FerrisScene atTop={where === 'top'} />
      <p role="status">{line}</p>
      <button type="button" className="fun-primary" onClick={() => setStep(null)}>{done ? 'Step off together' : 'Close'}</button>
    </div>,
    document.body,
  )

  return (
    <>
      {stage}
      <button
        type="button"
        className="fun-primary"
        disabled={step !== null && !done}
        onClick={() => {
          onStart()
          setStep(0)
        }}
      >
        {step === null ? 'Take a ride together' : done ? 'Ride again' : 'Riding…'}
      </button>
    </>
  )
}
