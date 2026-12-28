// 選択肢・導入・シールの絵。色は紙の上の絵として固定する
const G = '#3f8f3a', D = '#27632a', L = '#8cc152'
const ink = { fill: 'none', stroke: '#22302a', strokeWidth: 2, strokeLinejoin: 'round', strokeLinecap: 'round' }

// ふちがぎざぎざの葉。(0,0) が葉のつけ根で、上へのびる
export function leafPath(w, h, teeth = 9, size = 5) {
  const side = (s) => Array.from({ length: teeth * 2 + 1 }, (_, i) => {
    const t = i / (teeth * 2), half = (w / 2) * Math.sin(Math.PI * t) ** 0.75
    return [s * (half + (i % 2 ? size : 0)), -h * t]
  })
  const r = side(1), l = side(-1).reverse()
  return 'M' + [...r, ...l].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L') + 'Z'
}
const LEAF = leafPath(82, 120)
const Veins = ({ stroke = '#22302a', w = 1.4 }) => <path d="M0 14V-112M0-20L26-42M0-20L-26-42M0-46L28-68M0-46L-28-68M0-72L20-92M0-72L-20-92" fill="none" stroke={stroke} strokeWidth={w} strokeLinecap="round" />
const Holes = (p) => <><ellipse cx="18" cy="-52" rx="7" ry="5" {...p} /><ellipse cx="-19" cy="-31" rx="5" ry="6" {...p} /></>
const Sheet = ({ children, h = 170 }) => <><rect x="6" y="6" width="188" height={h - 12} rx="4" fill="#fffdf4" stroke="#cfc8ae" />{children}</>
const LineLeaf = () => <><path d={LEAF} {...ink} /><Veins /><Holes {...ink} fill="#fffdf4" /></>
const T = ({ x, y, children, s = 13, a = 'start', c = '#22302a', w = 700 }) => <text x={x} y={y} fontSize={s} fontWeight={w} textAnchor={a} fill={c}>{children}</text>
const Eye = ({ x, y }) => <g transform={`translate(${x} ${y})`}><path d="M0-34c22 0 32 16 32 34s-12 34-32 34" fill="#f3cda6" stroke="#8a5a34" strokeWidth="2" /><path d="M32-4l9 9-10 3" fill="#f3cda6" stroke="#8a5a34" strokeWidth="2" /><path d="M-4-36C16-46 34-34 34-20 20-26 8-26-4-20z" fill="#3a2c25" /><ellipse cx="20" cy="-3" rx="4" ry="5" fill="#22302a" /></g>
const Loupe = ({ x, y }) => <g transform={`translate(${x} ${y})`}><path d="M0 14v26" stroke="#6b4a2b" strokeWidth="7" strokeLinecap="round" /><ellipse rx="6" ry="17" fill="#cfe9f4" stroke="#55606a" strokeWidth="4" /></g>
const Sprout = ({ x, y, s = 1 }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 0v-40" stroke={D} strokeWidth="4" /><path d="M0-14c-18 0-24-10-26-18 14-2 24 6 26 18zM0-24c18 0 24-10 26-18-14-2-24 6-26 18z" fill={G} /><circle cy="-46" r="8" fill="#f3cb2e" /></g>
const Arrow = ({ x1, x2, y, c = '#b92f52' }) => <path d={`M${x1} ${y}H${x2}M${x1 + 7} ${y - 6}L${x1} ${y}l7 6M${x2 - 7} ${y - 6}l7 6-7 6`} fill="none" stroke={c} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
const Ground = ({ y = 150 }) => <path d={`M10 ${y}H190`} stroke="#9a7b4f" strokeWidth="4" strokeLinecap="round" />
const Record = ({ lines }) => <Sheet><g transform="translate(58 122) scale(.72)"><LineLeaf /></g>{lines.map((t, i) => <g key={i}><path d={`M104 ${52 + i * 30}h80`} stroke="#d9d2b8" /><T x={106} y={47 + i * 30}>{t}</T></g>)}</Sheet>

const OPTIONS = {
  'leaf-shade': <Sheet><g transform="translate(100 146)"><path d={leafPath(82, 120, 9, 1)} fill="#59615a" /><path d="M-30-90Q-44-40-8-4L30-20Q46-70 8-112z" fill="#3c443e" /><path d="M-24-70l40 50M-28-54l34 44M-10-100l44 56" stroke="#262d28" strokeWidth="5" opacity=".6" /></g></Sheet>,
  'leaf-line': <Sheet><g transform="translate(100 146)"><LineLeaf /></g></Sheet>,
  'leaf-scene': <Sheet><path d="M8 118q40-14 90-4t94-6v54H8z" fill="#cfe3b0" /><circle cx="164" cy="34" r="14" fill="#f5c84c" /><path d="M16 118V64h44v54" fill="#e6c9b0" stroke="#8a6d54" strokeWidth="2" /><path d="M24 76h12v12H24zM42 76h12v12H42z" fill="#a9cfe0" /><path d="M150 118V80" stroke="#7a5735" strokeWidth="6" /><circle cx="150" cy="68" r="22" fill="#79b356" /><g transform="translate(100 136) scale(.42)"><path d={leafPath(82, 120, 9, 1)} fill="#4f9a45" /><Veins stroke="#fff" /></g></Sheet>,
  'record-feel': <Record lines={['4月10日', 'きれい！', 'かわいい']} />,
  'record-full': <Record lines={['4月10日', '校門の左', '高さ12cm']} />,
  'record-place': <Record lines={['校門の左', '高さ12cm', '日付なし']} />,
  'loupe-only': <><Ground /><Sprout x={160} y={148} /><Eye x={26} y={100} /><Loupe x={104} y={100} /><Arrow x1={82} x2={128} y={66} /></>,
  'loupe-face': <><Ground /><Sprout x={166} y={148} /><Eye x={50} y={100} /><Loupe x={102} y={100} /><rect x="42" y="58" width="70" height="86" rx="10" fill="none" stroke="#b92f52" strokeWidth="2.5" strokeDasharray="6 5" /><Arrow x1={54} x2={100} y={44} /></>,
  'loupe-pick': <><Ground /><path d="M160 148v-22" stroke={D} strokeWidth="4" /><Eye x={26} y={100} /><Loupe x={78} y={100} /><g transform="rotate(24 118 112)"><Sprout x={118} y={128} s={.8} /></g><path d="M152 118l16 4M150 108l8 5" stroke="#b92f52" strokeWidth="3" /></>
}

export const Picture = ({ name }) => OPTIONS[name] ? <svg className="picture" viewBox="0 0 200 170" aria-hidden="true">{OPTIONS[name]}</svg> : null
export const hasPicture = (name) => !!OPTIONS[name]

// ---- 導入の場面
const Daisy = ({ x, y, bud, stem = 100 }) => (
  <g transform={`translate(${x} ${y})`}><path d={`M0 0V-${stem}`} stroke={D} strokeWidth="6" /><path d="M0-30c-26 2-38-10-42-22 20-4 38 6 42 22zM0-52c24 0 36-12 38-22-20-2-36 8-38 22z" fill={G} />
    <g transform={`translate(0 -${stem})`}>{Array.from({ length: 22 }, (_, i) => <path key={i} d="M0-10V-34" stroke={bud ? '#f0b9cf' : '#fff'} strokeWidth="6" strokeLinecap="round" transform={`rotate(${i * 360 / 22})`} />)}<circle r="13" fill="#f3cb2e" /></g></g>
)
const Rape = ({ x, y, pods }) => (
  <g transform={`translate(${x} ${y})`}><path d="M0 0V-150" stroke={D} strokeWidth="6" strokeLinecap="round" /><path d="M0-20c-34 0-46-16-50-30 26-4 46 10 50 30z" fill={G} />
    {[-60, -84, -108, -130].map((h, i) => { const s = i % 2 ? 1 : -1; return pods
      ? <g key={h}><path d={`M0 ${h}l${s * 16}-8`} stroke={D} strokeWidth="3" /><path d={`M${s * 16} ${h - 8}q${s * 26}-6 ${s * 40}-34q${-s * 30} 8 ${-s * 40} 34z`} fill={L} stroke={D} strokeWidth="1.5" /></g>
      : <g key={h}><path d={`M0 ${h}l${s * 22}-14`} stroke={D} strokeWidth="3" /><g transform={`translate(${s * 24} ${h - 16})`}>{[45, 135, 225, 315].map((r) => <ellipse key={r} cy="-10" rx="7" ry="10" fill="#f3cb2e" transform={`rotate(${r})`} />)}<circle r="4" fill="#c98f12" /></g></g> })}</g>
)
const Pine = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-9 0L-5-150H5L9 0z" fill="#7d5636" /><path d="M1 0L3-150H5L9 0z" fill="#5f3f26" />
    {[[-50, 92, 34], [-88, 74, 30], [-122, 54, 26], [-152, 34, 22]].map(([cy, w, h]) => <g key={cy}><path d={`M${-w} ${cy}q${w} ${-h * 2} ${w * 2} 0q${-w} ${h * .7} ${-w * 2} 0z`} fill="#2f6f45" /><path d={`M0 ${cy + h * .3}q${w * .6} 0 ${w} ${-h * .3}q${-w * .4} ${-h * .8} ${-w * .7} ${-h * .8}q${w * .2} ${h * .7} ${-w * .3} ${h * 1.1}z`} fill="#225536" /></g>)}</g>
)
const SCENES = {
  1: <><rect width="640" height="250" fill="#d8ecf3" /><path d="M0 170h640v80H0z" fill="#b9b2a2" /><path d="M0 0h640v170H0z" fill="#e8d9bf" /><path d="M0 60h640M0 116h640M120 0v60M330 0v60M520 0v60M40 60v56M230 60v56M430 60v56M130 116v54M340 116v54M540 116v54" stroke="#d3bf9d" strokeWidth="3" /><path d="M470 186q30-10 70 2" stroke="#6d675b" strokeWidth="6" fill="none" strokeLinecap="round" />
    <g transform="translate(505 186)"><path d="M0 0v-60" stroke={D} strokeWidth="5" /><g transform="rotate(-48) scale(.72)"><path d={LEAF} fill={G} /><Veins stroke="#cbe5a8" w={2} /><Holes fill="#e8d9bf" /></g><g transform="rotate(46) scale(.66)"><path d={LEAF} fill={L} /><Veins stroke={D} w={1.6} /></g><g transform="translate(0 -26) scale(.6)"><path d={LEAF} fill="#58a548" /><Veins stroke="#cbe5a8" w={2} /></g></g>
    <g transform="translate(150 128) rotate(-5)"><rect x="-86" y="-98" width="186" height="206" rx="6" fill="#00000022" /><rect x="-94" y="-104" width="186" height="206" rx="6" fill="#fffdf4" /><path d="M-78-104v-10m26 10v-10m26 10v-10m26 10v-10m26 10v-10m26 10v-10" stroke="#8b8b8b" strokeWidth="4" /><path d="M0 74V-10M0 10q-46-6-42-44 36 0 42 44zM0-10q44-8 40-46-34 2-40 46z" {...ink} strokeWidth="4" /><T x={0} y={-68} s={24} a="middle" c="#b92f52">これ、どれ？</T></g>
    <T x={322} y={120} s={74} a="middle" c="#b92f52" w={900}>?</T></>,
  2: <><rect width="640" height="250" fill="#bfe0ea" /><path d="M0 190q160-40 330-14t310-10v84H0z" fill="#9cc870" /><path d="M0 214q200-26 640 0v36H0z" fill="#7fb356" /><Daisy x={210} y={226} stem={140} bud /><Daisy x={430} y={226} stem={140} /><T x={320} y={150} s={84} a="middle" c="#b92f52" w={900}>?</T></>,
  3: <><path d="M0 0h320v250H0z" fill="#f7e9b0" /><path d="M320 0h320v250H320z" fill="#d5e7ef" /><path d="M0 218h640v32H0z" fill="#8a6a45" /><Rape x={170} y={220} /><Rape x={490} y={220} pods /><path d="M284 118h62m-16-16l16 16-16 16" fill="none" stroke="#b92f52" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /><T x={315} y={84} s={22} a="middle" c="#b92f52">2週間後</T></>,
  4: <><rect width="640" height="250" fill="#cfe6ef" /><path d="M0 206h640v44H0z" fill="#a9a59b" /><Pine x={150} y={212} s={1.2} />{Array.from({ length: 34 }, (_, i) => <circle key={i} cx={210 + (i * 73) % 330} cy={44 + (i * 41) % 110} r={3 + i % 3} fill="#e8bd23" />)}<g transform="translate(450 206)"><ellipse cy="22" rx="130" ry="9" fill="#00000026" /><path d="M-124 10v-34q4-14 34-18l34-34q6-6 18-6h62q14 0 22 10l24 32q42 4 44 22v28z" fill="#39424e" /><path d="M-46-44l24-24h26v24zM16-68h36q8 0 12 6l12 18H16z" fill="#cfe9f4" /><path d="M-90-42q30-12 44-4M-32-82q50-8 88 0M78-44q30 0 44 12" stroke="#e8bd23" strokeWidth="9" strokeLinecap="round" fill="none" /><circle cx="-72" cy="12" r="21" fill="#1b2027" /><circle cx="70" cy="12" r="21" fill="#1b2027" /><circle cx="-72" cy="12" r="9" fill="#aab3bc" /><circle cx="70" cy="12" r="9" fill="#aab3bc" /></g></>
}
export const Scene = ({ n, alt }) => SCENES[n] ? <svg className="scene" viewBox="0 0 640 250" role="img" aria-label={alt}>{SCENES[n]}</svg> : null

