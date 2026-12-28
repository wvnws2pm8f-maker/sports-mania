import picture from './img/window.webp'

// ステンドグラスの15枚のガラス。1話を解くと1枚はまる。下から上へ進み、最後の1枚が朝日になる
const X = [[33, 249], [272, 494], [516, 744], [767, 989], [1012, 1231]], Y = [[34, 415], [437, 821], [843, 1233]]
const ORDER = [[2, 0], [2, 1], [2, 2], [2, 3], [2, 4], [1, 0], [1, 1], [1, 2], [1, 3], [1, 4], [0, 0], [0, 4], [0, 1], [0, 3], [0, 2]]
const pane = (n) => { const [r, c] = ORDER[n - 1]; return { x: X[c][0], y: Y[r][0], width: X[c][1] - X[c][0], height: Y[r][1] - Y[r][0] } }

// fresh は、いま手に入れたガラスの番号
export function Glass({ got, fresh }) {
  const all = got.length === ORDER.length
  return (
    <svg className={`glass ${all ? 'all' : ''}`} viewBox="0 0 1264 1264" role="img" aria-label={`花畑のステンドグラス。15枚のうち${got.length}枚のガラスがはまっている`}>
      <image href={picture} width="1264" height="1264" className="dim" />
      {all && !fresh ? <image href={picture} width="1264" height="1264" /> : got.map((n) => {
        const p = pane(n)
        return <svg key={n} {...p} viewBox={`${p.x} ${p.y} ${p.width} ${p.height}`} overflow="hidden"><g className={n === fresh ? 'fresh' : ''} style={{ transformOrigin: `${p.x + p.width / 2}px ${p.y + p.height / 2}px` }}><image href={picture} width="1264" height="1264" /></g>{n === fresh && <rect {...p} fill="#fff" className="flash" />}</svg>
      })}
      {fresh && <rect {...pane(fresh)} rx="4" fill="none" stroke="#ffe27a" strokeWidth="14" className="ring" />}
    </svg>
  )
}

export function Piece({ n, on }) {
  const p = pane(n)
  return <svg className="piece" viewBox={`${p.x} ${p.y} ${p.width} ${p.height}`} aria-hidden="true"><image href={picture} width="1264" height="1264" className={on ? '' : 'dim'} /></svg>
}
