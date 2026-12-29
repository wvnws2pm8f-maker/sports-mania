import { useState } from 'react'
import { Area, Reveal } from './parts.jsx'
import { Crow, Say } from './Crow.jsx'
import { NAMES, Plant } from './Plants.jsx'
import { Explain } from './Quiz.jsx'
import { chime } from './sound.js'

const STEPS = ['カードを受け取る', '言葉だけで伝える', 'スケッチで伝える', 'もっと細かく調べる', '発見をメモする']

// 2人組で、ちがう植物を伝え合う。はじめは言葉だけ、次はスケッチ。答え合わせは最後に1回だけ
export default function PairRelay({ ep, work, set, store }) {
  const cards = ep.pair_relay.cards
  const r = work.relay || {}
  const put = (patch) => set((w) => ({ relay: { ...w.relay, ...patch } }))
  const [step, setStep] = useState(r.how ? 4 : r.open ? 3 : r.guess1 ? 2 : 0)
  const [show, setShow] = useState(true)
  const mine = cards[r.role], theirs = cards[1 - r.role]
  const done = !!r.open
  const go = (n) => { setStep(n); window.scrollTo(0, 0) }
  const lineup = (key, label) => (
    <fieldset className="lineup"><legend>{label}</legend>
      <div>{theirs.lineup.map((id, i) => {
        const mark = done && (id === theirs.plant ? 'yes' : id === r[key] ? 'no' : '')
        return <button key={id} disabled={done} aria-pressed={r[key] === id} className={mark || ''} onClick={() => put({ [key]: id })}><Plant id={id} /><span>{done ? NAMES[id] : `${'アイウエ'[i]}`}</span>{mark && <i aria-hidden="true">{mark === 'yes' ? '○' : '✕'}</i>}</button>
      })}</div>
    </fieldset>
  )
  const card = mine && (
    <section className="mycard">
      <div className="row"><h3>わたしのカード（{'AB'[r.role]}）</h3><button className="btn ghost" onClick={() => setShow(!show)}>{show ? 'かくす' : '見る'}</button></div>
      {show ? <Plant id={mine.plant} /> : <p className="hidden">相手に見えないように、かくしている</p>}
    </section>
  )
  const w = r.guess1 === theirs?.plant, s = r.guess2 === theirs?.plant
  return (
    <>
      <nav className="parts five-parts" aria-label="活動の順番">{STEPS.map((t, i) => <button key={t} disabled={(i > 0 && !mine) || (i === 2 && !r.guess1) || (i > 2 && !done)} aria-current={i === step ? 'step' : undefined} onClick={() => setStep(i)}><b>{i + 1}</b>{t}</button>)}</nav>
      <h2>{STEPS[step]}</h2>
      <p className="prompt">{ep.step2_verification[step]}</p>

      {step === 0 && (
        <>
          <div className="roles">{cards.map((_, i) => <button key={i} className="btn ghost" aria-pressed={r.role === i} disabled={!!r.guess1} onClick={() => { put({ role: i }); setShow(true) }}>{'AB'[i]}さんになる</button>)}</div>
          {card}
          {mine && <button className="btn" onClick={() => setStep(1)}>準備できた。言葉で伝える</button>}
        </>
      )}

      {step === 1 && (
        <>
          {card}
          <Area id="words" label="伝えるために使った言葉" hint="植物の名前は言わない。手で形を作らない。" value={r.words} onChange={(words) => put({ words })} />
          {lineup('guess1', '相手の言葉を聞いた。相手の植物は、どれだと思う？')}
          {r.guess1 && (
            <>
              <Say mood="think" title="まだ答え合わせはしない"><p>自信はあるかな？　次は、スケッチで伝え合おう。</p></Say>
              {!done && <button className="btn" onClick={() => { setStep(2); setShow(true) }}>スケッチで伝える</button>}
            </>
          )}
        </>
      )}

      {step === 2 && (
        <>
          {card}
          {lineup('guess2', '相手のスケッチを見た。相手の植物は、どれだと思う？')}
          {!done && <button className="btn" disabled={!r.guess2} onClick={() => { put({ open: true }); chime(s, store.state.sound) }}>2人で答え合わせをする</button>}
          <div role="status">{done && (
            <>
              <div className="versus"><div className={w ? 'yes' : 'no'}><small>言葉だけ</small><b>{w ? '○ 伝わった' : '✕ ちがった'}</b></div><div className={s ? 'yes' : 'no'}><small>スケッチ</small><b>{s ? '○ 伝わった' : '✕ ちがった'}</b></div></div>
              <Say mood={s ? 'happy' : 'think'} tone={s ? 'good' : 'retry'} title={`相手の植物は ${NAMES[theirs.plant]}`}>
                <p>{s && !w ? 'スケッチにしたら伝わった。言葉で足りなかったのは、何だろう？' : s ? '言葉でもスケッチでも伝わった。どちらが、早く、自信をもって選べた？' : w ? '言葉では伝わったのに、スケッチではまよった。何がかいてあれば選べた？' : `どちらも、まだ伝わらなかった。大切な失敗だ。${theirs.key}に注目して、2つの絵を見くらべよう。`}</p>
              </Say>
              <button className="btn" onClick={() => go(3)}>もっと細かい所は？</button>
            </>
          )}</div>
        </>
      )}

      {step === 3 && (
        <>
          <Area id="how" label={ep.closeup.question} hint={ep.closeup.hint} value={work.how} onChange={(how) => set({ how })} />
          <Reveal label="ルーペの使い方をたしかめる" locked={!work.how?.trim()} lockedText="自分の考えを書くと開ける。" open={r.how} onOpen={() => put({ how: true })}>
            <Explain x={ep.explainer} />
            <ul className="know">{ep.closeup.rules.map((t) => <li key={t}>{t}</li>)}</ul>
            <button className="btn" onClick={() => go(4)}>ルーペを持って、本物を見る</button>
          </Reveal>
        </>
      )}

      {step === 4 && (
        <>
          <Area id="where" rows={2} label="見た植物と場所" hint="名前がわからなければ、特徴で名前をつけておく。" value={work.where} onChange={(where) => set({ where })} />
          <Area id="found" rows={5} label="ルーペで発見したこと" hint="目だけでは見えなかったものを書く。どこに、何が、いくつあった？　形や大きさは？" value={work.found} onChange={(found) => set({ found })} />
        </>
      )}
    </>
  )
}

// 考えるときに見返せるように、2回の結果を短く出す
export function RelayResult({ ep, work }) {
  const r = work.relay || {}
  if (!r.open) return null
  const t = ep.pair_relay.cards[1 - r.role].plant
  return <div className="versus">{[['言葉だけ', r.guess1], ['スケッチ', r.guess2]].map(([n, g]) => <div key={n} className={g === t ? 'yes' : 'no'}><small>{n}</small><b>{g === t ? '○ 伝わった' : '✕ ちがった'}</b></div>)}</div>
}

// 答えのまとめ。絵が得意なことと、言葉が得意なこと
export function Compare({ c }) {
  return (
    <section className="compare"><Crow mood="hello" /><div>
      <p><b>{c.summary}</b></p>
      <div>{c.sides.map((s) => <div key={s.title}><h3>{s.title}</h3><ul>{s.items.map((i) => <li key={i}>{i}</li>)}</ul></div>)}</div>
    </div></section>
  )
}
