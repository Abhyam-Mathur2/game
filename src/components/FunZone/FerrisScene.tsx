import { Person } from '../shared'

const cabins = Array.from({ length: 8 }, (_, i) => {
  const angle = Math.PI / 2 + (i * Math.PI) / 4
  return { x: 200 + Math.cos(angle) * 140, y: 200 + Math.sin(angle) * 140, colour: ['#e9a879', '#83a9b5', '#c98fb0', '#9bbd85'][i % 4] }
})

export function FerrisScene({ atTop }: { atTop: boolean }) {
  return (
    <svg className="wheel-svg" viewBox="0 0 400 440" aria-hidden="true">
      <circle cx="350" cy="50" r="22" fill="#fff1c9" />
      {Array.from({ length: 30 }, (_, i) => <circle key={i} className="twinkle" cx={(i * 89) % 400} cy={(i * 47) % 260} r="1.8" fill="#fff" style={{ animationDelay: `${(i % 7) * 0.3}s` }} />)}
      <path d="M200 200 L105 425 M200 200 L295 425 M135 355 H265" stroke="#b98a68" strokeWidth="10" fill="none" />
      <g className="wheel">
        <circle cx="200" cy="200" r="140" fill="none" stroke="#ead6ae" strokeWidth="6" />
        <circle cx="200" cy="200" r="110" fill="none" stroke="#ead6ae" strokeWidth="2" />
        {cabins.map((c, i) => <path key={i} d={`M200 200 L${c.x} ${c.y}`} stroke="#ead6ae" strokeWidth="4" />)}
        {cabins.map((c, i) => <circle key={i} className="twinkle" cx={200 + (c.x - 200) * 0.55} cy={200 + (c.y - 200) * 0.55} r="5" fill="#ffd88a" />)}
        {cabins.map((c, i) => (
          <g key={i} transform={`translate(${c.x} ${c.y})`}>
            <g className="upright">
              {i === 0 ? (
                <>
                  <rect x="-40" y="4" width="80" height="62" rx="14" fill="#5a2f45" stroke="#ffd88a" strokeWidth="3" />
                  <g transform="translate(-14 90) scale(.6)"><Person who="palak" /></g>
                  <g transform="translate(15 90) scale(.6)"><Person who="abhyam" /></g>
                  <path d="M-42 48 H42 V60 Q42 70 30 70 H-30 Q-42 70-42 60Z" fill="#d9536f" />
                </>
              ) : (
                <>
                  <path d="M0 0 V10" stroke="#ead6ae" strokeWidth="3" />
                  <rect x="-20" y="10" width="40" height="30" rx="10" fill={c.colour} />
                  <rect x="-13" y="15" width="26" height="11" rx="4" fill="#fff4d6" />
                </>
              )}
            </g>
          </g>
        ))}
      </g>
      <circle cx="200" cy="200" r="16" fill="#ffd88a" />
      {atTop && [60, 320].map((x, i) => (
        <g key={x} transform={`translate(${x} ${110 + i * 40})`}><g className="burst">
          {Array.from({ length: 10 }, (_, k) => <circle key={k} cx={Math.cos(k * 0.628) * 30} cy={Math.sin(k * 0.628) * 30} r="3.5" fill={k % 2 ? '#ff9db0' : '#ffd88a'} />)}
        </g></g>
      ))}
      <path d="M0 440 V405 H40 V385 H75 V415 H320 V390 H355 V408 H400 V440Z" fill="#161a33" />
    </svg>
  )
}