// ---- シール。100×100 の中に、根もとを (50,96) にしてかく
const petals = (n, c, r = 12, w = 7, h = 11) => Array.from({ length: n }, (_, i) => <ellipse key={i} cy={-r} rx={w} ry={h} fill={c} transform={`rotate(${i * 360 / n})`} />)
const STICKERS = {
  1: <g transform="translate(50 96)"><g transform="rotate(-50) scale(.5)"><path d={LEAF} fill={D} /></g><g transform="rotate(50) scale(.5)"><path d={LEAF} fill={G} /></g><g transform="scale(.58)"><path d={LEAF} fill={L} /><Veins stroke={D} w={2.5} /></g></g>,
  2: <g transform="translate(50 96)"><path d="M0 0v-52" stroke={D} strokeWidth="5" /><path d="M0-14c-20 0-28-10-30-18 16-2 28 6 30 18z" fill={G} /><g transform="translate(0 -62)">{petals(16, '#f3bfd3', 18, 4, 11)}<circle r="10" fill="#f3cb2e" /></g></g>,
  3: <g transform="translate(50 96) scale(.6)"><Rape x={0} y={0} /></g>,
  4: <g transform="translate(50 96) scale(.5)"><Pine x={0} y={0} /></g>,
  5: <g transform="translate(50 96)">{[-46, -28, -12, 6, 22, 40].map((r, i) => <path key={r} d="M-4 0Q-3-50 0-76Q5-46 4 0z" fill={i % 2 ? L : G} transform={`rotate(${r})`} />)}</g>,
  6: <g transform="translate(50 96)">{[-42, 0, 42].map((r) => <g key={r} transform={`rotate(${r})`}><path d="M0 0V-78" stroke={D} strokeWidth="3" />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M0 ${-18 - i * 10}l${-20 + i * 2.8}-9 ${20 - i * 2.8} 2 ${20 - i * 2.8}-2z`} fill={G} />)}</g>)}</g>,
  7: <><path d="M10 96q6-34 42-34t40 34z" fill="#9b9c94" /><path d="M12 84q10-34 40-30 34-2 38 28-14 6-22-2-10 10-20 0-10 10-18 0-8 8-18 4z" fill="#5f9b3c" /><path d="M34 56V40m12 14V34m14 20V38" stroke="#a5672f" strokeWidth="2" /><path d="M34 40l4-3m8-3l4-3m10 7l4-3" stroke="#a5672f" strokeWidth="5" strokeLinecap="round" /></>,
  8: <><path d="M46 96V40h8v56z" fill="#7d5636" /><rect x="10" y="12" width="80" height="48" rx="4" fill="#fffdf4" stroke="#7d5636" strokeWidth="4" /><path d="M50 18v10M28 38V28h44v10M20 52V42h16v10M64 52V42h16v10" fill="none" stroke="#b92f52" strokeWidth="3" /></>,
  9: <g transform="translate(50 96)"><path d="M0 0v-56" stroke={D} strokeWidth="6" /><path d="M0-10c-24 0-32-12-34-22 20-2 32 8 34 22zM0-22c24 0 32-12 34-22-20-2-32 8-34 22z" fill={G} /><g transform="translate(0 -66)">{petals(14, '#f5b921', 18, 6, 12)}<circle r="14" fill="#6d4420" /></g></g>,
  10: <><path d="M12 30h76v58a8 8 0 0 1-8 8H20a8 8 0 0 1-8-8z" fill="#bfe3ee" stroke="#6c98a8" strokeWidth="3" /><path d="M38 94q-8-20 0-44M60 94q8-18 0-40" stroke={G} strokeWidth="5" fill="none" /><path d="M36 80l-10-6m12-6l-12-4m14-4l10-6M62 82l10-6m-10-8l12-4m-14-4l-9-6" stroke={L} strokeWidth="4" strokeLinecap="round" /><g fill="#fff" stroke="#6c98a8"><circle cx="50" cy="44" r="4" /><circle cx="72" cy="50" r="3" /><circle cx="30" cy="42" r="3" /></g></>,
  11: <><path d="M46 96V60h8v36z" fill="#7d5636" /><circle cx="50" cy="38" r="28" fill={G} /><circle cx="32" cy="50" r="16" fill="#58a548" /><circle cx="68" cy="50" r="17" fill={D} /><path d="M24 14q-6 9 0 12 6-3 0-12zM78 10q-6 9 0 12 6-3 0-12zM88 32q-6 9 0 12 6-3 0-12z" fill="#4a9fc4" /></>,
  12: <g transform="translate(50 96)"><path d="M-14-34h28l-4 34h-20z" fill="#bfe3ee" stroke="#6c98a8" strokeWidth="2" /><path d="M-12-20h24l-2 18h-20z" fill="#3f7fc4" /><path d="M0-6v-50" stroke={D} strokeWidth="4" /><g transform="translate(0 -66)">{petals(10, '#5b9be0', 14, 8, 10)}{petals(7, '#86b9ee', 7, 6, 8)}</g></g>,
  13: <><path d="M50 40c-22 0-24 18-18 32 4 10 14 14 18 26 4-12 14-16 18-26 6-14 4-32-18-32z" fill="#e2527a" /><path d="M50 98c-3-8-8-12-12-17h24c-4 5-9 9-12 17z" fill="#fbeef1" /><path d="M50 42Q30 30 30 8q20 6 20 34zM50 42Q70 30 70 8 50 14 50 42zM50 42Q42 20 50 2q8 18 0 40z" fill={G} /></>,
  14: <><path d="M10 76h80v20H10z" fill="#8a5d38" /><path d="M10 86h80" stroke="#6b4529" strokeWidth="2" /><path d="M32 76V24M68 76V20" stroke={D} strokeWidth="4" /><path d="M32 62q-20-2-20-16 18 0 20 16zM32 46q20-4 18-18-18 2-18 18zM68 60q20-2 20-16-18 0-20 16zM68 42q-18-4-16-18 16 2 16 18z" fill={G} /><g fill="#d8412f"><circle cx="42" cy="58" r="8" /><circle cx="60" cy="66" r="8" /><circle cx="76" cy="34" r="7" /></g></>,
  15: <><path d="M10 30q20-10 40 0 20-10 40 0v56q-20-10-40 0-20-10-40 0z" fill="#fffdf4" stroke="#7d5636" strokeWidth="4" /><path d="M50 30v56" stroke="#7d5636" strokeWidth="3" /><g transform="translate(30 74) scale(.3)"><path d={LEAF} fill={G} /></g><g transform="translate(70 54)">{petals(8, '#e2527a', 9, 4, 7)}<circle r="5" fill="#f3cb2e" /></g><path d="M58 72h24" stroke="#b7ae94" strokeWidth="3" /></>
}
export const Sticker = ({ n }) => <svg viewBox="0 0 100 100" aria-hidden="true">{STICKERS[n]}</svg>

// 学校の庭。シールを手に入れた回の植物が、色つきで現れる
const SPOTS = [[1, 118, 356, 84], [2, 206, 372, 92], [3, 296, 330, 130], [4, 36, 262, 190], [5, 392, 380, 78], [6, 478, 338, 96], [7, 566, 392, 82], [8, 470, 232, 104], [9, 640, 306, 130], [10, 742, 372, 112], [11, 836, 236, 180], [12, 660, 414, 74], [13, 336, 424, 66], [14, 566, 280, 100], [15, 868, 396, 96]]
export function Garden({ got }) {
  return (
    <svg className="garden" viewBox="0 0 1000 500" role="img" aria-label={`学校の庭の絵。15の植物や道具のうち、${got.length}こが色づいている`}>
      <rect width="1000" height="500" fill="#a9d7e6" /><circle cx="880" cy="76" r="40" fill="#fff0b8" />
      <path d="M80 90q10-26 40-20 14-26 46-10 30-4 30 30zM600 60q10-20 34-16 14-20 40-6 24 0 24 22z" fill="#fff" opacity=".85" />
      <path d="M0 250q180-90 380-30t620-40v320H0z" fill="#8fc3a0" />
      <path d="M250 110h460v170H250z" fill="#f4ead5" /><path d="M710 110h36v170h-36z" fill="#d6c5a4" /><path d="M430 66h100v214H430z" fill="#fbf4e4" /><path d="M250 100h496v14H250z" fill="#b0563c" /><circle cx="480" cy="100" r="19" fill="#fff" stroke="#6d675b" strokeWidth="4" /><path d="M480 88v12l8 6" stroke="#6d675b" strokeWidth="3" fill="none" />
      {[274, 326, 378, 552, 604, 656].flatMap((x) => [136, 196].map((y) => <rect key={`${x}${y}`} x={x} y={y} width="36" height="34" fill="#8fc0d3" />))}
      <path d="M0 292q260-46 520-14t480-22v244H0z" fill="#9ccb6b" /><path d="M0 384q300-40 560-8t440-22v146H0z" fill="#7fb34f" /><path d="M430 280h100l60 220H330z" fill="#e6d3a8" opacity=".9" />
      {SPOTS.map(([n, x, y, s]) => <svg key={n} x={x} y={y - (s - 84)} width={s} height={s} viewBox="0 0 100 100" className={got.includes(n) ? '' : 'yet'}><ellipse cx="50" cy="96" rx="34" ry="4" fill="#00000024" />{STICKERS[n]}</svg>)}
    </svg>
  )
}

// ---- うごく図解。s は今の場面の番号
const Tag = ({ x, y, children, show = true }) => show ? <g><rect x={x - 46} y={y - 17} width="92" height="24" rx="12" fill="#fffdf4" stroke="#22302a" /><T x={x} y={y} a="middle">{children}</T></g> : null
const mv = (x, y, k = 1, o = 1) => ({ transform: `translate(${x}px,${y}px) scale(${k})`, opacity: o })
const grains = Array.from({ length: 26 }, (_, i) => [((i * 67) % 300) - 150, ((i * 101) % 280) - 140])
export const MOVES = {
  loupe: { n: 3, draw: (s) => <><rect width="640" height="300" fill="#e4f1e0" /><path d="M0 262h330" stroke="#9a7b4f" strokeWidth="6" /><Sprout x={262} y={260} s={2.2} /><g className="mv" style={mv(s === 0 ? 40 : s === 1 ? 92 : 112, 0)}><g transform="translate(0 160) scale(1.5)"><Eye x={0} y={0} /><Loupe x={50} y={0} /></g></g>
    <circle cx="490" cy="150" r="126" fill="#fffdf4" stroke="#55606a" strokeWidth="10" /><g transform="translate(490 215)"><g className="mv" style={mv(0, 0, s === 0 ? .5 : s === 1 ? .8 : 1.1)}>{s < 2 && <path d={LEAF} fill={L} opacity=".5" transform={`translate(${s ? 6 : 14} ${s ? 4 : 10})`} />}<path d={LEAF} fill={G} opacity={s < 2 ? .5 : 1} /><g className="mv" style={{ opacity: s < 2 ? 0 : 1 }}><Veins stroke="#e6f3cf" w={2} /><Holes fill="#fffdf4" /></g></g></g></> },
  micro: { n: 4, draw: (s) => { const [x, y, k] = [[0, 0, 1], [0, 0, 4], [70, -62, 1], [70, -62, 4]][s]; return <><rect width="640" height="300" fill="#22302a" /><clipPath id="view"><circle cx="320" cy="150" r="134" /></clipPath><g clipPath="url(#view)"><rect width="640" height="300" fill={k > 1 ? '#c9c08d' : '#fffbe6'} /><g transform="translate(320 150)"><g className="mv" style={{ transform: `scale(${k})` }}><g className="mv" style={mv(x, y)}>{grains.filter(([a, b]) => Math.hypot(a, b) > 46 && Math.hypot(a + 70, b - 62) > 44).map(([a, b], i) => <circle key={i} cx={a} cy={b} r="6" fill="#dcae2b" stroke="#a87a10" />)}<circle cx="-70" cy="62" r="11" fill="#e2527a" stroke="#8f2546" strokeWidth="1.5" /></g></g></g></g><T x={40} y={48} s={24} c="#fff">{k > 1 ? '400倍' : '100倍'}</T><T x={600} y={48} s={17} a="end" c="#fff">{k > 1 ? 'せまい・暗い' : '広い・明るい'}</T></> } },
  fruit: { n: 4, draw: (s) => <><rect width="640" height="300" fill="#fdf5dc" /><path d="M320 300V214" stroke={D} strokeWidth="10" /><g transform="translate(320 214)">{[-1, 1].map((d) => <g key={d}><g className="mv" style={mv(s ? d * 150 : 0, s ? 66 : 0, 1, s > 1 ? 0 : 1)}><path d={`M0 0Q${d * 40}-80 ${d * 104}-120Q${d * 130}-40 0 0z`} fill="#f3cb2e" /></g><g className="mv" style={mv(s ? d * 90 : 0, s ? 70 : 0, 1, s > 1 ? 0 : 1)}><path d={`M0 0Q${d * 24}-60 ${d * 42}-112`} stroke="#7a8f2a" strokeWidth="5" fill="none" /><ellipse cx={d * 43} cy="-118" rx="8" ry="13" fill="#d98f12" /></g></g>)}
      <g className="mv" style={mv(0, 0, [1, 1.05, 1.5, 1.75][s])}><path d="M-15 0Q-22-52-9-84H9Q22-52 15 0z" fill={L} stroke={D} strokeWidth="2" /><path d="M-9-84v-14h18v14z" fill="#a9cf63" stroke={D} strokeWidth="2" /><path d="M-8-6Q-14-50-4-76H4Q14-50 8-6z" fill="#eef6d5" />{[-18, -34, -50, -66].map((y) => <circle key={y} cy={y} r={s > 1 ? 6.4 : 3.6} fill={s > 2 ? '#b98534' : '#fff'} stroke={D} strokeWidth="1.2" />)}</g></g><Tag x={470} y={214} >{s > 2 ? '果実' : '子房'}</Tag><path d="M424 210L346 190" stroke="#22302a" /><Tag x={170} y={214}>{s > 2 ? '種子' : '胚珠'}</Tag><path d="M216 210L316 176" stroke="#22302a" /></> },
  pine: { n: 4, draw: (s) => <><rect width="640" height="300" fill="#d8ecf3" /><path d="M0 214Q90 190 150 120" stroke="#7d5636" strokeWidth="14" fill="none" strokeLinecap="round" /><g transform="translate(150 118)">{[-70, -46, -20, 8, 34, 60, 84].map((r) => <path key={r} d="M0 0V-74" stroke={D} strokeWidth="4" transform={`rotate(${r})`} strokeLinecap="round" />)}{[-34, -12, 10, 32].map((r) => <ellipse key={r} cy="-26" rx="8" ry="18" fill="#dcae2b" stroke="#a87a10" transform={`rotate(${r})`} />)}</g><Tag x={90} y={270}>雄花</Tag>
      {Array.from({ length: 24 }, (_, i) => { const hit = i % 8 === 0, far = [150 + (i * 47) % 460, 24 + (i * 61) % 240]; const [x, y] = s === 0 ? [150 + (i % 6) * 5 - 12, 92 + (i % 4) * 5] : hit ? (s === 1 ? [300 + i * 8, 60 + i * 7] : [496 + (i % 3) * 6, 178 + i]) : far; return <g key={i} className="mv" style={{ ...mv(x, y), transitionDelay: `${(i % 8) * 60}ms` }}><circle r="5" fill="#e8bd23" /><circle cx="-6" cy="-3" r="4" fill="#fff" stroke="#b98d10" /><circle cx="6" cy="-3" r="4" fill="#fff" stroke="#b98d10" /></g> })}
      <g transform="translate(520 176)"><path d="M-10 60Q50 50 78-30Q20-26-10 8z" fill="#a8744a" stroke="#6b4529" strokeWidth="2" /><g className="mv" style={mv(4, 14, s > 2 ? 1.5 : 1)}><ellipse rx="13" ry="10" fill={s > 2 ? '#6b4529' : '#eef6d5'} stroke={D} strokeWidth="2" />{s > 2 && <path d="M8-6Q40-44 62-40 50-8 10 6z" fill="#d9b98e" stroke="#6b4529" />}</g></g><Tag x={540} y={270}>{s > 2 ? '種子' : '胚珠'}</Tag></> }
}
