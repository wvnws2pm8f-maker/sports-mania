import { useState } from 'react'
import { lenses, lensById } from './data.js'
import { exportPosts, importPosts, mergePosts, newId } from './store.js'

export default function Gallery({ unit, ep, store }) {
  const { posts } = store.state
  const [lens, setLens] = useState(0)
  const [compare, setCompare] = useState([])
  const here = posts.filter((p) => p.unit === unit.id && p.ep === ep.episode_id).sort((a, b) => b.at - a.at)
  const shown = here.filter((p) => !lens || p.lens === lens)
  const pair = compare.map((id) => here.find((p) => p.id === id)).filter(Boolean)
  const toggle = (id) => setCompare((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c.slice(-1), id]))
  const remove = (id) => store.setState((s) => ({ ...s, posts: s.posts.filter((p) => p.id !== id) }))
  const comment = (id, text) => store.setState((s) => ({
    ...s,
    posts: s.posts.map((p) => (p.id === id ? { ...p, comments: [...p.comments, { id: newId(), name: s.name.trim(), text }] } : p))
  }))

  return (
    <>
      <h2>クラスの開放ページ</h2>
      <p className="prompt">{ep.communication_gallery.prompt}</p>

      {here.length === 0 ? (
        <div className="empty">
          <p>まだ投稿がない。最初の1つを投稿しよう。</p>
          <a className="btn" href={`#${unit.id}-${ep.episode_id}-output`}>アウトプットを書く</a>
        </div>
      ) : (
        <>
          <div className="filter" role="group" aria-label="メガネでしぼりこむ">
            <button aria-pressed={!lens} onClick={() => setLens(0)}>すべて {here.length}</button>
            {lenses.filter((l) => here.some((p) => p.lens === l.id)).map((l) => (
              <button key={l.id} aria-pressed={lens === l.id} onClick={() => setLens(l.id)}>
                {l.icon} {l.name_ja} {here.filter((p) => p.lens === l.id).length}
              </button>
            ))}
          </div>
          {pair.length === 2 && (
            <section className="pair" aria-label="2つの投稿の比較">
              <h3>並べて比べる</h3>
              <div>{pair.map((p) => <PostBody key={p.id} post={p} />)}</div>
              <p>使った証拠は同じ？　結論は同じ？　切り口はどうちがう？</p>
            </section>
          )}
          <ul className="posts">
            {shown.map((p) => (
              <li key={p.id}>
                <PostBody post={p} />
                <ul className="comments">{p.comments.map((c) => <li key={c.id}><b>{c.name || 'ななしの調査員'}</b> {c.text}</li>)}</ul>
                <CommentForm id={p.id} onSend={(t) => comment(p.id, t)} />
                <p className="row">
                  <button className="btn ghost" aria-pressed={compare.includes(p.id)} onClick={() => toggle(p.id)}>{compare.includes(p.id) ? '比較から外す' : '比べる'}</button>
                  <Delete onDelete={() => remove(p.id)} />
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
      <Transfer posts={here} store={store} />
    </>
  )
}

function PostBody({ post }) {
  const l = lensById(post.lens)
  return (
    <article>
      <p className="by"><b>{post.name || 'ななしの調査員'}</b>{l && <span>{l.icon} {l.name_ja}</span>}</p>
      {post.en && <p lang="en" className="big">{post.en}</p>}
      {post.note && <p className="pre">{post.note}</p>}
      {post.image && <img className="pic" src={post.image} alt="投稿された図" />}
    </article>
  )
}

function CommentForm({ id, onSend }) {
  const [text, setText] = useState('')
  return (
    <form className="row" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { onSend(text.trim()); setText('') } }}>
      <input id={`c-${id}`} aria-label="質問・コメント" placeholder="根拠について質問・コメントする" maxLength={300} value={text} onChange={(e) => setText(e.target.value)} />
      <button className="btn ghost" disabled={!text.trim()}>送る</button>
    </form>
  )
}

function Delete({ onDelete }) {
  const [ask, setAsk] = useState(false)
  return ask
    ? <><button className="btn" onClick={onDelete}>本当に消す</button><button className="btn ghost" onClick={() => setAsk(false)}>やめる</button></>
    : <button className="btn ghost" onClick={() => setAsk(true)}>消す</button>
}

// サーバーが無くても別の端末と投稿を交換できるように、文字のコードで受け渡しする
function Transfer({ posts, store }) {
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState('')
  const out = exportPosts(posts)
  const copy = async () => {
    try { await navigator.clipboard.writeText(out); setMsg('コピーした。共有ドキュメントなどに貼り付けて渡そう。') }
    catch { setCode(out); setMsg('自動でコピーできなかった。下の欄の文字をすべて選んでコピーしよう。') }
  }
  const load = () => {
    try {
      const incoming = importPosts(code.trim())
      store.setState((s) => ({ ...s, posts: mergePosts(s.posts, incoming) }))
      setMsg(`${incoming.length}件の投稿を取りこんだ。`)
      setCode('')
    } catch { setMsg('コードを読み取れなかった。はじめから終わりまで全部コピーされているか確かめよう。') }
  }
  return (
    <details className="transfer">
      <summary>ほかの端末と投稿をやりとりする</summary>
      <p>投稿はこの端末の中にだけ保存される。別の端末に見せるには、コードをコピーして渡し、相手の端末で取りこむ。</p>
      <button className="btn ghost" disabled={!posts.length} onClick={copy}>この回の投稿コードをコピー</button>
      <div className="field">
        <label htmlFor="code">受け取ったコード</label>
        <textarea id="code" rows={3} value={code} onChange={(e) => setCode(e.target.value)} />
      </div>
      <button className="btn" disabled={!code.trim()} onClick={load}>取りこむ</button>
      <p role="status">{msg}</p>
    </details>
  )
}
