import { useState } from 'react'
import { lenses, lensById, bridgeFrames, figureUrl } from './data.js'
import { newId } from './store.js'
import { Area, FrameBuilder, ImagePicker, Reveal } from './parts.jsx'
import { Crow, Say } from './Crow.jsx'
import { Scene } from './Pictures.jsx'
import { Celebrate, Explain, Quiz, toNumber } from './Quiz.jsx'
import PairRelay, { Compare, RelayResult } from './PairRelay.jsx'
import LensWriter from './LensWriter.jsx'
import { gotPieces } from './progress.js'
import Gallery from './Gallery.jsx'
import Culture from './Culture.jsx'

export const STAGES = [
  { id: 'riddle', label: 'Riddle', ja: '導入のナゾ' },
  { id: 'field', label: 'Field', ja: '現場検証' },
  { id: 'logic', label: 'Logic', ja: '思考パズル' },
  { id: 'output', label: 'Output', ja: '英語と演習' },
  { id: 'gallery', label: 'Gallery', ja: '開放ページ' },
  { id: 'culture', label: 'Culture', ja: '＋アルファの謎' }
]

export default function Episode({ unit, ep, stage, store }) {
  const key = `${unit.id}/${ep.episode_id}`
  const work = store.state.work[key] || {}
  const set = (patch) => store.patchWork(key, patch)
  const link = (s) => `#${unit.id}-${ep.episode_id}-${s}`
  const i = STAGES.findIndex((s) => s.id === stage)
  const next = STAGES[i + 1]
  const nextEp = unit.episodes[unit.episodes.indexOf(ep) + 1]
  const finish = () => {
    set((w) => ({ done: { ...w.done, [stage]: true } }))
    location.hash = next ? link(next.id) : nextEp ? `#${unit.id}-${nextEp.episode_id}-${STAGES[0].id}` : `#${unit.id}`
  }
  const props = { unit, ep, work, set, store }

  return (
    <>
      <header className="bar">
        <div className="wrap">
          <div className="tools"><a href={`#${unit.id}`}>{unit.tab}の一覧へ</a>
            <button aria-pressed={!!store.state.sound} onClick={() => store.setState((st) => ({ ...st, sound: !st.sound }))}>正解の音：{store.state.sound ? '出す' : '出さない'}</button></div>
          <h1>Ep.{ep.episode_id}　{ep.title}</h1>
          <p>{ep.unit}{ep.grade && `　｜　${ep.grade}`}</p>
          <nav className="steps" aria-label="ステップ">
            {STAGES.map((s) => (
              <a key={s.id} href={link(s.id)} aria-current={s.id === stage ? 'step' : undefined} className={work.done?.[s.id] ? 'done' : ''}>
                <b>{s.label}</b><small>{s.ja}{work.done?.[s.id] ? '・済' : ''}</small>
              </a>
            ))}
          </nav>
        </div>
      </header>
      <main className="wrap stage">
        {stage === 'riddle' && <Riddle {...props} />}
        {stage === 'field' && (ep.pair_relay ? <PairRelay {...props} /> : <Field {...props} />)}
        {stage === 'logic' && <Logic {...props} />}
        {stage === 'output' && <Output {...props} />}
        {stage === 'gallery' && <Gallery {...props} />}
        {stage === 'culture' && <Culture {...props} />}
        <p className="next">
          <button className="btn" onClick={finish}>
            {next ? `できた。${next.ja}へ` : nextEp ? `できた。Ep.${nextEp.episode_id}へ` : 'できた。一覧へもどる'}
          </button>
        </p>
      </main>
    </>
  )
}

