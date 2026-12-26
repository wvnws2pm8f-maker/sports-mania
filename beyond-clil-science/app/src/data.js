// 単元データの読み込み口。`<単元フォルダ>/episodes.json` を置くだけで自動的に単元として認識される。
// 表示名・色・ブロック名は units.json で指定する(無くても動く)。
import lensFile from '../../lenses.json'
import registry from './units.json'

const files = import.meta.glob('../../*/episodes.json', { eager: true, import: 'default' })

const loaded = Object.fromEntries(
  Object.entries(files).map(([path, eps]) => [path.split('/').at(-2), Array.isArray(eps) ? eps : []])
)

const fallback = {
  lead: '', scope: '', art: 'strata', blocks: {},
  colors: { field: '#1d3a52', soft: '#d9e6ef', accent: '#b4471f' }
}

const extra = Object.keys(loaded)
  .filter((id) => !registry.some((u) => u.id === id))
  .map((id) => ({ id, tab: id, title: id }))

export const units = [...registry, ...extra].map((u) => ({
  ...fallback,
  ...u,
  episodes: [...(loaded[u.id] ?? [])].sort((a, b) => a.episode_id - b.episode_id)
}))

export const lenses = lensFile.lenses
export const bridgeFrames = lensFile.real_world_bridge_frames ?? []
export const lensById = (id) => lenses.find((l) => l.id === id)

// 図は `<単元フォルダ>/figures/` に置き、episodes.json ではファイル名だけを書く
const figures = import.meta.glob('../../*/figures/*.{svg,png,jpg}', { eager: true, import: 'default', query: '?url' })
export const figureUrl = (unit, name) => figures[`../../${unit}/figures/${name}`]
