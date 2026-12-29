// 達成状況。どの回の何が終わったかを、学習記録から求める
export const workOf = (store, unit, ep) => store.state.work[`${unit.id}/${ep.episode_id}`] || {}
const filled = (o) => Object.values(o || {}).some((v) => (typeof v === 'string' ? v.trim() : v))
// 植物ガイドの1ページ。発見メモや記録から、そのまま作る
export const pageOf = (ep, w) => (ep.product ? [['見た植物と場所', w.where], ['見つけたこと', w.found || w.evidence]] : []).map(([k, v]) => [k, v?.trim()]).filter(([, v]) => v)

// 練習問題の得点。1回目3点、2回目2点、3回目1点
export const pointFor = (miss) => Math.max(0, 3 - (miss || 0))
export const drillItems = (ep) => ['lv1', 'lv2', 'lv3'].flatMap((lv, i) => ep.exercises[lv].items.map((q) => ({ ...q, level: ['基礎', '入試レベル', '応用'][i] })))
export function scoreOf(ep, w) {
  const items = drillItems(ep), d = w.drill || {}
  const each = items.map((_, i) => (d.locks?.[i] ? pointFor(d.miss?.[i]) : null)).filter((p) => p !== null)
  return { each, solved: each.length, points: each.reduce((a, b) => a + b, 0), max: items.length * 3 }
}

export function marksOf(ep, w) {
  return [
    ['やった', filled(w.checks) || !!w.evidence?.trim() || !!w.trouble?.trim() || !!w.found?.trim() || !!w.relay?.open],
    ['わかった', !!w.knowOpen],
    ['つたえた', !!w.en?.trim() || !!w.posted],
    ['練習', scoreOf(ep, w).solved === drillItems(ep).length]
  ]
}
export const gotPieces = (unit, store) => unit.episodes.filter((e) => workOf(store, unit, e).knowOpen).map((e) => e.episode_id)
