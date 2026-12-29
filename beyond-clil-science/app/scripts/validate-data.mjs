// lenses.json と 各単元の episodes.json が DESIGN_RULES.md 第5章のスキーマに合っているか調べる。
// エラー(❌)があれば公開用ビルドを止める。注意(⚠️)は設計ルールの確認をうながすだけで、止めない。
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const errors = []
const warns = []

function read(rel) {
  try { return JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8')) } catch (e) { errors.push(`${rel}: 読み込めません（${e.message}）`) }
}

const lensIds = new Set((read('lenses.json')?.lenses ?? []).map((l) => l.id))
if (lensIds.size !== 7) errors.push(`lenses.json: レンズは7つ必要です（現在${lensIds.size}）`)

const ALLOWED = {
  comparison_card: ['card', 'fill_in'],
  stepped_hints: ['hint', 'fill_in'],
  matching: ['match_item', 'choices', 'extend']
}
const FIELDS = { card: ['label', 'detail'], hint: ['text'], fill_in: ['template'], match_item: ['item'], choices: ['options'], extend: ['text'] }

const text = (v) => typeof v === 'string' && v.trim() !== ''
const list = (v) => Array.isArray(v) && v.length > 0 && v.every(text)

// 自動で正誤を判定できる問題か。1つ選ぶ(answer)／全部選ぶ(answers)／言葉(accept)／数(unit)
const goodQ = (q) => text(q.question) && text(q.hint) && (q.accept ? list(q.accept)
  : q.options ? list(q.options) && new Set(q.options).size === q.options.length && (q.answers ? list(q.answers) && q.answers.every((a) => q.options.includes(a)) : q.options.includes(q.answer))
    : text(q.unit) && Number.isFinite(q.answer)) && Object.keys(q.routes || {}).every((k) => k !== String(q.answer) && (!q.options || q.options.includes(k)))
// 英文の形。空らんの数と、入れる言葉の組が合っているか
const goodFrame = (words) => (f) => text(f.use) && text(f.example?.en) && text(f.example?.ja) && list(f.slots)
  && f.slots.every((s, i) => words[s] && f.en.includes(`{${i + 1}}`) && f.ja.includes(`{${i + 1}}`)) && !f.en.includes(`{${f.slots.length + 1}}`)

const dirs = fs.readdirSync(root).filter((d) => fs.existsSync(path.join(root, d, 'episodes.json')))
for (const dir of dirs) {
  const rel = `${dir}/episodes.json`
  const eps = read(rel)
  if (!eps) continue
  if (!Array.isArray(eps)) { errors.push(`${rel}: 全体を [ ] で囲んだ配列にしてください`); continue }
  const seen = new Set()
  let sinceEnglish = 0
  for (const [i, e] of eps.entries()) {
    const at = `${rel} Ep.${e.episode_id ?? `（${i + 1}番目）`}`
    const need = (ok, field) => ok || errors.push(`${at}: ${field} がない、または形式がちがいます`)
    need(Number.isInteger(e.episode_id), 'episode_id')
    if (seen.has(e.episode_id)) errors.push(`${at}: episode_id が重複しています`)
    seen.add(e.episode_id)
    need(Number.isInteger(e.block), 'block')
    need(text(e.title), 'title')
    need(text(e.unit), 'unit')
    need(text(e.step1_riddle?.en) || text(e.story?.mission), 'step1_riddle.en（中1で日本語だけにするときは story.mission を書く）')
    need(text(e.step1_riddle?.ja), 'step1_riddle.ja')
    need(list(e.step2_verification), 'step2_verification')
    need(text(e.step3_puzzle?.title), 'step3_puzzle.title')
    need(text(e.step3_puzzle?.prompt), 'step3_puzzle.prompt')
    need(list(e.step3_puzzle?.key_knowledge), 'step3_puzzle.key_knowledge')
    const ids = e.step4_clil?.recommended_lens_ids
    need(Array.isArray(ids) && ids.length > 0 && ids.every((x) => lensIds.has(x)), 'step4_clil.recommended_lens_ids')
    need(list(e.step4_clil?.recommended_frames), 'step4_clil.recommended_frames')
    need(text(e.step4_clil?.example_output), 'step4_clil.example_output')
    for (const lv of ['lv1', 'lv2', 'lv3']) need(Array.isArray(e.exercises?.[lv]?.items) && e.exercises[lv].items.length > 0 && e.exercises[lv].items.every(goodQ), `exercises.${lv}.items（問題と答えの形）`)
    const wr = e.exercises?.lv3?.write
    if (wr) need(text(wr.q) && text(wr.a), 'exercises.lv3.write')
    // 教材を深くするための項目（第5章）。無くても動くが、あるときは形式を確かめる
    for (const [v, f] of [[e.grade, 'grade（学年）'], [e.story?.journal || e.story?.failure_note, 'story.journal か failure_note'], [e.story?.mislead, 'story.mislead（わな）'], [e.step3_puzzle?.pair_talk || e.step3_puzzle?.pair_cards, 'step3_puzzle.pair_talk か pair_cards（ペアの活動）'], [e.step4_clil?.word_bank, 'step4_clil.word_bank（単語カード）']]) {
      if (!v) warns.push(`${at}: ${f} がありません`)
    }
    if (e.step3_puzzle?.pair_talk) need(list(e.step3_puzzle.pair_talk), 'step3_puzzle.pair_talk')
    const bq = e.step1_riddle?.big_question
    if (bq) need(text(bq.question) && text(bq.hint), 'step1_riddle.big_question')
    if (e.step2_plan) need(text(e.step2_plan.question) && text(e.step2_plan.hint), 'step2_plan')
    if (e.pair_relay) need(e.pair_relay.cards?.length === 2 && e.pair_relay.cards.every((c) => list(c.lineup) && c.lineup.includes(c.plant) && text(c.key)) && e.step2_verification.length === 5 && text(e.closeup?.question) && text(e.closeup?.hint) && list(e.closeup?.rules) && e.explainer, 'pair_relay（カード2枚、step2_verification 5つ、closeup、explainer）')
    if (e.scientist) need(['situation', 'question', 'what_they_did'].every((k) => text(e.scientist[k])), 'scientist')
    const lc = e.step4_clil?.lens_choices
    if (e.product || lc) need(Array.isArray(lc) && lc.length === 3 && lc.every((l) => lensIds.has(l.lens_id) && text(l.question) && Array.isArray(l.frames) && l.frames.every(goodFrame(l.words)) && Object.values(l.words).every((g) => text(g.title) && g.list.every((w) => text(w.en) && text(w.ja)))), 'step4_clil.lens_choices（3つ。product を書いたら必要）')
    if (e.product) need(text(e.product.poster_title), 'product.poster_title')
    if (e.explainer) need(text(e.explainer.id) && text(e.explainer.title) && list(e.explainer.steps), 'explainer')
    for (const q of e.step3_puzzle?.checks || []) if (q.pictures) need(q.pictures.length === q.options?.length, 'checks.pictures（options と同じ数）')
    const pz = e.step3_puzzle
    if (pz?.pair_cards) need(pz.pair_cards.length === 2 && pz.pair_cards.every((c) => text(c.en) && text(c.ja_hint)), 'step3_puzzle.pair_cards（2枚）')
    if (pz?.closing) need(text(pz.closing.question) && text(pz.closing.hint) && Array.isArray(pz.checks), 'step3_puzzle.closing（checks も必要）')
    if (e.step4_clil?.word_bank) need(Array.isArray(e.step4_clil.word_bank) && e.step4_clil.word_bank.every((w) => text(w.en) && text(w.ja)), 'step4_clil.word_bank')
    const pr = e.step1_riddle?.prediction
    if (pr) need(text(pr.question) && list(pr.options), 'step1_riddle.prediction')
    if (e.step3_puzzle?.checks) need(Array.isArray(e.step3_puzzle.checks) && e.step3_puzzle.checks.every(goodQ), 'step3_puzzle.checks')
    const tb = e.step2_table
    if (tb) {
      need(text(tb.caption) && text(tb.unit) && list(tb.rows), 'step2_table')
      if (tb.figure) need(text(tb.figure_alt) && fs.existsSync(path.join(root, dir, 'figures', tb.figure)), `step2_table.figure（${dir}/figures/${tb.figure}）と figure_alt`)
    }
    need(text(e.communication_gallery?.prompt), 'communication_gallery.prompt')

    const c = e.culture_bonus_riddle ?? {}
    need(typeof c.is_english_challenge === 'boolean', 'culture_bonus_riddle.is_english_challenge')
    for (const f of ['question', 'answer', 'real_world_connection']) need(text(c[f]), `culture_bonus_riddle.${f}`)
    const allowed = ALLOWED[c.scaffold_type]
    need(allowed, 'culture_bonus_riddle.scaffold_type')
    need(Array.isArray(c.scaffolds) && c.scaffolds.length > 0, 'culture_bonus_riddle.scaffolds')
    const sc = Array.isArray(c.scaffolds) ? c.scaffolds : []
    for (const s of sc) {
      if (allowed && !allowed.includes(s.type)) errors.push(`${at}: scaffolds の type "${s.type}" は ${c.scaffold_type} では使えません（${allowed.join(' / ')}）`)
      for (const f of FIELDS[s.type] ?? []) need(f === 'options' ? list(s[f]) : text(s[f]), `scaffolds(${s.type}).${f}`)
    }
    if (c.scaffold_type === 'matching') {
      const options = sc.find((s) => s.type === 'choices')?.options ?? []
      need(options.length > 0 && sc.some((s) => s.type === 'match_item'), 'scaffolds の match_item と choices')
      if (options.length === 2) warns.push(`${at}: マッチングの選択肢が2つだけです（第3章NG3「2択」に近い形）`)
      if (!sc.some((s) => s.type === 'extend')) warns.push(`${at}: matching に「思考を伸ばす1行」(extend) がありません`)
    }
    if (c.scaffold_type === 'comparison_card' && sc.filter((s) => s.type === 'card').length < 2) errors.push(`${at}: comparison_card にはカードが2枚必要です`)
    if (c.is_english_challenge) sinceEnglish = 0
    else if (e.grade !== '中1' && ++sinceEnglish === 5) warns.push(`${at}: 英語チャレンジが5話以上ありません（目安は3〜4話に1回）`)
  }
  console.log(`${rel}: ${eps.length}話`)
}

warns.forEach((w) => console.log(`⚠️  ${w}`))
errors.forEach((e) => console.error(`❌ ${e}`))
console.log(errors.length ? `\n${errors.length}件のエラーがあります。` : '\nスキーマのエラーはありません。')
process.exit(errors.length ? 1 : 0)