function Riddle({ unit, ep, work, set, store }) {
  const { en, ja, prediction, big_question: big } = ep.step1_riddle
  const past = unit.episodes.filter((e) => e.episode_id < ep.episode_id).map((e) => [e.episode_id, store.state.work[`${unit.id}/${e.episode_id}`]?.big]).filter(([, t]) => t?.trim())
  return (
    <>
      {ep.story?.mission && <p className="mission"><b>みんなの仕事</b>{ep.story.mission}</p>}
      <Scene n={ep.story?.mission && ep.episode_id} alt={`${ep.title}の場面の絵`} />
      <blockquote className="riddle">
        {en ? <><p lang="en">{en}</p><p>{ja}</p></> : <p className="ask">{ja}</p>}
      </blockquote>
      {ep.story?.journal && (
        <section className="journal">
          <Crow mood="hello" />
          <div><h2>クロウ教授の日誌</h2><p>{ep.story.journal}</p></div>
        </section>
      )}
      {prediction && (
        <fieldset className="predict">
          <legend>{prediction.question}</legend>
          {prediction.options.map((o) => (
            <label key={o}><input type="radio" name="predict" checked={work.predict === o} onChange={() => set({ predict: o })} /> {o}</label>
          ))}
        </fieldset>
      )}
      <Area id="guess" label={prediction ? 'そう予想した理由' : '今の直感で答えてみよう'} hint="まちがっていてもかまわない。あとで証拠と比べるために残しておく。"
        value={work.guess} onChange={(guess) => set({ guess })} />
      {ep.story?.mission && <Area id="wonder" label="自分の疑問" hint="ほかに「あれ？」と思ったこと、外や家で見て気になっていたことがあれば書こう。"
        value={work.wonder} onChange={(wonder) => set({ wonder })} />}
      {big && (
        <section>
          <h2>この単元の大きな謎</h2>
          {past.map(([n, t]) => <p key={n}>Ep.{n} の自分の答え：{t}</p>)}
          <Area id="big" rows={4} label={big.question} hint={big.hint} value={work.big} onChange={(v) => set({ big: v })} />
        </section>
      )}
    </>
  )
}

function Field({ unit, ep, work, set }) {
  const checks = work.checks || {}
  const table = ep.step2_table
  const figure = table?.figure && figureUrl(unit.id, table.figure)
  const plan = ep.step2_plan
  const open = !plan || work.planOpen
  return (
    <>
      {plan && (
        <>
          <h2>計画する</h2>
          <Area id="plan" rows={4} label={plan.question} hint={plan.hint} value={work.plan} onChange={(v) => set({ plan: v })} />
        </>
      )}
      {!open ? (
        <Reveal label="教授の失敗メモと、安全な進め方を見る" locked={!work.plan?.trim()} lockedText="先に自分たちの計画を書こう。" onOpen={() => set({ planOpen: true })} />
      ) : <>
      {ep.story?.failure_note && (
        <section className="journal">
          <Crow mood="sad" />
          <div><h2>クロウ教授の失敗メモ</h2><p>{ep.story.failure_note}</p></div>
        </section>
      )}
      <h2>{plan ? 'やってみる' : '証拠を集めよう'}</h2>
      {figure && <img className="figure" src={figure} alt={table.figure_alt} />}
      {ep.explainer?.in_field && <Explain x={ep.explainer} />}
      <ul className="checks">
        {ep.step2_verification.map((t, i) => (
          <li key={i}><label>
            <input type="checkbox" checked={!!checks[i]} onChange={(e) => set({ checks: { ...checks, [i]: e.target.checked } })} />
            <span>{t}</span>
          </label></li>
        ))}
      </ul>
      {table && <DataTable table={table} work={work} set={set} />}
      <Area id="evidence" rows={6} label="見つけた証拠・データ" hint="見たこと、はかったことだけを書く。「たぶん」や「きっと」は次のステップで。"
        value={work.evidence} onChange={(evidence) => set({ evidence })} />
      {plan && <Area id="trouble" rows={4} label="うまくいかなかったことと、変えたこと" hint="失敗は、次に作り直すための大切な証拠になる。"
        value={work.trouble} onChange={(trouble) => set({ trouble })} />}
      </>}
    </>
  )
}

