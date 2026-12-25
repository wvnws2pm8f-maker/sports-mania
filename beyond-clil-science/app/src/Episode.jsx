import { lenses, lensById, bridgeFrames } from './data.js'
import { newId } from './store.js'
import { Area, FrameBuilder, ImagePicker, Reveal } from './parts.jsx'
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
          <a href={`#${unit.id}`}>{unit.tab}の一覧へ</a>
          <h1>Ep.{ep.episode_id}　{ep.title}</h1>
          <p>{ep.unit}</p>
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
        {stage === 'field' && <Field {...props} />}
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

function Riddle({ ep, work, set }) {
  return (
    <>
      <blockquote className="riddle">
        <p lang="en">{ep.step1_riddle.en}</p>
        <p>{ep.step1_riddle.ja}</p>
      </blockquote>
      <Area id="guess" label="今の直感で答えてみよう" hint="まちがっていてもかまわない。あとで証拠と比べるために残しておく。"
        value={work.guess} onChange={(guess) => set({ guess })} />
    </>
  )
}

function Field({ ep, work, set }) {
  const checks = work.checks || {}
  return (
    <>
      <h2>証拠を集めよう</h2>
      <ul className="checks">
        {ep.step2_verification.map((t, i) => (
          <li key={i}><label>
            <input type="checkbox" checked={!!checks[i]} onChange={(e) => set({ checks: { ...checks, [i]: e.target.checked } })} />
            <span>{t}</span>
          </label></li>
        ))}
      </ul>
      <Area id="evidence" rows={6} label="見つけた証拠・データ" hint="見たこと、はかったことだけを書く。「たぶん」や「きっと」は次のステップで。"
        value={work.evidence} onChange={(evidence) => set({ evidence })} />
    </>
  )
}

function Logic({ ep, work, set }) {
  const p = ep.step3_puzzle
  return (
    <>
      <h2>{p.title}</h2>
      <p className="prompt">{p.prompt}</p>
      {(work.guess || work.evidence) && (
        <div className="recall">
          {work.guess && <div><h3>最初の直感</h3><p>{work.guess}</p></div>}
          {work.evidence && <div><h3>集めた証拠</h3><p>{work.evidence}</p></div>}
        </div>
      )}
      <Area id="reason" rows={6} label="推理メモ" hint="日本語でも英語でも、得意な言葉で書いてよい。図や表は紙に描いて、あとで写真を投稿できる。"
        value={work.reason} onChange={(reason) => set({ reason })} />
      <Reveal label="必須知識と照らし合わせる" locked={!work.reason?.trim()} lockedText="先に推理メモを書くと開ける。"
        open={work.knowOpen} onOpen={() => set({ knowOpen: true })}>
        <ul className="know">{p.key_knowledge.map((k) => <li key={k}>{k}</li>)}</ul>
        <p>推理に使えていなかったものがあれば、メモに書き足そう。</p>
      </Reveal>
    </>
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
  const useSentence = (s) => set((w) => ({ en: [w.en?.trim(), s].filter(Boolean).join(' ') }))
  const post = () => {
    store.setState((st) => ({
      ...st,
      posts: [...st.posts, {
        id: newId(), unit: unit.id, ep: ep.episode_id, lens: work.lens,
        name: st.name.trim(), en: work.en.trim(), note: (work.note || '').trim(), image: work.image || '', at: Date.now(), comments: []
      }]
    }))
    // 図は投稿側に移し、同じ画像を2重に保存しない
    set((w) => ({ posted: true, image: '', done: { ...w.done, output: true } }))
    location.hash = `#${unit.id}-${ep.episode_id}-gallery`
  }
  const ready = lens && work.en?.trim()

  return (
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
      <FrameBuilder key={lens?.id || 0} groups={frames} onUse={useSentence} />
      <Area id="en" lang="en" label="結論（英語）" hint="フレームから入れた文は、自由に書き直してよい。"
        value={work.en} onChange={(en) => set({ en })} />
      <Area id="note" label="補足（日本語・ほかの言葉）" value={work.note} onChange={(note) => set({ note })} />
      <ImagePicker value={work.image} onChange={(image) => set({ image })} />
      <Reveal label="模範アウトプットと比べる" locked={!work.en?.trim()} lockedText="自分の英文を書くと開ける。"
        open={work.exOpen} onOpen={() => set({ exOpen: true })}>
        <p lang="en" className="big">{s4.example_output}</p>
      </Reveal>
      <div className="post-row">
        <label htmlFor="name">ニックネーム</label>
        <input id="name" maxLength={20} value={store.state.name} placeholder="本名は書かない"
          onChange={(e) => store.setState((st) => ({ ...st, name: e.target.value }))} />
        <button className="btn" disabled={!ready} onClick={post}>{work.posted ? 'もう1つ投稿する' : '開放ページに投稿する'}</button>
        {!ready && <small>メガネを選び、英文を書くと投稿できる。</small>}
      </div>

      <h2>3段階演習</h2>
      {['lv1', 'lv2', 'lv3'].map((lv, i) => (
        <Exercise key={lv} lv={lv} name={['基礎', '公立高校入試レベル', '難関私立・思考力記述'][i]} ex={ep.exercises[lv]} work={work} set={set} />
      ))}
    </>
  )
}

function Exercise({ lv, name, ex, work, set }) {
  const a = work.ex?.[lv] || {}
  const put = (patch) => set((w) => ({ ex: { ...w.ex, [lv]: { ...w.ex?.[lv], ...patch } } }))
  return (
    <section className="exercise">
      <h3>Lv.{lv.slice(2)}　{name}</h3>
      <p>{ex.q}</p>
      <Area id={lv} label="自分の答え" rows={lv === 'lv3' ? 4 : 2} value={a.text} onChange={(text) => put({ text })} />
      <Reveal label="解答を見る" locked={!a.text?.trim()} lockedText="自分の答えを書くと開ける。" open={a.open} onOpen={() => put({ open: true })}>
        <p>{ex.a}</p>
        <div className="marks" role="group" aria-label="自己採点">
          {['できた', 'おしい', 'もう一度'].map((m) => (
            <button key={m} aria-pressed={a.mark === m} onClick={() => put({ mark: m })}>{m}</button>
          ))}
        </div>
      </Reveal>
    </section>
  )
}
