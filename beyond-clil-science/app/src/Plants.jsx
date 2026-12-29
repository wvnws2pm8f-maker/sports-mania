// 植物の絵。よく似ていて、見分ける所がはっきりちがうもの同士を並べる
const D = '#2b5a24'
const turn = (n, f, from = 0) => Array.from({ length: n }, (_, i) => <g key={i} transform={`rotate(${from + i * 360 / n})`}>{f(i)}</g>)
const at = (x, y, r = 0, s = 1) => `translate(${x} ${y}) rotate(${r}) scale(${s})`
const f1 = (n) => n.toFixed(1)

// 色のうつりかわり。App で1回だけ読みこむ
export const Paints = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><defs>
    <linearGradient id="p-leaf" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#3b7d33" /><stop offset="1" stopColor="#74b24a" /></linearGradient>
    <linearGradient id="p-deep" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#27602b" /><stop offset="1" stopColor="#4d9440" /></linearGradient>
    <linearGradient id="p-stem" x1="0" x2="1"><stop offset="0" stopColor="#8fbf5c" /><stop offset="1" stopColor="#3f7a33" /></linearGradient>
    <radialGradient id="p-yellow" cx=".5" cy="1" r="1"><stop offset="0" stopColor="#f0a90f" /><stop offset=".55" stopColor="#fbd22f" /><stop offset="1" stopColor="#ffe56b" /></radialGradient>
    <radialGradient id="p-dome" cx=".4" cy=".35" r=".75"><stop offset="0" stopColor="#ffe169" /><stop offset="1" stopColor="#c98509" /></radialGradient>
    <linearGradient id="p-white" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#dfe8c9" /><stop offset="1" stopColor="#fff" /></linearGradient>
    <linearGradient id="p-soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a5794c" /><stop offset="1" stopColor="#6f4c2c" /></linearGradient>
    <linearGradient id="p-skin" x1="0" x2="1"><stop offset="0" stopColor="#e9b88b" /><stop offset="1" stopColor="#f8d9b8" /></linearGradient>
    <radialGradient id="p-glass" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#fff" stopOpacity=".95" /><stop offset="1" stopColor="#a9d6e8" stopOpacity=".75" /></radialGradient>
  </defs></svg>
)

