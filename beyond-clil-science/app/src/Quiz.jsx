import { useEffect, useRef, useState } from 'react'
import { Crow, Say } from './Crow.jsx'
import { Glass } from './Glass.jsx'
import { Picture, hasPicture, MOVES } from './Pictures.jsx'
import { chime } from './sound.js'

export const toNumber = (v) => parseFloat((v || '').normalize('NFKC')) // 全角の数字も読む
const isRight = (c, v) => c.options ? v === c.answer : v.trim() !== '' && Math.abs(toNumber(v) - c.answer) < 0.05

// 理解の確認。1問ずつ大きく出し、答えるとすぐに、正解かどうかと、その理由が出る
export function Quiz({ checks, work, set, store, name }) {
  const open = (i) => !!work.locks?.[i]
  const count = checks.filter((_, i) => open(i)).length
  const [at, setAt] = useState(() => Math.max(0, checks.findIndex((_, i) => !open(i))))
  const [last, setLast] = useState(null) // 直前にまちがえた答え
  const [typed, setTyped] = useState('')
  const c = checks[at], ok = open(at)
  const go = (i) => { setAt(i); setLast(null); setTyped('') }
  const answer = (v) => {
    const right = isRight(c, v)
    chime(right, store.state.sound)
    setLast(right ? null : v)
    set((w) => right
      ? { locks: { ...w.locks, [at]: true }, calc: { ...w.calc, [at]: v } }
      : { miss: { ...w.miss, [at]: (w.miss?.[at] || 0) + 1 } })
  }
  const wrongText = last !== null && (c.routes?.[last.normalize('NFKC').trim()] || c.routes?.[last] || c.hint)
  return (
    <section className={`quiz ${ok ? 'right' : last !== null ? 'wrong' : ''}`}>
      <header>
        <h2>{name} {count}／{checks.length}</h2>
        <div className="dots">{checks.map((_, i) => <button key={i} aria-label={`${i + 1}問目${open(i) ? '（正解）' : ''}`} aria-current={i === at ? 'step' : undefined} className={open(i) ? 'on' : ''} onClick={() => go(i)}>{open(i) ? '✓' : i + 1}</button>)}</div>
      </header>
      <p className="q">{c.question}</p>
      {c.options ? (
        <div className={`choices ${c.pictures ? 'pics' : ''}`}>
          {c.options.map((o, i) => {
            const state = ok && o === c.answer ? 'yes' : o === last ? 'no' : ''
            return <button key={o} className={state} disabled={ok} onClick={() => answer(o)}>{hasPicture(c.pictures?.[i]) && <Picture name={c.pictures[i]} />}<span>{o}</span>{state && <i aria-hidden="true">{state === 'yes' ? '○' : '✕'}</i>}</button>
          })}
        </div>
      ) : (
        <form className="row number" onSubmit={(e) => { e.preventDefault(); if (typed.trim()) answer(typed) }}>
          <input id="quiz-number" aria-label="答え" inputMode="decimal" maxLength={8} disabled={ok} value={ok ? work.calc?.[at] || '' : typed} onChange={(e) => { setTyped(e.target.value); setLast(null) }} /><span>{c.unit}</span>
          {!ok && <button className="btn" disabled={!typed.trim()}>確かめる</button>}
        </form>
      )}
      <div role="status">
        {ok && <Say key={`y${at}`} mood="happy" tone="good" title="正解！"><p>{c.good || `${c.options ? 'そう言える証拠' : 'どんな式で求めたか'}を、友達に説明してみよう。`}</p></Say>}
        {!ok && last !== null && <Say key={`n${at}${last}${work.miss?.[at]}`} mood="think" tone="retry" title="おしい。もう一度考えよう"><p>{wrongText}</p></Say>}
      </div>
      {ok && at < checks.length - 1 && <button className="btn" onClick={() => go(at + 1)}>次の問題へ</button>}
      {count === checks.length && at === checks.length - 1 && <p className="all">全問クリア。最後に、最初の{name === '錠' ? '謎' : '疑問'}に答えよう。</p>}
    </section>
  )
}

// うごく図解。自動で進めても、1つずつ進めてもよい
export function Explain({ x }) {
  const move = MOVES[x.id]
  const [s, setS] = useState(0)
  const [play, setPlay] = useState(false)
  useEffect(() => {
    if (!play) return
    const t = setTimeout(() => (s < move.n - 1 ? setS(s + 1) : setPlay(false)), 3200)
    return () => clearTimeout(t)
  }, [play, s, move])
  return (
    <figure className="explain">
      <figcaption>うごく図解：{x.title}</figcaption>
      <svg viewBox="0 0 640 300" role="img" aria-label={x.steps[s]}>{move.draw(s)}</svg>
      <p aria-live="polite"><b>{s + 1}／{move.n}</b>　{x.steps[s]}</p>
      <div className="row">
        <button className="btn" onClick={() => { if (play) setPlay(false); else { setS(0); setPlay(true) } }}>{play ? '止める' : '再生する'}</button>
        <button className="btn ghost" disabled={!s} onClick={() => { setPlay(false); setS(s - 1) }}>前へ</button>
        <button className="btn ghost" disabled={s === move.n - 1} onClick={() => { setPlay(false); setS(s + 1) }}>次へ</button>
      </div>
    </figure>
  )
}

// 謎が解けたときの演出。ステンドグラスにガラスが1枚はまる
export function Celebrate({ ep, total, got, next, onClose }) {
  const ref = useRef(null)
  useEffect(() => { ref.current.showModal() }, [])
  return (
    <dialog ref={ref} className="party" onClose={onClose} aria-label="ガラスが1枚はまった">
      <div className="fall" aria-hidden="true">{Array.from({ length: 22 }, (_, i) => <i key={i} style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 7) * 0.13}s`, background: ['#f3cb2e', '#e2527a', '#8cc152', '#4a9fc4'][i % 4] }} />)}</div>
      <Glass got={got} fresh={ep.episode_id} />
      <h2>Ep.{ep.episode_id} の謎が解けた！</h2>
      <div className="cheer"><Crow mood="happy" whole /><p>{got.length === total ? '15枚、全部そろった！　これは、君が自分の手で完成させた窓だ。' : `みごとだ。ガラスが1枚はまった。これで ${got.length}／${total} 枚だ。`}</p></div>
      {next && <p className="nexts"><b>次にこまること</b>{next}</p>}
      <button className="btn" onClick={() => ref.current.close()}>とじて、まとめを見る</button>
    </dialog>
  )
}
