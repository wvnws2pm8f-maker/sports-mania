import { useState } from 'react'
import { Sticker } from './Pictures.jsx'
import { Say } from './Crow.jsx'
import { pageOf, workOf } from './progress.js'

// 作ったページを、掲示用の紙にしたり、大きく映して発表したりする
export default function Guide({ unit, store }) {
  const [show, setShow] = useState(null)
  const sheets = unit.episodes.filter((e) => e.product).map((e) => {
    const w = workOf(store, unit, e)
    return { e, w, page: pageOf(e, w), image: w.image || store.state.posts.find((p) => p.id === w.postId)?.image }
  }).filter((s) => s.page.length)
  const sheet = ({ e, w, page, image }) => (
    <article className="sheet" key={e.episode_id}>
      <header><span><Sticker n={e.episode_id} /></span><h2>{e.product.poster_title}</h2></header>
      <div className={image ? 'with-pic' : ''}>
        {image && <img src={image} alt="自分でかいた図" />}
        <dl>{page.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </div>
      {w.fix?.trim() && <p className="fixed"><b>使ってもらって直したこと</b>{w.fix}</p>}
      {w.en?.trim() && <p lang="en" className="line">{w.en}</p>}
      <footer>つくった人：{store.state.name.trim() || '＿＿＿＿＿＿'}</footer>
    </article>
  )
  const i = show === null ? null : Math.min(show, sheets.length - 1)
  if (i !== null && sheets[i]) return (
    <main className="present">
      {sheet(sheets[i])}
      <nav><button className="btn ghost" disabled={!i} onClick={() => setShow(i - 1)}>前のページ</button><span>{i + 1}／{sheets.length}</span><button className="btn ghost" disabled={i === sheets.length - 1} onClick={() => setShow(i + 1)}>次のページ</button><button className="btn" onClick={() => setShow(null)}>発表を終わる</button></nav>
    </main>
  )
  return (
    <>
      <header className="bar no-print"><div className="wrap"><a href={`#${unit.id}`}>{unit.tab}の一覧へ</a><h1>わたしたちの植物ガイド</h1><p>掲示する、発表する、届ける</p></div></header>
      <main className="wrap stage guide">
        {!sheets.length ? <Say mood="hello" title="まだページがない"><p>Ep.1 で「自分の植物」のページを作ると、ここに集まる。</p></Say> : (
          <div className="no-print">
            <div className="row"><button className="btn" onClick={() => setShow(0)}>大きく映して発表する</button><button className="btn ghost" onClick={() => window.print()}>掲示用に印刷する</button></div>
            <p><small>印刷の画面が出ないときは、ブラウザのメニューから印刷する。1ページがA4の紙1枚になる。</small></p>
            <h2>発表は、この3つを話そう</h2>
            <ol className="talks"><li>はじめに、何にこまった？</li><li>どんな証拠を見つけた？</li><li>使ってもらって、どこを直した？</li></ol>
          </div>
        )}
        {sheets.map(sheet)}
      </main>
    </>
  )
}
