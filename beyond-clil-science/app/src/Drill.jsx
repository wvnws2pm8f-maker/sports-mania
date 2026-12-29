import { Quiz } from './Quiz.jsx'
import { Reveal, Area } from './parts.jsx'
import { Crow } from './Crow.jsx'
import { drillItems, scoreOf } from './progress.js'

export const Medal = ({ p }) => <i className={`medal m${p}`} aria-label={['メダルなし', '銅メダル', '銀メダル', '金メダル'][p]}>{['–', '銅', '銀', '金'][p]}</i>

// 練習問題。1問ずつ正誤を判定し、何回目で正解したかで得点とメダルが決まる
export default function Drill({ ep, work, set, store }) {
  const items = drillItems(ep), s = scoreOf(ep, work)
  const last = ep.exercises.lv3.write
  const put = (patch) => set((w) => ({ write: { ...w.write, ...patch } }))
  return (
    <>
      <h2>練習問題</h2>
      <p className="rule"><span><Medal p={3} />1回目で正解 3点</span><span><Medal p={2} />2回目 2点</span><span><Medal p={1} />3回目 1点</span></p>
      <Quiz checks={items} work={work.drill || {}} set={(f) => set((w) => ({ drill: { ...w.drill, ...f(w.drill || {}) } }))} store={store} name="練習問題" scored />
      {s.solved === items.length && (
        <section className="result" role="status">
          <Crow mood="happy" whole />
          <div><h2>{s.points === s.max ? '満点！　全部1回で正解だ' : 'ぜんぶ解けた！'}</h2>
            <p className="points"><b>{s.points}</b>／{s.max}点</p>
            <p className="medals">{s.each.map((p, i) => <Medal key={i} p={p} />)}</p>
            <p>1回で正解した問題は {s.each.filter((p) => p === 3).length}問。得点とメダルは、一覧のページに15話分たまっていく。</p></div>
        </section>
      )}
      {last && (
        <details className="more"><summary>入試の記述にも挑戦する（得点なし）</summary>
          <p className="pre">{last.q}</p>
          <Area id="write" rows={4} label="自分の答え" value={work.write?.text} onChange={(text) => put({ text })} />
          <Reveal label="答えの例とくらべる" locked={!work.write?.text?.trim()} lockedText="自分の答えを書くと開ける。" open={work.write?.open} onOpen={() => put({ open: true })}><p>{last.a}</p></Reveal>
        </details>
      )}
    </>
  )
}
