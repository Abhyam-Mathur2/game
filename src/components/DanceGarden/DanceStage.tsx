import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Person } from '../shared'
import './danceStage.css'
import { Gifts } from './Gifts'

// Where their arms go in each move.
const arms: Record<string, string[]> = {
  sway: ['M140 168 Q178 200 220 168', 'M163 164 Q180 176 198 164'],
  steps: ['M140 168 Q178 200 220 168', 'M163 164 Q180 176 198 164'],
  spin: ['M198 164 Q200 88 154 98'],
  dip: ['M198 168 Q165 206 130 176', 'M196 162 Q165 140 128 160'],
  close: ['M140 170 Q180 200 216 172', 'M218 164 Q185 150 150 166'],
}

const moves = [
  { name: 'sway', line: "So... one last activity. A little dance?" },
  { name: 'sway', line: "Come on, give me your hand. Don't laugh, I'm trying!" },
  { name: 'steps', line: "It's just us here. No one's watching." },
  { name: 'spin', line: "I don't think we need to be good at dancing." },
  { name: 'dip', line: "I just want to enjoy this moment with you." },
  { name: 'close', line: "Can we stay like this a little longer?" },
]

export function DanceStage({ onFinish, onClose }: { onFinish: () => void; onClose: () => void }) {
  const [step, setStep] = useState(0)
  const [gifts, setGifts] = useState(false)
  const finale = step === moves.length - 1

  useEffect(() => {
    if (finale) {
      onFinish()
      return
    }
    const timer = window.setTimeout(() => setStep(step + 1), 5000)
    return () => window.clearTimeout(timer)
  }, [step, finale, onFinish])

  // The flowers arrive by themselves once she has seen the birthday wish.
  useEffect(() => {
    if (!finale) return
    const timer = window.setTimeout(() => setGifts(true), 7000)
    return () => window.clearTimeout(timer)
  }, [finale])

  return createPortal(
    <div className="dance-stage" role="dialog" aria-label="Our dance">
      {finale && !gifts && (
        <>
          <div className="petals" aria-hidden="true">
            {Array.from({ length: 45 }, (_, i) => <i key={i} style={{ left: `${(i * 23) % 100}%`, animationDelay: `${(i % 15) * 0.4}s`, animationDuration: `${4 + (i % 5)}s` }} />)}
          </div>
          <h1>Happy Birthday, Palak</h1>
          <p className="love">I love you ❤️</p>
        </>
      )}
      {gifts ? <Gifts onClose={onClose} /> : (
        <>
        <svg viewBox="0 0 360 260" className={`couple ${moves[step].name}`} aria-hidden="true">
          <path d="M0 25 Q180 80 360 25" fill="none" stroke="#8a6a55" strokeWidth="2" />
          {Array.from({ length: 11 }, (_, i) => <circle key={i} className="lamp" cx={18 + i * 32.4} cy={31 + 24 * Math.sin((i / 10) * Math.PI)} r="5" fill="#ffd88a" style={{ animationDelay: `${i * 0.2}s` }} />)}
          <circle cx="316" cy="82" r="20" fill="#fff1c9" />
          {[26, 70, 292, 338].map((x) => <g key={x} fill="#27483a"><rect x={x - 4} y="170" width="8" height="60" fill="#4b3428" /><circle cx={x} cy="160" r="28" /><circle cx={x - 18} cy="178" r="18" /><circle cx={x + 18} cy="178" r="18" /></g>)}
          <path d="M95 232 V150 A85 85 0 0 1 265 150 V232" fill="none" stroke="#8a6a55" strokeWidth="7" />
          {Array.from({ length: 19 }, (_, i) => {
            const angle = Math.PI + (i / 18) * Math.PI
            return <circle key={i} cx={180 + Math.cos(angle) * 85} cy={150 + Math.sin(angle) * 85} r="6" fill={i % 2 ? '#d9536f' : '#f3b6c0'} stroke="#527345" strokeWidth="3" />
          })}
          {Array.from({ length: 16 }, (_, i) => <circle key={i} className="lamp" cx={(i * 97) % 360} cy={90 + ((i * 41) % 140)} r="2" fill="#fff09a" style={{ animationDelay: `${(i % 5) * 0.3}s` }} />)}
          <ellipse cx="180" cy="232" rx="130" ry="20" fill="#ffd88a" opacity=".18" />
          {[60, 110, 255, 305].map((x, i) => <text key={x} className="note" x={x} y="200" fontSize="18" fill="#ffd88a" style={{ animationDelay: `${i * 0.9}s` }}>{i % 2 ? '♪' : '♥'}</text>)}
          <ellipse className="spot" cx="180" cy="232" rx="92" ry="13" fill="#fff4d6" />
          <g className="pair">
            <g transform="translate(150 230)"><g className="her"><Person who="palak" /></g></g>
            <g transform="translate(208 230)"><g className="him"><Person who="abhyam" /></g></g>
            {arms[moves[step].name].map((d) => <path key={d} className="arm" d={d} fill="none" stroke="#f0c49a" strokeWidth="7" strokeLinecap="round" />)}
          </g>
          {finale && <text className="heart" x="180" y="95" textAnchor="middle" fontSize="34" fill="#ff8fa8">♥</text>}
        </svg>
        <p role="status" className={finale ? 'love' : ''}>{moves[step].line}</p>
        <div className="dots" aria-hidden="true">{moves.map((m, i) => <i key={m.line} className={i <= step ? 'on' : ''} />)}</div>
        <button type="button" className="bakery-secondary" onClick={onClose}>{finale ? 'Close' : 'Stop dancing'}</button>
        </>
      )}
    </div>,
    document.body,
  )
}
