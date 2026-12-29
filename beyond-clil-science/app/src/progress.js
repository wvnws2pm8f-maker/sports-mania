// 達成状況。どの回の何が終わったかを、学習記録から求める
export const workOf = (store, unit, ep) => store.state.work[`${unit.id}/${ep.episode_id}`] || {}
const filled = (o) => Object.values(o || {}).some((v) => (typeof v === 'string' ? v.trim() : v))
export const pageOf = (ep, w) => (ep.product?.fields || []).map((f, i) => [f.label, w.page?.[i]?.trim()]).filter(([, v]) => v)

export function marksOf(ep, w) {
  return [
    ['やった', filled(w.checks) || !!w.evidence?.trim() || !!w.trouble?.trim() || !!w.relay?.open],
    ['わかった', !!w.knowOpen],
    ...(ep.product ? [['つくった', pageOf(ep, w).length === ep.product.fields.length]] : []),
    ['つたえた', !!w.en?.trim() || !!w.posted]
  ]
}
export const gotPieces = (unit, store) => unit.episodes.filter((e) => workOf(store, unit, e).knowOpen).map((e) => e.episode_id)

// 1回で正解した数。まちがえても、解けていれば「直してわかった」に数える
export function understanding(ep, w) {
  const checks = ep.step3_puzzle.checks || []
  const solved = checks.map((_, i) => i).filter((i) => w.locks?.[i])
  return { total: checks.length, first: solved.filter((i) => !w.miss?.[i]).length, fixed: solved.filter((i) => w.miss?.[i]).length }
}
