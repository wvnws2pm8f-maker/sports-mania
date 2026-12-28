import { useState } from 'react'
import { lensById } from './data.js'
import { Say } from './Crow.jsx'

// 3つのメガネから1つ選び、書き出しと言葉のカードを使って、自分の英文を作る
export default function LensWriter({ list, work, set }) {
  const [tip, setTip] = useState(null)
  const c = list.find((l) => l.lens_id === work.lens)
  const en = work.en || ''
  const put = (v) => { set({ en: v }); setTip(null) }
  const close = (t) => (t.trim() && !/[.!?]$/.test(t.trim()) ? `${t.trim()}.` : t.trim())
  const start = (s) => put([close(en), s.trim()].filter(Boolean).join(' ') + ' ')
  const add = (w) => put(`${en.trimEnd()}${en.trim() ? ' ' : ''}${w} `)
  const speak = () => { const u = new SpeechSynthesisUtterance(en); u.lang = 'en-US'; u.rate = 0.85; speechSynthesis.cancel(); speechSynthesis.speak(u) }
  const check = () => {
    const text = close(en)
    const used = c.words.filter((w) => text.toLowerCase().includes(w.en.toLowerCase()))
    const only = c.starters.some((s) => close(s.en) === text)
    if (!only) set({ en: text })
    setTip(only ? ['think', 'まだ書き出しだけだ', '観察で見つけたことを、言葉のカードか自分の言葉で続けよう。']
      : used.length ? ['happy', '見つけたことが伝わる！', `「${used.map((w) => w.ja).join('」「')}」が入っている。この文は、自分の観察と合っているかな？`]
        : ['happy', '自分の言葉で書けた！', '友達に読んでもらおう。観察した証拠が伝わったかな？'])
  }
  return (
    <section className="writer">
      <h2>メガネを1つ選ぼう</h2>
      <div className="lenses three" role="radiogroup" aria-label="科学のメガネ">
        {list.map((l) => { const lens = lensById(l.lens_id); return (
          <label key={l.lens_id} className={work.lens === l.lens_id ? 'on' : ''}>
            <input type="radio" name="lens" checked={work.lens === l.lens_id} onChange={() => { set({ lens: l.lens_id }); setTip(null) }} />
            <span className="ico" aria-hidden="true">{lens.icon}</span><span><b>{l.question}</b><small>{lens.name}</small></span>
          </label>) })}
      </div>
      {c && (
        <>
          <div className="field"><label htmlFor="idea">① 言いたいことを、日本語で一言</label>
            <input id="idea" maxLength={80} value={work.idea || ''} onChange={(e) => set({ idea: e.target.value })} /></div>
          <h3>② 書き出しを選ぶ</h3>
          <div className="tiles">{c.starters.map((s) => <button key={s.en} onClick={() => start(s.en)}><b lang="en">{s.en} …</b><small>{s.ja}</small></button>)}</div>
          <h3>③ 言葉を足す</h3>
          <div className="tiles">{c.words.map((w) => <button key={w.en} onClick={() => add(w.en)}><b lang="en">{w.en}</b><small>{w.ja}</small></button>)}</div>
          <div className="field"><label htmlFor="en">わたしの英文</label><p>カードにない言葉を使っても、書き直してもよい。</p>
            <textarea id="en" lang="en" rows={3} maxLength={600} value={en} onChange={(e) => put(e.target.value)} /></div>
          <div className="row">
            <button className="btn" disabled={!en.trim()} onClick={check}>クロウ教授に見せる</button>
            {'speechSynthesis' in window && <button className="btn ghost" disabled={!en.trim()} onClick={speak}>音で聞く</button>}
            <button className="btn ghost" disabled={!en} onClick={() => put('')}>書き直す</button>
          </div>
          <div role="status">{tip && <Say mood={tip[0]} tone={tip[0] === 'happy' ? 'good' : 'retry'} title={tip[1]}><p>{tip[2]}</p></Say>}</div>
          {tip?.[0] === 'happy' && <details className="more"><summary>別の書き方の例を見る</summary><p lang="en" className="big">{c.example}</p></details>}
        </>
      )}
    </section>
  )
}
