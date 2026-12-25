// 単元の表紙の絵。units.json の "art" で選ぶ。
function Leaf() {
  // 双子葉類の葉(網状脈)と単子葉類の葉(平行脈)を並べた標本図
  const side = [0, 1, 2, 3, 4].flatMap((i) => {
    const y = 300 - i * 42
    const w = [70, 92, 96, 80, 48][i]
    return [-1, 1].map((d) => (
      <g key={`${i}${d}`}>
        <path d={`M170 ${y} Q${170 + d * w * 0.55} ${y - 14} ${170 + d * w} ${y - 48}`} />
        <path d={`M${170 + d * w * 0.4} ${y - 11} l${d * 6} -26 M${170 + d * w * 0.7} ${y - 24} l${d * 3} -22 M${170 + d * w * 0.55} ${y - 17} l${d * 16} 8`} strokeWidth="1" />
      </g>
    ))
  })
  return (
    <svg viewBox="0 0 520 440" role="img" aria-label="網目状の葉脈をもつ双子葉類の葉と、平行な葉脈をもつ単子葉類の葉">
      <path d="M170 345 C60 320 40 190 90 110 C115 70 150 45 170 20 C190 45 225 70 250 110 C300 190 280 320 170 345Z" fill="#6fae4a" />
      <path d="M170 345 C280 320 300 190 250 110 C225 70 190 45 170 20Z" fill="#58963b" />
      <g fill="none" stroke="#dcebc9" strokeWidth="2.4" strokeLinecap="round">
        <path d="M170 425 L170 30" strokeWidth="5" />
        {side}
      </g>
      <path d="M392 425 C350 300 352 130 412 15 C452 130 446 300 408 425Z" fill="#a9c94f" />
      <path d="M400 425 C404 300 408 130 412 15 C452 130 446 300 408 425Z" fill="#8fb23c" />
      <g fill="none" stroke="#f2f8dc" strokeWidth="2">
        <path d="M400 425 C402 300 406 130 412 22" strokeWidth="3.4" />
        <path d="M397 425 C372 300 380 130 411 30 M395 425 C360 300 366 140 409 36 M404 425 C424 300 426 130 413 30 M406 425 C436 300 438 140 415 36" />
      </g>
      <g fill="#f2f8dc" fontSize="17" fontWeight="700">
        <text x="196" y="402">網状脈</text><text x="446" y="402">平行脈</text>
      </g>
    </svg>
  )
}

function Strata() {
  const layers = ['#e2b98a', '#c98f5c', '#a6683f', '#d9c7a3', '#7c4630', '#4a2a22']
  return (
    <svg viewBox="0 0 520 440" role="img" aria-label="断層でずれた地層の断面">
      {layers.map((c, i) => (
        <g key={c} fill={c}>
          <path d={`M0 ${70 + i * 58} Q130 ${40 + i * 58} 270 ${75 + i * 58} L${250 - 0} 440 L0 440Z`} />
          <path d={`M${290} ${120 + i * 58} Q400 ${95 + i * 58} 520 ${125 + i * 58} L520 440 L262 440Z`} />
        </g>
      ))}
    </svg>
  )
}

export default function Art({ kind }) {
  return kind === 'leaf' ? <Leaf /> : <Strata />
}
