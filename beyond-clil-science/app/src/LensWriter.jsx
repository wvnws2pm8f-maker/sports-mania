import { useState } from 'react'
import { lensById } from './data.js'
import { Say } from './Crow.jsx'
import { Area } from './parts.jsx'

const HOLE = /\{(\d)\}/
// 文の形を「文字」と「空らん」に分ける
const split = (t) => t.split(/(\{\d\})/).filter(Boolean).map((s) => (HOLE.test(s) ? { slot: +s.match(HOLE)[1] - 1 } : { text: s }))
const upper = (s) => s.replace(/(^|[.!?]\s+)([a-z])/g, (_, a, b) => a + b.toUpperCase())
const fill = (t, f) => t.replace(/\{(\d)\}/g, (_, n) => f(+n - 1))
// 日本語の文にある言葉から、合いそうなメガネを見つける
const hit = (lens, idea) => lens.keywords.find((k) => idea.includes(k))

// 言いたいことを日本語で書く → メガネを選ぶ → 文の形を選ぶ → 言葉をはめる
export default function LensWriter({ list, work, set }) {
  const [at, setAt] = useState(null)       // 選んだ文の形
  const [vals, setVals] = useState([])     // 空らんに入れた言葉 {en, ja}
  const [cur, setCur] = useState(0)        // いま入れる空らん
  const [added, setAdded] = useState(false)
  const idea = work.idea || '', en = work.en || ''
  const c = list.find((l) => l.lens_id === work.lens)
  const f = c && at !== null && c.frames[at]
  const pick = (i) => { setAt(i); setVals([]); setCur(0); setAdded(false) }
  const put = (v) => {
    const next = [...vals]; next[cur] = v; setVals(next)
    const empty = f.slots.findIndex((_, i) => !next[i]?.en.trim())
    if (v.tap && empty >= 0) setCur(empty)
  }
  const ready = f && f.slots.every((_, i) => vals[i]?.en.trim())
  const made = ready && upper(fill(f.en, (i) => vals[i].en.trim().replace(/[.。]+$/, '')))
  const use = () => { set((w) => ({ en: [w.en?.trim(), made].filter(Boolean).join(' ') })); setAt(null); setAdded(true) }
  const speak = () => { const u = new SpeechSynthesisUtterance(en); u.lang = 'en-US'; u.rate = 0.85; speechSynthesis.cancel(); speechSynthesis.speak(u) }
  const group = f && c.words[f.slots[cur]]
  return (
    <section className="writer">
      <h2>① 言いたいことを、日本語で書く</h2>
      <Area id="idea" rows={2} label="今回の授業で気づいたこと" hint="例：今回の授業では、比べることが大切だと気づいた。" value={idea} onChange={(v) => set({ idea: v })} />
      {!idea.trim() ? <p>日本語で書くと、使えるメガネと英語の文の形が出てくる。</p> : <>
        <h2>② 使うメガネを選ぶ</h2>
        <div className="lenses three" role="radiogroup" aria-label="科学のメガネ">
          {list.map((l) => { const lens = lensById(l.lens_id), k = hit(lens, idea); return (
            <label key={l.lens_id} className={work.lens === l.lens_id ? 'on' : ''}>
              <input type="radio" name="lens" checked={work.lens === l.lens_id} onChange={() => { set({ lens: l.lens_id }); setAt(null); setAdded(false) }} />
              <span className="ico" aria-hidden="true">{lens.icon}</span><span><b>{lens.name_ja}</b><small>{l.question}</small>{k && <em>おすすめ：「{k}」と書いてある</em>}</span>
            </label>) })}
        </div>
      </>}
      {c && idea.trim() && (
        <>
          <h2>③ 英語の文の形を選ぶ</h2>
          <div className="shapes">{c.frames.map((x, i) => (
            <button key={x.en} aria-pressed={at === i} onClick={() => pick(i)}>
              <small>{x.use}</small>
              <b lang="en">{fill(x.en, () => '＿＿＿')}</b>
              <span>{fill(x.ja, () => '…')}</span>
              <i><b>例文</b><span lang="en">{x.example.en}</span><span>{x.example.ja}</span></i>
            </button>
          ))}</div>
        </>
      )}
      {f && (
        <section className="build">
          <h2>④ 言葉をはめて、文を作る</h2>
          <p className="line" lang="en">{split(f.en).map((p, i) => p.text ? <span key={i}>{p.text}</span>
            : <button key={i} aria-pressed={cur === p.slot} aria-label={`空らん${p.slot + 1}`} onClick={() => setCur(p.slot)}>{vals[p.slot]?.en.trim() || p.slot + 1}</button>)}</p>
          <p className="mean">{fill(f.ja, (i) => vals[i]?.ja || vals[i]?.en.trim() || '…')}</p>
          <h3>{cur + 1} に入れる言葉：{group.title}</h3>
          <div className="tiles">{group.list.map((w) => <button key={w.en} aria-pressed={vals[cur]?.en === w.en} onClick={() => put({ ...w, tap: true })}><b lang="en">{w.en}</b><small>{w.ja}</small></button>)}</div>
          <div className="field"><label htmlFor="own">カードにない言葉は、自分で書く</label>
            <input id="own" lang="en" maxLength={60} value={vals[cur]?.tap ? '' : vals[cur]?.en || ''} onChange={(e) => put({ en: e.target.value })} /></div>
          <button className="btn" disabled={!ready} onClick={use}>この文を使う</button>
        </section>
      )}
      {(en || added) && (
        <section>
          <h2>わたしの英文</h2>
          <div role="status">{added && <Say mood="happy" tone="good" title="英文ができた！"><p>言いたかったことは「{idea.trim().replace(/。$/, '')}」。英文と合っているかな？　③でもう1つ文を足してもよい。</p></Say>}</div>
          <Area id="en" lang="en" label="完成した英文" hint="自由に書き直してもよい。" value={en} onChange={(v) => set({ en: v })} />
          <div className="row">
            {'speechSynthesis' in window && <button className="btn ghost" disabled={!en.trim()} onClick={speak}>音で聞く</button>}
            <button className="btn ghost" disabled={!en} onClick={() => { set({ en: '' }); setAdded(false) }}>英文を消す</button>
          </div>
        </section>
      )}
    </section>
  )
}
