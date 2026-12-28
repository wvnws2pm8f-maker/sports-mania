import { useState } from 'react'
import { units } from './data.js'
import { STAGES } from './Episode.jsx'
import Art from './Art.jsx'
import { Garden, Sticker } from './Pictures.jsx'
import { gotStickers, marksOf, understanding, workOf } from './progress.js'

export default function Home({ unit, store }) {
  const [asking, setAsking] = useState(false)
  const got = gotStickers(unit, store)
  const garden = unit.id === 'plant'
  const sums = unit.episodes.map((e) => understanding(e, workOf(store, unit, e))).reduce((a, b) => ({ total: a.total + b.total, first: a.first + b.first, fixed: a.fixed + b.fixed }), { total: 0, first: 0, fixed: 0 })
  const blocks = [...new Set(unit.episodes.map((e) => e.block))]
  const doneCount = (ep) => Object.values(store.state.work[`${unit.id}/${ep.episode_id}`]?.done || {}).filter(Boolean).length
  const next = unit.episodes.find((e) => doneCount(e) < STAGES.length) || unit.episodes[0]
  const nextWork = store.state.work[`${unit.id}/${next.episode_id}`]?.done || {}
  const nextStage = (STAGES.find((s) => !nextWork[s.id]) || STAGES[0]).id

  return (
    <>
      <header className="cover">
        <div className="wrap">
          <nav className="unit-tabs" aria-label="単元の切り替え">
            <b>Beyond CLIL Science</b>
            {units.map((u) => u.episodes.length
              ? <a key={u.id} href={`#${u.id}`} aria-current={u.id === unit.id ? 'page' : undefined}>{u.tab}</a>
              : <span key={u.id}>{u.tab}（準備中）</span>)}
          </nav>
          <div className="cover-grid">
            <div>
              <h1>{unit.title}</h1>
              <p className="lead">{unit.lead}</p>
              <p>{unit.scope}</p>
              <a className="btn light" href={`#${unit.id}-${next.episode_id}-${nextStage}`}>
                Ep.{next.episode_id}「{next.title}」{doneCount(next) ? 'の続きへ' : 'を始める'}
              </a>
            </div>
            {garden ? <Garden got={got} /> : <Art kind={unit.art} />}
          </div>
        </div>
      </header>

      <main className="wrap">
        {garden && (
          <section className="status">
            <div><b>{got.length}<small>／{unit.episodes.length}枚</small></b><p>集めたシール。全部そろうと、学校の庭が完成する。</p></div>
            <div><b>{sums.first + sums.fixed}<small>／{sums.total}問</small></b><p>解けた確認問題。1回で正解 {sums.first}問、考え直して正解 {sums.fixed}問。</p></div>
            <a className="btn ghost" href={`#${unit.id}-guide`}>わたしたちの植物ガイドを見る</a>
          </section>
        )}
        {blocks.map((b) => (
          <section key={b} className="block">
            <h2>第{b}ブロック{unit.blocks[b] ? `：${unit.blocks[b]}` : ''}</h2>
            <ol className="episodes">
              {unit.episodes.filter((e) => e.block === b).map((e) => (
                <li key={e.episode_id}>
                  <a href={`#${unit.id}-${e.episode_id}-${STAGES[0].id}`}>
                    {garden ? <span className={`seal ${got.includes(e.episode_id) ? '' : 'yet'}`}><Sticker n={e.episode_id} /></span> : <span className="num">{e.episode_id}</span>}
                    <span>
                      <strong>{garden && `Ep.${e.episode_id}　`}{e.title}</strong>
                      <small>{e.unit}</small>
                      <span className="marks4">{marksOf(e, workOf(store, unit, e)).map(([t, on]) => <i key={t} className={on ? 'on' : ''}>{on ? '✓ ' : ''}{t}</i>)}</span>
                      {e.culture_bonus_riddle.is_english_challenge && <span className="tag">英語チャレンジ</span>}
                    </span>
                  </a>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </main>

      <footer className="wrap foot">
        <p>記録と投稿は、この端末のブラウザの中だけに保存されます。</p>
        {asking ? (
          <p role="alert">
            この端末の記録と投稿をすべて消します。元に戻せません。{' '}
            <button className="btn" onClick={() => { store.reset(); setAsking(false) }}>すべて消す</button>{' '}
            <button className="btn ghost" onClick={() => setAsking(false)}>やめる</button>
          </p>
        ) : <button className="btn ghost" onClick={() => setAsking(true)}>この端末の記録を消す</button>}
      </footer>
    </>
  )
}
