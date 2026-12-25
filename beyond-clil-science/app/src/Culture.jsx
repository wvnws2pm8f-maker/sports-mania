import { Area, Blanks, Reveal } from './parts.jsx'
import { parseTemplate, slotCount } from './template.js'

const HOW = {
  comparison_card: '2枚のカードを比べて、ちがいから理由を導こう。',
  stepped_hints: 'ヒントは1つずつ。開く前に、まず自分で考えてみよう。',
  matching: 'それぞれを結びつけてから、もう1歩考えを進めよう。'
}

export default function Culture({ ep, work, set }) {
  const c = ep.culture_bonus_riddle
  const cu = work.culture || {}
  const put = (patch) => set((w) => ({ culture: { ...w.culture, ...patch } }))
  const of = (type) => c.scaffolds.filter((s) => s.type === type)
  const hints = of('hint')
  const items = of('match_item')
  const options = of('choices').flatMap((s) => s.options)
  const fills = of('fill_in').map((s) => parseTemplate(s.template))
  const shown = cu.hints || 0
  const lang = c.is_english_challenge ? 'en' : undefined

  const complete =
    fills.every((parts, i) => Array.from({ length: slotCount(parts) }, (_, k) => cu.fill?.[i]?.[k]?.trim()).every(Boolean)) &&
    items.every((_, i) => cu.match?.[i]) &&
    (fills.length + items.length > 0 || !!cu.free?.trim())

  return (
    <>
      {c.is_english_challenge && <p className="tag">English Culture Challenge</p>}
      <h2 lang={lang}>{c.question}</h2>
      <p>{HOW[c.scaffold_type]}</p>

      {of('card').length > 0 && (
        <div className="cards">
          {of('card').map((s) => <section key={s.label}><h3>{s.label}</h3><p>{s.detail}</p></section>)}
        </div>
      )}

      {hints.length > 0 && (
        <ol className="hints">
          {hints.slice(0, shown).map((h) => <li key={h.text}>{h.text}</li>)}
          {shown < hints.length && (
            <li><button className="btn ghost" onClick={() => put({ hints: shown + 1 })}>{shown ? '次のヒントを開く' : 'ヒントを開く'}（残り{hints.length - shown}）</button></li>
          )}
        </ol>
      )}

      {items.length > 0 && (
        <ul className="match">
          {items.map((s, i) => (
            <li key={s.item}>
              <label htmlFor={`m${i}`}>{s.item}</label>
              <select id={`m${i}`} value={cu.match?.[i] || ''} onChange={(e) => put({ match: { ...cu.match, [i]: e.target.value } })}>
                <option value="">選ぶ</option>
                {options.map((o) => <option key={o}>{o}</option>)}
              </select>
            </li>
          ))}
        </ul>
      )}

      {fills.map((parts, i) => (
        <Blanks key={i} parts={parts} label="空欄" lang={lang} values={cu.fill?.[i] || []}
          onChange={(v) => put({ fill: { ...cu.fill, [i]: v } })} />
      ))}

      {of('extend').map((s, i) => (
        <Area key={s.text} id={`ext${i}`} label={s.text} value={cu.ext?.[i]} onChange={(v) => put({ ext: { ...cu.ext, [i]: v } })} />
      ))}

      {fills.length + items.length === 0 && <Area id="free" label="自分の答え" value={cu.free} onChange={(free) => put({ free })} />}

      <Reveal label="答え合わせ" locked={!complete} lockedText="空欄をすべてうめると開ける。" open={cu.open} onOpen={() => put({ open: true })}>
        <p className="big">{c.answer}</p>
        <h3>現実の世界とのつながり</h3>
        <p>{c.real_world_connection}</p>
      </Reveal>
    </>
  )
}