// 測定値の記録。自分の班の値は棒グラフでも見せる
function DataTable({ table, work, set }) {
  const data = work.data || {}
  const own = table.rows.map((_, i) => toNumber(data[`own${i}`]))
  const max = Math.max(...own.filter((n) => n > 0), 0)
  const [col0, col1, col2] = table.columns || ['条件', '自分の班', 'クラスの平均']
  const put = (k, v) => set((w) => ({ data: { ...w.data, [k]: v } }))
  const cell = (k, label) => (
    <input inputMode="decimal" maxLength={8} aria-label={label} value={data[k] || ''} onChange={(e) => put(k, e.target.value)} />
  )
  return (
    <table className="data">
      <caption>{table.caption}（{table.unit}）</caption>
      <thead><tr><th scope="col">{col0}</th><th scope="col">{col1}</th><th scope="col">{col2}</th></tr></thead>
      <tbody>
        {table.rows.map((r, i) => (
          <tr key={r}>
            <th scope="row">{r}{table.bars !== false && own[i] > 0 && <i className="barline" style={{ width: `${(own[i] / max) * 100}%` }} />}</th>
            <td>{cell(`own${i}`, `${r} ${col1}`)}</td>
            <td>{cell(`avg${i}`, `${r} ${col2}`)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Logic({ unit, ep, work, set, store }) {
  const [party, setParty] = useState(false)
  const p = ep.step3_puzzle
  const table = ep.step2_table
  const guess = [work.predict, work.guess].filter(Boolean).join('\n')
  const data = ep.step2_table?.rows.map((r, i) => work.data?.[`own${i}`] && `${r}：${work.data[`own${i}`]}${ep.step2_table.unit}`).filter(Boolean) || []
  const opened = p.checks ? p.checks.filter((_, i) => work.locks?.[i]).length : 0
  const locked = !!p.closing && opened < (p.checks?.length || 0)
  const story = !!ep.story?.mission
  const evidence = [...data, work.evidence, work.trouble].filter(Boolean).join('\n')
  const recall = (guess || evidence) && (
        <div className="recall">
          {guess && <div><h3>最初の予想</h3><p>{guess}</p></div>}
          {evidence && <div><h3>集めた証拠</h3><p>{evidence}</p></div>}
        </div>
      )
  return (
    <>
      <h2>{p.title}</h2>
      {!story && <p className="prompt">{p.prompt}</p>}
      {table?.figure && <img className="figure" src={figureUrl(unit.id, table.figure)} alt={table.figure_alt} />}
      {!story && recall}
      {p.pair_cards && <PairCards cards={p.pair_cards} work={work} set={set} />}
      {p.before && (
        <>
          <RelayResult ep={ep} work={work} />
          <Area id="before" label={p.before.question} hint={p.before.hint} value={work.before} onChange={(before) => set({ before })} />
          <section className="journal"><Crow mood="sad" /><div><h2>クロウ教授の失敗メモ</h2><p>{ep.story.failure_note}</p></div></section>
        </>
      )}
      {p.checks && <Quiz checks={p.checks} work={work} set={set} store={store} name={story ? '理解の確認' : p.closing ? '錠' : '計算の確認'} />}
      {story && (recall || p.pair_talk) && (
        <details className="more"><summary>自分の記録を見ながら、ペアで話す</summary>
          <p className="prompt">{p.prompt}</p>{recall}
          <ul className="talk">{p.pair_talk?.map((t) => <li key={t}>{t}</li>)}</ul>
        </details>
      )}
      {!story && p.pair_talk && (
        <section className="talk">
          <h2>ペアで話そう（日本語でよい）</h2>
          <ul>{p.pair_talk.map((t) => <li key={t}>{t}</li>)}</ul>
        </section>
      )}
      {p.closing && (
        <section className="closing">
          <h2>{story ? '最初の疑問にもどる' : '最初の謎にもどる'}</h2>
          <blockquote className="riddle small">{ep.step1_riddle.en ? <p lang="en">{ep.step1_riddle.en}</p> : <p>{ep.step1_riddle.ja}</p>}</blockquote>
          {work.predict && <p>最初の予想：{work.predict}</p>}
        </section>
      )}
      {p.closing?.options && (
        <fieldset className="vote"><legend>{p.closing.question}</legend>
          {p.closing.options.map((o) => <button key={o} aria-pressed={work.vote === o} onClick={() => set({ vote: o })}>{o}</button>)}
        </fieldset>
      )}
      <Area id="reason" rows={p.closing?.options ? 3 : 6} label={p.closing?.options ? 'そう考えた理由' : p.closing?.question || '推理メモ'} hint={p.closing?.hint || '日本語でも英語でも、得意な言葉で書いてよい。図や表は紙に描いて、あとで写真を投稿できる。'}
        value={work.reason} onChange={(reason) => set({ reason })} />
      <Reveal label={story ? '答えをとどけて、ガラスを1枚はめる' : p.closing ? '教授の封印を開ける' : '必須知識と照らし合わせる'} locked={locked || !work.reason?.trim() || (!!p.closing?.options && !work.vote)} lockedText={locked ? (story ? '確認を全部終えると開ける。' : '錠を全部開けると、封印が開く。') : story ? '最初の疑問に答えると開ける。' : p.closing ? '最初の謎に答えると開ける。' : '先に推理メモを書くと開ける。'}
        open={work.knowOpen} onOpen={() => { set({ knowOpen: true }); setParty(true) }}>
        {p.closing?.summary && <Compare c={p.closing} />}
        {ep.explainer && !ep.explainer.in_field && !ep.explainer.in_product && <Explain x={ep.explainer} />}
        {ep.story?.mislead && <><h3>この回のわな</h3><p>{ep.story.mislead}</p></>}
        <h3>必須知識</h3>
        <ul className="know">{p.key_knowledge.map((k) => <li key={k}>{k}</li>)}</ul>
        <p>推理に使えていなかったものがあれば、メモに書き足そう。</p>
        {ep.story?.unlock && <p className="unlock">{ep.story.unlock}</p>}
        {ep.story?.next_mystery && <><h3>{story ? '次にこまること' : '新しい謎'}</h3><p>{ep.story.next_mystery}</p></>}
      </Reveal>
      {party && <Celebrate ep={ep} total={unit.episodes.length} got={gotPieces(unit, store)} next={ep.story?.next_mystery} onClose={() => setParty(false)} />}
      {ep.scientist && <Scientist s={ep.scientist} work={work} set={set} />}
    </>
  )
}

// ペアで別々の情報を持つカード。相手のカードは開かず、言葉で伝え合う
function PairCards({ cards, work, set }) {
  const mine = work.card
  const shown = mine === 'all' ? cards : cards.filter((_, i) => i === mine)
  return (
    <section className="memo-cards">
      <h2>自分のカードを選ぼう</h2>
      <div className="row">
        {[...cards.map((_, i) => [i, `カード${i + 1}`]), ['all', 'ひとりで解く']].map(([k, label]) => (
          <button key={k} className="btn ghost" aria-pressed={mine === k} onClick={() => set({ card: k })}>{label}</button>
        ))}
      </div>
      {shown.map((c) => <div className="card-text" key={c.en}><p lang="en">{c.en}</p><p>{c.ja_hint}</p></div>)}
    </section>
  )
}

// 科学者の追体験。自分ならどうするかを書いてから、実際の方法を見る
function Scientist({ s, work, set }) {
  return (
    <section className="scientist">
      <h2>科学者なら、君はどうする？</h2>
      <p className="prompt">{s.situation}</p>
      <Area id="asSci" rows={4} label={s.question} value={work.asSci} onChange={(asSci) => set({ asSci })} />
      <Reveal label="その人がしたことを見る" locked={!work.asSci?.trim()} lockedText="自分の方法を書くと開ける。" open={work.sciOpen} onOpen={() => set({ sciOpen: true })}>
        <p>{s.what_they_did}</p>
        <p>自分の方法と、似ている所、ちがう所はどこ？</p>
      </Reveal>
    </section>
  )
}

// 学んだことを使って作るもの。作る → 使ってもらう → 直す
function Product({ unit, ep, work, set, store }) {
  const p = ep.product
  const mine = work.page || {}
  const past = unit.episodes.filter((e) => e.product && e.episode_id < ep.episode_id)
    .map((e) => [e, store.state.work[`${unit.id}/${e.episode_id}`]?.page]).filter(([, v]) => v && Object.values(v).some((t) => t.trim()))
  return (
    <section className="product">
      <h2>{p.title}</h2>
      {p.how && <ol className="how">{p.how.map((t) => <li key={t}>{t}</li>)}</ol>}
      {ep.explainer?.in_product && <details className="more"><summary>ルーペの使い方を、うごく図解で見る</summary><Explain x={ep.explainer} /></details>}
      {past.length > 0 && (
        <details>
          <summary>これまでに作ったページを見る</summary>
          {past.map(([e, v]) => <dl key={e.episode_id}>{e.product.fields.map((f, i) => v[i] && <div key={f.label}><dt>{f.label}</dt><dd>{v[i]}</dd></div>)}</dl>)}
        </details>
      )}
      {p.fields.map((f, i) => (
        <Area key={f.label} id={`page${i}`} label={f.label} hint={f.hint} value={mine[i]} onChange={(v) => set((w) => ({ page: { ...w.page, [i]: v } }))} />
      ))}
      <ImagePicker value={work.image} onChange={(image) => set({ image })} />
    </section>
  )
}

function Output({ unit, ep, work, set, store }) {
  const s4 = ep.step4_clil
  const rec = s4.recommended_lens_ids
  const lens = lensById(work.lens)
  const ordered = [...rec.map(lensById).filter(Boolean), ...lenses.filter((l) => !rec.includes(l.id))]
  const frames = [
    { title: 'このエピソードのおすすめ', list: s4.recommended_frames.map((template) => ({ template })) },
    ...(lens ? [{ title: `${lens.icon} ${lens.name}`, list: lens.frames, bareLetters: true }] : []),
    { title: '社会とつなげる', list: bridgeFrames.map((template) => ({ template })) }
  ]
  const page = ep.product ? ep.product.fields.map((f, i) => work.page?.[i]?.trim() && `${f.label}：${work.page[i].trim()}`).filter(Boolean).join('\n') : ''
  const useSentence = (s) => set((w) => ({ en: [w.en?.trim(), s].filter(Boolean).join(' ') }))
  const post = () => {
    const id = newId()
    store.setState((st) => ({
      ...st,
      posts: [...st.posts, {
        id, unit: unit.id, ep: ep.episode_id, lens: work.lens,
        name: st.name.trim(), en: (work.en || '').trim(), note: [page, (work.note || '').trim()].filter(Boolean).join('\n').slice(0, 1200), image: work.image || '', at: Date.now(), comments: []
      }]
    }))
    // 図は投稿側に移し、同じ画像を2重に保存しない
    set((w) => ({ posted: true, postId: work.image ? id : w.postId || id, image: '', done: { ...w.done, output: true } }))
    if (!ep.product) location.hash = `#${unit.id}-${ep.episode_id}-gallery`
  }
  const ready = page || (lens && work.en?.trim())

  const english = (
    <>
      <h2>科学のメガネを選ぼう</h2>
      <div className="lenses" role="radiogroup" aria-label="7つの科学のメガネ">
        {ordered.map((l) => (
          <label key={l.id} className={work.lens === l.id ? 'on' : ''}>
            <input type="radio" name="lens" checked={work.lens === l.id} onChange={() => set({ lens: l.id })} />
            <span className="ico" aria-hidden="true">{l.icon}</span>
            <span><b>{l.name}</b><small>{l.thinking_type}{rec.includes(l.id) ? '・おすすめ' : ''}</small></span>
          </label>
        ))}
      </div>
      {lens && <p className="lens-q">{lens.prompt_ja}</p>}

      <h2>英語フレームで結論をまとめよう</h2>
      {s4.task && <p className="prompt">{s4.task}</p>}
      {s4.word_bank && (
        <details className="words" open>
          <summary>単語カード</summary>
          <ul>{s4.word_bank.map((w) => <li key={w.en}><b lang="en">{w.en}</b><span>{w.ja}</span></li>)}</ul>
        </details>
      )}
      <FrameBuilder key={lens?.id || 0} groups={frames} onUse={useSentence} />
      <Area id="en" lang="en" label="結論（英語）" hint="フレームから入れた文は、自由に書き直してよい。"
        value={work.en} onChange={(en) => set({ en })} />
      <Area id="note" label="補足（日本語・ほかの言葉）" value={work.note} onChange={(note) => set({ note })} />
      <ImagePicker value={work.image} onChange={(image) => set({ image })} />
      <Reveal label="模範アウトプットと比べる" locked={!work.en?.trim()} lockedText="自分の英文を書くと開ける。"
        open={work.exOpen} onOpen={() => set({ exOpen: true })}>
        <p lang="en" className="big">{s4.example_output}</p>
      </Reveal>
    </>
  )

  const postRow = (
      <div className="post-row">
        <label htmlFor="name">ニックネーム</label>
        <input id="name" maxLength={20} value={store.state.name} placeholder="本名は書かない"
          onChange={(e) => store.setState((st) => ({ ...st, name: e.target.value }))} />
        <button className="btn" disabled={!ready} onClick={post}>{work.posted ? 'もう1つ投稿する' : '開放ページに投稿する'}</button>
        {!ready && <small>{ep.product ? 'ページを書くと投稿できる。' : 'メガネを選び、英文を書くと投稿できる。'}</small>}
      </div>
  )
  const drill = (
    <>
      <h2>3段階演習</h2>
      {['lv1', 'lv2', 'lv3'].map((lv, i) => (
        <Exercise key={lv} lv={lv} name={['基礎', '公立高校入試レベル', '難関私立・思考力記述'][i]} ex={ep.exercises[lv]} work={work} set={set} />
      ))}
    </>
  )
  if (!ep.product) return <>{english}{postRow}{drill}</>

  const part = work.part || 0
  const parts = ['ページを作る', '使って直す', '英語で伝える', '練習問題']
  const go = (n) => { set({ part: n }); window.scrollTo(0, 0) }
  return (
    <>
      <nav className="parts" aria-label="この画面でやること">{parts.map((t, i) => <button key={t} aria-current={i === part ? 'step' : undefined} onClick={() => go(i)}><b>{i + 1}</b>{t}</button>)}</nav>
      {part === 0 && <Product unit={unit} ep={ep} work={work} set={set} store={store} />}
      {part === 1 && (
        <>
          <h2>使ってもらって、直す</h2>
          <Say mood="hello"><p>{ep.product.test}</p></Say>
          <Area id="fix" rows={5} label="まよった所と、直したこと" value={work.fix} onChange={(fix) => set({ fix })} />
          <p><a className="btn ghost" href={`#${unit.id}-guide`}>掲示用のページを見る</a></p>
        </>
      )}
      {part === 2 && <><LensWriter list={s4.lens_choices} work={work} set={set} />{postRow}{work.posted && <Say mood="happy" tone="good" title="投稿した！"><p><a href={`#${unit.id}-${ep.episode_id}-gallery`}>開放ページ</a>で、友達のページと見くらべよう。</p></Say>}</>}
      {part === 3 && drill}
      {part < 3 && <p><button className="btn ghost" onClick={() => go(part + 1)}>次の「{parts[part + 1]}」へ</button></p>}
    </>
  )
}

function Exercise({ lv, name, ex, work, set }) {
  const a = work.ex?.[lv] || {}
  const put = (patch) => set((w) => ({ ex: { ...w.ex, [lv]: { ...w.ex?.[lv], ...patch } } }))
  return (
    <section className="exercise">
      <h3>Lv.{lv.slice(2)}　{name}</h3>
      <p className="pre">{ex.q}</p>
      <Area id={lv} label="自分の答え" rows={lv === 'lv3' ? 4 : 2} value={a.text} onChange={(text) => put({ text })} />
      <Reveal label="解答を見る" locked={!a.text?.trim()} lockedText="自分の答えを書くと開ける。" open={a.open} onOpen={() => put({ open: true })}>
        <p>{ex.a}</p>
        <div className="marks" role="group" aria-label="自己採点">
          {['できた', 'おしい', 'もう一度'].map((m) => (
            <button key={m} aria-pressed={a.mark === m} onClick={() => put({ mark: m })}>{m}</button>
          ))}
        </div>
        {a.mark && <Say key={a.mark} mood={a.mark === 'できた' ? 'happy' : 'think'} tone={a.mark === 'できた' ? 'good' : 'retry'}><p>{{ できた: 'よし。なぜそうなるかも、友達に説明できるかな？', おしい: 'あと少し。模範の答えとくらべて、足りない言葉に線を引こう。', もう一度: 'だいじょうぶ。「うごく図解」か自分の記録にもどって、もう一度考えよう。' }[a.mark]}</p></Say>}
      </Reveal>
    </section>
  )
}
