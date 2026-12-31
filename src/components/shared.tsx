/** A chibi character drawn with feet at (0,0). */
export function Person({ who }: { who: 'palak' | 'abhyam' }) {
  const her = who === 'palak'
  return (
    <g>
      <g className="leg left"><rect x="-13" y="-34" width="9" height="34" rx="4" fill={her ? '#e4b88a' : '#2f3550'} /><ellipse cx="-9" cy="0" rx="9" ry="5" fill="#3a2a24" /></g>
      <g className="leg right"><rect x="4" y="-34" width="9" height="34" rx="4" fill={her ? '#e4b88a' : '#2f3550'} /><ellipse cx="9" cy="0" rx="9" ry="5" fill="#3a2a24" /></g>
      {her && <path d="M-25-108 Q-34-60-18-55 L18-55 Q34-60 25-108Z" fill={her ? '#7a4a2a' : '#30241f'} />}
      <path d={her ? 'M-13-74 L13-74 L30-24 Q0-14-30-24Z' : 'M-18-74 Q0-80 18-74 L16-30 L-16-30Z'} fill={her ? '#d9536f' : '#4f7799'} />
      <circle cy="-96" r="24" fill="#f0c49a" />
      <path d={her ? 'M-25-96 Q-24-126 2-122 Q27-120 25-96 Q10-99 4-112 Q-8-97-25-96Z' : 'M-25-99 Q-27-125 0-123 Q28-124 25-99 Q18-112 6-110 Q-10-107-25-99Z'} fill={her ? '#7a4a2a' : '#30241f'} />
      {her ? <g fill="#7a4a2a"><circle cx="-9" cy="-95" r="3.8" /><circle cx="9" cy="-95" r="3.8" /></g>
        : <path d="M-13-95 q4-5 8 0 M5-95 q4-5 8 0" fill="none" stroke="#3a2a24" strokeWidth="2.2" />}
      <path d="M-6-84 q6 6 12 0" fill="none" stroke="#3a2a24" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="-15" cy="-87" r="4" fill="#f08b8b" opacity=".6" /><circle cx="15" cy="-87" r="4" fill="#f08b8b" opacity=".6" />
      {her && <circle cx="18" cy="-112" r="5" fill="#ffd88a" />}
    </g>
  )
}
