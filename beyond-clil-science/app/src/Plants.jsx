import { leafPath } from './Pictures.jsx'

// 2人組で伝え合う植物カード。よく似ていて、見分ける所がはっきりちがうもの同士を並べる
const G = '#3f8f3a', D = '#27632a', L = '#7cb94f', Y = '#f3cb2e', O = '#c98f12'
const turn = (n, f) => Array.from({ length: n }, (_, i) => <g key={i} transform={`rotate(${i * 360 / n})`}>{f(i)}</g>)
const Stem = ({ d, w = 4 }) => <path d={d} fill="none" stroke={D} strokeWidth={w} strokeLinecap="round" />
const at = (x, y, r = 0, s = 1) => `translate(${x} ${y}) rotate(${r}) scale(${s})`
// 3枚の小葉
const Three = ({ x, y, kind, s = 1, r = 0 }) => (
  <g transform={at(x, y, r, s)}>{[-90, 0, 90].map((a) => <g key={a} transform={`rotate(${a})`}>
    {kind === 'heart' && <><path d="M0 0Q-26-14-20-32Q-10-42 0-30Q10-42 20-32Q26-14 0 0z" fill={L} stroke={D} strokeWidth="1.5" /><path d="M0-2V-29" stroke={D} /></>}
    {kind === 'teeth' && <><path d={leafPath(26, 42, 6, 3.5)} fill={G} stroke={D} strokeWidth="1.5" /><path d="M0 0V-38M0-12l10-9M0-12l-10-9M0-22l9-8M0-22l-9-8" stroke="#cbe5a8" fill="none" /></>}
    {kind === 'mark' && <><path d={leafPath(30, 38, 12, .8)} fill={G} stroke={D} strokeWidth="1.5" /><path d="M-11-18Q0-32 11-18" stroke="#e4f3d3" strokeWidth="4" fill="none" /></>}
    {kind === 'small' && <path d={leafPath(15, 26, 8, .5)} fill={L} stroke={D} strokeWidth="1.2" />}
  </g>)}</g>
)
const Five = ({ x, y, s = 1, gap }) => <g transform={at(x, y, 0, s)}>{gap && turn(5, () => <path d="M0 0l-6-24 6-6 6 6z" fill={G} transform="rotate(36)" />)}{turn(5, () => <ellipse cy="-15" rx={gap ? 7.5 : 10.5} ry="13" fill={Y} stroke={O} />)}<circle r={gap ? 8 : 5} fill={O} /></g>
const Head = ({ x, y, s = 1, n = 26 }) => <g transform={at(x, y, 0, s)}>{turn(n, (i) => <path d={`M0 0V${i % 2 ? -27 : -31}`} stroke={i % 2 ? '#e0b01f' : Y} strokeWidth="5.5" strokeLinecap="round" />)}{turn(12, () => <path d="M0 0V-14" stroke="#f9dd62" strokeWidth="4.5" strokeLinecap="round" />)}<circle r="4" fill={O} /></g>
const Ball = ({ x, y, r, c, e, n }) => <g transform={at(x, y)}>{[1, .62, .28].map((k) => <g key={k}>{turn(Math.round(n * k), () => <ellipse cy={-r * k} rx={r * .17} ry={r * .36} fill={c} stroke={e} />)}</g>)}</g>
const Long = ({ r, w, h, teeth, size, x = 100, y = 222, c = G }) => <g transform={at(x, y, r)}><path d={leafPath(w, h, teeth, size)} fill={c} stroke={D} strokeWidth="1.5" /><path d={`M0 0V${-h * .9}`} stroke="#cbe5a8" strokeWidth="2" /></g>

const PLANTS = {
  hebiichigo: <><Stem d="M100 222Q96 150 116 86M100 222Q70 180 54 158M100 222Q132 196 150 176" w={3} /><Three x={54} y={158} kind="teeth" s={1.05} /><Three x={150} y={176} kind="teeth" s={.95} /><Five x={116} y={74} s={1.15} gap /></>,
  katabami: <><Stem d="M100 222Q96 150 116 86M100 222Q70 180 54 158M100 222Q132 196 150 176" w={3} /><Three x={54} y={158} kind="heart" /><Three x={150} y={176} kind="heart" s={.9} /><Five x={116} y={74} s={1.15} /></>,
  shirotsume: <><Stem d="M100 222Q96 150 112 86M100 222Q70 180 54 158M100 222Q132 196 150 176" w={3} /><Three x={54} y={158} kind="mark" s={1.05} /><Three x={150} y={176} kind="mark" s={.95} /><Ball x={112} y={68} r={27} c="#fff" e="#b9c7ac" n={18} /></>,
  kometsubu: <><Stem d="M100 222Q96 150 112 92M100 222Q70 180 54 158M100 222Q132 196 150 176M104 160Q84 130 76 106" w={3} /><Three x={54} y={164} kind="small" s={1.15} /><Three x={150} y={176} kind="small" s={1.15} /><Three x={128} y={136} kind="small" s={.85} r={30} /><Ball x={112} y={78} r={14} c={Y} e={O} n={12} /><Ball x={74} y={96} r={12} c={Y} e={O} n={12} /></>,
  tanpopo: <><Stem d="M100 222Q104 150 100 78" w={7} />{[-78, -52, -26, 28, 54, 80].map((r) => <Long key={r} r={r} w={16} h={88} teeth={5} size={9} />)}<Head x={100} y={62} s={1.15} /></>,
  butana: <><Stem d="M100 222V120M100 150Q70 120 58 84M100 120Q124 96 140 70M100 120Q98 80 96 48" w={4} />{[-78, -46, 46, 78].map((r) => <Long key={r} r={r} w={22} h={74} teeth={4} size={4} />)}<Head x={58} y={76} s={.72} /><Head x={142} y={62} s={.72} /><Head x={96} y={38} s={.72} /></>,
  nogeshi: <><Stem d="M100 224V70M100 92Q78 74 70 56M100 92Q124 74 132 58" w={8} />{[[196, -62], [176, 60], [150, -54], [128, 56]].map(([y, r]) => <Long key={y} r={r} y={y} w={20} h={72} teeth={6} size={8} />)}<Head x={68} y={46} s={.62} /><Head x={134} y={48} s={.62} /><Head x={100} y={44} s={.62} /></>,
  nigana: <><Stem d="M100 222V130M100 130Q74 104 62 74M100 130Q126 100 140 78M100 130Q100 90 100 58" w={3} />{[[222, -58, 80], [222, 58, 80], [168, -48, 48], [148, 50, 42]].map(([y, r, h]) => <Long key={y + r} r={r} y={y} w={11} h={h} teeth={10} size={.3} c={L} />)}{[[62, 66], [142, 70], [100, 48]].map(([x, y]) => <g key={x} transform={at(x, y)}>{turn(5, () => <path d="M-5-4L-6-24h12l-1 20z" fill={Y} stroke={O} />)}<circle r="5" fill={O} /></g>)}</>
}
export const NAMES = { hebiichigo: 'ヘビイチゴ', katabami: 'カタバミ', shirotsume: 'シロツメクサ', kometsubu: 'コメツブツメクサ', tanpopo: 'タンポポ', butana: 'ブタナ', nogeshi: 'ノゲシ', nigana: 'ニガナ' }
export const plantArt = (id) => PLANTS[id]
export const Plant = ({ id }) => <svg className="plant" viewBox="0 0 200 236" aria-hidden="true"><path d="M20 224h160" stroke="#b79868" strokeWidth="5" strokeLinecap="round" />{PLANTS[id]}</svg>
