import { useEffect, useState } from 'react'

const poses = ['Smile', 'Closer', 'Forehead kiss']

export function PhotoBooth({ onDone }: { onDone: () => void }) {
  // null: waiting. 0-8: three counts per photo. 9: finished.
  const [tick, setTick] = useState<number | null>(null)

  useEffect(() => {
    if (tick === null || tick >= 9) return
    const timer = window.setTimeout(() => {
      if (tick === 8) onDone()
      setTick(tick + 1)
    }, 700)
    return () => window.clearTimeout(timer)
  }, [tick, onDone])

  const busy = tick !== null && tick < 9
  const taken = tick === null ? 0 : Math.floor(tick / 3)

  return (
    <>
      <div className="booth">
        {poses.map((pose, index) => (
          <figure key={pose} className={`frame pose-${index}${index < taken ? ' developed' : ''}`}>
            {index < taken ? <><i /><i />{index > 0 && <em>♥</em>}<figcaption>{pose}</figcaption></>
              : <span>{busy && index === taken ? 3 - (tick % 3) : '✦'}</span>}
          </figure>
        ))}
        {busy && tick % 3 === 0 && tick > 0 && <div className="flash" key={tick} />}
      </div>
      <button type="button" className="fun-primary" disabled={busy} onClick={() => setTick(0)}>
        {busy ? 'Hold still…' : tick === null ? 'Take our photos' : 'Retake'}
      </button>
    </>
  )
}
