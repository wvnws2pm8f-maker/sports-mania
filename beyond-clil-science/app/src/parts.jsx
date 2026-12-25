import { useState } from 'react'
import { composeSentence, parseTemplate, slotCount } from './template.js'
import { shrinkImage } from './store.js'

export function Area({ id, label, hint, value, onChange, rows = 3, lang }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && <p id={`${id}-h`}>{hint}</p>}
      <textarea id={id} lang={lang} rows={rows} maxLength={600} aria-describedby={hint ? `${id}-h` : undefined}
        value={value || ''} onChange={(e) => onChange(e.target.value)} />
    </div>
  )
}

// 自分の考えを書くまで開けない答え合わせ
export function Reveal({ label, locked, lockedText, open, onOpen, children }) {
  if (open) return <div className="reveal">{children}</div>
  return (
    <p className="reveal-btn">
      <button className="btn ghost" disabled={locked} onClick={onOpen}>{label}</button>
      {locked && <small>{lockedText}</small>}
    </p>
  )
}

export function Blanks({ parts, values, onChange, label, lang }) {
  let n = -1
  return (
    <p className="blanks" lang={lang}>
      {parts.map((p, i) => {
        if (p.text !== undefined) return <span key={i}>{p.text}</span>
        n += 1
        const at = n
        const v = values[at] || ''
        const width = Math.max(12, [...(v || p.slot)].reduce((w, c) => w + (c.charCodeAt(0) > 255 ? 2 : 1), 5))
        return (
          <input key={i} aria-label={`${label} ${at + 1}${p.slot ? `：${p.slot}` : ''}`} placeholder={p.slot} value={v} maxLength={80}
            style={{ width: `${Math.min(width, 34)}ch` }}
            onChange={(e) => { const nv = [...values]; nv[at] = e.target.value; onChange(nv) }} />
        )
      })}
    </p>
  )
}

export function FrameBuilder({ groups, onUse }) {
  const [picked, setPicked] = useState(null)
  const [values, setValues] = useState([])
  const parts = picked && parseTemplate(picked.template, { bareLetters: picked.bareLetters })
  const filled = parts && Array.from({ length: slotCount(parts) }, (_, i) => values[i]?.trim()).every(Boolean)
  const choose = (f) => { setPicked(f); setValues([]) }
  return (
    <div className="frames">
      {groups.map((g) => (
        <div key={g.title}>
          <h3>{g.title}</h3>
          <ul>
            {g.list.map((f) => (
              <li key={f.template}>
                <button aria-pressed={picked?.template === f.template} onClick={() => choose({ ...f, bareLetters: g.bareLetters })}>
                  <span lang="en">{f.template}</span>{f.nuance && <small>{f.nuance}</small>}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {parts && (
        <div className="builder">
          <Blanks parts={parts} values={values} onChange={setValues} label="空欄" lang="en" />
          <button className="btn" disabled={!filled} onClick={() => { onUse(composeSentence(parts, values)); setPicked(null) }}>この文を結論に入れる</button>
        </div>
      )}
    </div>
  )
}

export function ImagePicker({ value, onChange }) {
  const [error, setError] = useState('')
  const pick = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try { onChange(await shrinkImage(file)); setError('') } catch { setError('この画像は読み込めませんでした。JPEGかPNGで試してください。') }
  }
  return (
    <div className="field">
      <label htmlFor="image">図・スケッチの写真</label>
      <p>人の顔や名前が写っていないものを選ぶ。</p>
      <input id="image" type="file" accept="image/*" onChange={pick} />
      {error && <p role="alert">{error}</p>}
      {value && <p><img className="pic" src={value} alt="選んだ図" /><button className="btn ghost" onClick={() => onChange('')}>図を外す</button></p>}
    </div>
  )
}