// 葉のりんかくの点。tooth > 0 はぎざぎざの深さ、lean は歯の向き（上向きが正）、notch は先のくぼみ
function edge(w, h, { teeth = 8, tooth = 0, lean = 1, wide = .45, notch = 0 }) {
  const steps = teeth * 2
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = i / steps, u = t < wide ? t / wide / 2 : .5 + (t - wide) / (1 - wide) / 2
    const x = (w / 2) * Math.sin(Math.PI * u) ** .8, out = i % 2 && i < steps - 1 ? tooth * Math.sin(Math.PI * u) ** .4 : 0
    return [x + out, -h * t - (i % 2 && i < steps - 1 ? tooth * lean : 0) + (i === steps ? notch : 0)]
  })
}
const smooth = (pts) => pts.map(([x, y], i) => i === 0 ? `M${f1(x)} ${f1(y)}` : i === pts.length - 1 ? `L${f1(x)} ${f1(y)}` : `Q${f1(x)} ${f1(y)} ${f1((x + pts[i + 1][0]) / 2)} ${f1((y + pts[i + 1][1]) / 2)}`).join('')
const sharp = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f1(x)} ${f1(y)}`).join('')

export function Leaf({ w, h, veins = 5, fill = 'url(#p-leaf)', line = '#d8ecb4', hairs, half = true, ink, children, ...o }) {
  const r = edge(w, h, o), l = r.map(([x, y]) => [-x, y]), draw = o.tooth ? sharp : smooth
  const vein = Array.from({ length: veins }, (_, i) => { const t = .12 + (i / veins) * .72, p = r[Math.round((t + .13) * (r.length - 1))]; return [t, p[0] * .86, p[1]] })
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={draw(r) + draw([...l].reverse()).replace('M', 'L') + 'Z'} fill={ink ? 'none' : fill} stroke={ink || D} strokeWidth={ink ? 2 : 1.1} />
      {half && !ink && <path d={draw(r) + 'Z'} fill="#143c14" opacity=".17" />}
      <path d={`M0 ${h * .06}V${-h * .93 + (o.notch || 0)}`} stroke={ink || line} strokeWidth={ink ? 1.6 : Math.max(1, w * .035)} fill="none" />
      {vein.map(([t, x, y], i) => [1, -1].map((s) => <path key={`${i}${s}`} d={`M0 ${f1(-h * t)}Q${f1(s * x * .55)} ${f1((-h * t + y) / 2 - 1)} ${f1(s * x)} ${f1(y)}`} stroke={ink || line} strokeWidth={ink ? 1.1 : Math.max(.5, w * .016)} fill="none" opacity={ink ? 1 : .85} />))}
      {hairs && r.filter((_, i) => i % 2).map(([x, y]) => [1, -1].map((s) => <path key={`${y}${s}`} d={`M${f1(s * x)} ${f1(y)}l${s * 5}-3`} stroke="#6f9a55" strokeWidth=".8" />))}
      {children}
    </g>
  )
}
const Stem = ({ d, w = 4 }) => <g fill="none" strokeLinecap="round"><path d={d} stroke={D} strokeWidth={w + 1.6} /><path d={d} stroke="#6ba24a" strokeWidth={w} /><path d={d} stroke="#a9cf7c" strokeWidth={w * .32} transform={`translate(${-w * .22} 0)`} /></g>
// 3枚の小葉
const KIND = {
  heart: { w: 38, h: 34, wide: .74, notch: 9, teeth: 8, veins: 0, fill: 'url(#p-leaf)' },
  teeth: { w: 25, h: 42, wide: .56, teeth: 8, tooth: 3.2, lean: 1, veins: 6, fill: 'url(#p-deep)', line: '#bcdc97' },
  mark: { w: 32, h: 37, wide: .55, teeth: 8, veins: 6, fill: 'url(#p-deep)', line: '#8fc06f' },
  small: { w: 16, h: 25, wide: .64, teeth: 8, veins: 4, fill: 'url(#p-leaf)' }
}
const Three = ({ x, y, kind, s = 1, r = 0 }) => (
  <g transform={at(x, y, r, s)}>{[-84, 84, 0].map((a) => <g key={a} transform={`rotate(${a}) translate(0 -2)`}><Leaf {...KIND[kind]}>{kind === 'mark' && <path d="M-12-19Q-6-27 0-22Q6-27 12-19" stroke="#e8f3d8" strokeWidth="3.4" fill="none" opacity=".9" />}</Leaf></g>)}</g>
)
const petal = (w, h, dent = 0) => `M0 0C${-w * .5} ${-h * .25} ${-w} ${-h * .75} ${-w * .55} ${-h}Q0 ${-h - w * .22 + dent * 2} ${w * .55} ${-h}C${w} ${-h * .75} ${w * .5} ${-h * .25} 0 0Z`
const Five = ({ x, y, s = 1, gap }) => (
  <g transform={at(x, y, 0, s)}>
    {gap && turn(5, () => <path d="M0 0C-7-10-7-22 0-31C7-22 7-10 0 0Z" fill="url(#p-deep)" stroke={D} />, 36)}
    {turn(5, () => <g><path d={petal(gap ? 11 : 16, gap ? 25 : 28, gap ? 1.5 : 0)} fill="url(#p-yellow)" stroke="#c4900f" strokeWidth=".8" /><path d="M0-6V-20M-3-7L-5-17M3-7L5-17" stroke="#d99d12" strokeWidth=".7" opacity=".7" /></g>)}
    {gap ? <><circle r="8.5" fill="url(#p-dome)" stroke="#a86f06" strokeWidth=".6" />{turn(14, () => <circle cy="-10.5" r="1.4" fill="#b97a08" />)}{turn(8, () => <circle cy="-4.5" r="1.2" fill="#a86f06" opacity=".7" />)}</> : <><circle r="4.5" fill="#9dbb3a" />{turn(10, (i) => <><path d={`M0 0V${i % 2 ? -7 : -10}`} stroke="#d9b63a" /><circle cy={i % 2 ? -7 : -10} r="1.5" fill="#c98509" /></>)}</>}
  </g>
)
// タンポポのなかまの花。先がぎざぎざの細い花が、たくさん集まっている
const ray = (h, w = 2.7) => `M${-w * .45} 0L${-w}${-h}l${w * .5} 1.6 ${w * .5}-1.8 ${w * .5} 1.8 ${w * .5}-1.6L${w * .45} 0Z`
const Head = ({ x, y, s = 1 }) => <g transform={at(x, y, 0, s)}>{turn(12, () => <path d="M-3 0L0-24 3 0Z" fill="#5f8f3f" />, 15)}{[[22, 33, '#f2bd1c'], [20, 27, '#f9cf2c'], [16, 20, '#ffdc4a'], [11, 13, '#ffe67a']].map(([n, h, c], k) => <g key={h}>{turn(n, () => <path d={ray(h)} fill={c} stroke="#c9930f" strokeWidth=".5" />, k * 7)}</g>)}{turn(9, () => <path d="M0 0V-7" stroke="#c58a0c" strokeWidth="1.1" />)}</g>
const Ball = ({ x, y, r, white }) => <g transform={at(x, y)}><circle r={r * .8} fill={white ? '#edf2de' : '#edb91f'} />{[[1, 20], [.78, 16], [.55, 12], [.3, 7]].map(([k, n], j) => <g key={k}>{turn(n, () => <path transform={`translate(0 ${-r * k * .62})`} d={petal(r * .13, r * .44)} fill={white ? 'url(#p-white)' : 'url(#p-yellow)'} stroke={white ? '#a9b893' : '#bd8a10'} strokeWidth=".7" />, j * 9)}</g>)}</g>
const Long = ({ r, x = 100, y = 222, ...leaf }) => <g transform={at(x, y, r)}><Leaf {...leaf} /></g>
const clover = <Stem d="M100 224Q92 190 56 164M100 224Q124 200 148 182" w={2.6} />
const LOBE = { teeth: 5, tooth: 9, lean: -.75, wide: .68, veins: 4, fill: 'url(#p-deep)' }

const PLANTS = {
  hebiichigo: <>{clover}<Stem d="M100 224Q98 150 116 84" w={2.6} /><Three x={56} y={164} kind="teeth" s={1.05} r={-10} /><Three x={148} y={182} kind="teeth" s={.95} r={12} /><Five x={116} y={72} s={1.12} gap /></>,
  katabami: <>{clover}<Stem d="M100 224Q98 150 116 84" w={2.6} /><Three x={56} y={164} kind="heart" r={-10} /><Three x={148} y={182} kind="heart" s={.9} r={12} /><Five x={116} y={72} s={1.12} /></>,
  shirotsume: <>{clover}<Stem d="M100 224Q98 150 112 84" w={2.8} /><Three x={56} y={164} kind="mark" s={1.05} r={-10} /><Three x={148} y={182} kind="mark" s={.95} r={12} /><Ball x={112} y={66} r={32} white /></>,
  kometsubu: <>{clover}<Stem d="M100 224Q98 150 114 92M103 168Q86 136 76 112" w={2.2} /><Three x={56} y={164} kind="small" s={1.2} r={-10} /><Three x={148} y={182} kind="small" s={1.2} r={12} /><Three x={122} y={142} kind="small" s={.9} r={34} /><Ball x={114} y={78} r={18} /><Ball x={74} y={98} r={15} /></>,
  tanpopo: <><Stem d="M100 224Q105 150 100 76" w={6} />{[-80, 80, -54, 56, -28, 30].map((r) => <Long key={r} r={r} w={13} h={92} {...LOBE} />)}<Head x={100} y={60} s={1.12} /></>,
  butana: <><Stem d="M100 224V122M100 154Q72 124 58 88M100 122Q124 98 142 74M100 122Q97 84 96 50" w={3.4} />{[-80, 80, -48, 50].map((r) => <Long key={r} r={r} w={21} h={76} teeth={5} tooth={3.5} lean={-.3} wide={.66} veins={4} hairs />)}<Head x={58} y={78} s={.7} /><Head x={144} y={64} s={.7} /><Head x={96} y={38} s={.7} /></>,
  nogeshi: <><Stem d="M100 226V74M100 96Q78 78 70 58M100 96Q124 78 134 60" w={7} />{[[202, -66], [184, 64], [158, -56], [136, 58]].map(([y, r]) => <Long key={y} r={r} y={y} w={17} h={74} teeth={6} tooth={7} lean={-.4} wide={.6} veins={4} />)}<Head x={68} y={48} s={.6} /><Head x={136} y={50} s={.6} /><Head x={101} y={44} s={.6} /></>,
  nigana: <><Stem d="M100 224V130M100 130Q74 104 62 76M100 130Q126 100 142 80M100 130Q100 90 100 58" w={2.2} />{[[223, -60, 82], [223, 60, 82], [170, -50, 46], [150, 52, 40]].map(([y, r, h]) => <Long key={y + r} r={r} y={y} w={12} h={h} teeth={8} wide={.6} veins={0} />)}{[[62, 68], [142, 72], [100, 48]].map(([x, y]) => <g key={x} transform={at(x, y)}>{turn(5, () => <path d={ray(25, 5.5)} fill="url(#p-yellow)" stroke="#c4900f" strokeWidth=".7" />)}<circle r="3.6" fill="#c98509" />{turn(5, () => <path d="M0 0V-8" stroke="#8a5f08" strokeWidth="1.3" />, 36)}</g>)}</>
}
export const NAMES = { hebiichigo: 'ヘビイチゴ', katabami: 'カタバミ', shirotsume: 'シロツメクサ', kometsubu: 'コメツブツメクサ', tanpopo: 'タンポポ', butana: 'ブタナ', nogeshi: 'ノゲシ', nigana: 'ニガナ' }
export const plantArt = (id) => PLANTS[id]
export const Plant = ({ id }) => <svg className="plant" viewBox="0 0 200 244" aria-hidden="true"><path d="M8 226q46-12 92-7t92-3q-4 22-30 24H40q-28 0-32-14z" fill="url(#p-soil)" /><path d="M24 226q34-6 74-3t78-2" stroke="#c79c6a" strokeWidth="2" fill="none" opacity=".7" />{PLANTS[id]}</svg>
