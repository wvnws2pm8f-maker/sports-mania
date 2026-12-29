import { useEffect, useState } from 'react'
import { units } from './data.js'
import { useStore } from './store.js'
import Home from './Home.jsx'
import { Paints } from './Plants.jsx'
import Guide from './Guide.jsx'
import Episode, { STAGES } from './Episode.jsx'

// URLの # で画面を表す。例: #plant / #plant-3-logic
function parseHash() {
  const [id, ep, stage] = location.hash.slice(1).split('-')
  const unit = units.find((u) => u.id === id && u.episodes.length) || units.find((u) => u.episodes.length)
  const episode = unit?.episodes.find((e) => e.episode_id === Number(ep))
  return { unit, episode, guide: ep === 'guide', stage: STAGES.some((s) => s.id === stage) ? stage : STAGES[0].id }
}

export default function App() {
  const [route, setRoute] = useState(parseHash)
  const store = useStore()

  useEffect(() => {
    const onHash = () => { setRoute(parseHash()); window.scrollTo(0, 0) }
    addEventListener('hashchange', onHash)
    return () => removeEventListener('hashchange', onHash)
  }, [])

  const { unit, episode, stage, guide } = route
  if (!unit) return <p className="wrap">単元データがありません。episodes.json を確認してください。</p>

  const { field, soft, accent } = unit.colors
  return (
    <div className="app" style={{ '--field': field, '--soft': soft, '--accent': accent }}>
      <Paints />
      {store.saveError && (
        <p className="alert" role="alert">この端末に保存できませんでした。空き容量が足りないか、保存が禁止されています。図を外すか、文章をコピーして残してください。</p>
      )}
      {guide ? <Guide unit={unit} store={store} /> : episode
        ? <Episode key={`${unit.id}-${episode.episode_id}`} unit={unit} ep={episode} stage={stage} store={store} />
        : <Home unit={unit} store={store} />}
    </div>
  )
}
