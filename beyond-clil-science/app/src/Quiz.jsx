import { useEffect, useRef, useState } from 'react'
import { Crow, Say } from './Crow.jsx'
import { Glass } from './Glass.jsx'
import { Picture, hasPicture, MOVES } from './Pictures.jsx'
import { chime } from './sound.js'
import { pointFor } from './progress.js'
import { Medal } from './Drill.jsx'

export const toNumber = (v) => parseFloat((v || '').normalize('NFKC')) // 全角の数字も読む
const plain = (v) => v.normalize('NFKC').replace(/[\s、。・]/g, '').toLowerCase()
const isRight = (c, v) => c.accept ? c.accept.some((a) => plain(a) === plain(v))
  : c.answers ? v.length === c.answers.length && c.answers.every((a) => v.includes(a))
    : c.options ? v === c.answer : v.trim() !== '' && Math.abs(toNumber(v) - c.answer) < 0.05
const answerText = (c) => c.accept ? c.accept[0] : c.answers ? c.answers.join('」と「') : `${c.answer}${c.unit || ''}`

// 理解の確認。1問ずつ大きく出し、答えるとすぐに、正解かどうかと、その理由が出る
// c.options：1つ選ぶ／c.answers：全部選ぶ／c.accept：言葉で答える／c.unit：数で答える
export function Quiz({ checks, work, set, store, name, scored }) {
  const open = (i) => !!work.locks?.[i]
  const count = checks.filter((_, i) => open(i)).length
  const [at, setAt] = useState(() => Math.max(0, checks.findIndex((_, i) => !open(i))))
  const [last, setLast] = useState(null) // 直前にまちがえた答え
  const [typed, setTyped] = useState('')
  const [picks, setPicks] = useState([]) // 「全部選ぶ」で選んだもの
  const [fresh, setFresh] = useState(null) // いま正解した問題
  const c = checks[at], ok = open(at), miss = work.miss?.[at] || 0
  const pts = pointFor(miss)
  const go = (i) => { setAt(i); setLast(null); setTyped(''); setPicks([]) }
  const answer = (v) => {
    const right = isRight(c, v)
    chime(right, store.state.sound)
    setLast(right ? null : v)
    if (right) setFresh(at)
    set((w) => right
      ? { locks: { ...w.locks, [at]: true }, calc: { ...w.calc, [at]: v } }
      : { miss: { ...w.miss, [at]: (w.miss?.[at] || 0) + 1 } })
  }
  const wrongText = last !== null && ((!Array.isArray(last) && (c.routes?.[last.normalize('NFKC').trim()] || c.routes?.[last])) || c.hint)
  return (
    <section className={`quiz ${ok ? 'right' : last !== null ? 'wrong' : ''}`}>
      <header>
        <h2>{name} {count}／{checks.length}</h2>
        <div className="dots">{checks.map((_, i) => <button key={i} aria-label={`${i + 1}問目${open(i) ? '（正解）' : ''}`} aria-current={i === at ? 'step' : undefined} className={open(i) ? 'on' : ''} onClick={() => go(i)}>{open(i) ? '✓' : i + 1}</button>)}</div>
      </header>
      {c.level && <p className={`level ${c.level === '応用' ? 'up' : ''}`}>{c.level}</p>}
      <p className="q">{c.question}</p>
      {c.answers ? (
        <>
          <div className="choices many">{c.options.map((o) => {
            const on = ok ? c.answers.includes(o) : picks.includes(o)
            return <button key={o} className={ok && on ? 'yes' : ''} aria-pressed={on} disabled={ok} onClick={() => { setLast(null); setPicks(on ? picks.filter((x) => x !== o) : [...picks, o]) }}><span>{on ? '☑' : '☐'} {o}</span></button>
          })}</div>
          {!ok && <button className="btn" disabled={!picks.length} onClick={() => answer(picks)}>これで答える</button>}
        </>
      ) : c.options ? (
        <div className={`choices ${c.pictures ? 'pics' : ''}`}>
          {c.options.map((o, i) => {
            const state = ok && o === c.answer ? 'yes' : o === last ? 'no' : ''
            return <button key={o} className={state} disabled={ok} onClick={() => answer(o)}>{hasPicture(c.pictures?.[i]) && <Picture name={c.pictures[i]} />}<span>{o}</span>{state && <i aria-hidden="true">{state === 'yes' ? '○' : '✕'}</i>}</button>
          })}
        </div>
      ) : (
        <form className="row number" onSubmit={(e) => { e.preventDefault(); if (typed.trim()) answer(typed) }}>
          <input id="quiz-number" aria-label="答え" className={c.accept ? 'word' : ''} inputMode={c.accept ? 'text' : 'decimal'} maxLength={c.accept ? 20 : 8} disabled={ok} value={ok ? work.calc?.[at] || '' : typed} onChange={(e) => { setTyped(e.target.value); setLast(null) }} /><span>{c.unit}</span>
          {!ok && <button className="btn" disabled={!typed.trim()}>確かめる</button>}
        </form>
      )}
      <div role="status">
        {ok && scored && <div className={`score ${fresh === at ? 'now' : ''}`}><Medal p={pts} /><b>＋{pts}点</b>{fresh === at && pts > 0 && Array.from({ length: 4 + pts * 4 }, (_, i) => <i key={i} className="spark" style={{ '--a': `${i * 360 / (4 + pts * 4)}deg` }} />)}</div>}
        {ok && <Say key={`y${at}`} mood="happy" tone="good" title={scored ? ['時間をかけて正解！', '3回目で正解！', '2回目で正解！', '1回で正解！'][pts] : '正解！'}><p>{c.good || `${c.options ? 'そう言える証拠' : 'どんな式で求めたか'}を、友達に説明してみよう。`}</p></Say>}
        {!ok && last !== null && <Say key={`n${at}${last}${work.miss?.[at]}`} mood="think" tone="retry" title="おしい。もう一度考えよう"><p>{scored && miss > 2 ? `答えは「${answerText(c)}」。理由を考えてから、もう一度答えよう。` : wrongText}</p></Say>}
      </div>
      {ok && at < checks.length - 1 && <button className="btn" onClick={() => go(at + 1)}>次の問題へ</button>}
      {!scored && count === checks.length && at === checks.length - 1 && <p className="all">全問クリア。最後に、最初の{name === '錠' ? '謎' : '疑問'}に答えよう。</p>}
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
