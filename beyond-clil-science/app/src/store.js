// 学習記録とギャラリーの保存。今はこの端末のブラウザ(localStorage)だけに保存する。
// 将来、学校のサーバー等で共有する場合は、このファイルの load / save を差し替える。
import { useCallback, useEffect, useState } from 'react'

const KEY = 'beyond-clil-science:v1'
const EMPTY = { name: '', work: {}, posts: [] }

function load() {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) || '{}') }
  } catch {
    return EMPTY
  }
}

export function useStore() {
  const [state, setState] = useState(load)
  const [saveError, setSaveError] = useState(false)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
      setSaveError(false)
    } catch {
      setSaveError(true)
    }
  }, [state])

  const patchWork = useCallback((key, patch) => setState((s) => {
    const cur = s.work[key] || {}
    return { ...s, work: { ...s.work, [key]: { ...cur, ...(typeof patch === 'function' ? patch(cur) : patch) } } }
  }), [])

  return { state, setState, patchWork, saveError, reset: () => setState(EMPTY) }
}

export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`

// ---- ギャラリーの受け渡し(コードのコピー&貼り付け) ----
export const exportPosts = (posts) => JSON.stringify({ app: 'beyond-clil-science', posts })

const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '')

export function importPosts(text) {
  const data = JSON.parse(text)
  if (data?.app !== 'beyond-clil-science' || !Array.isArray(data.posts)) throw new Error('format')
  return data.posts
    .map((p) => ({
      id: str(p?.id, 60),
      unit: str(p?.unit, 40),
      ep: Number(p?.ep),
      lens: Number(p?.lens),
      name: str(p?.name, 20),
      en: str(p?.en, 600),
      note: str(p?.note, 1200),
      image: /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p?.image || '') ? p.image : '',
      at: Number(p?.at) || 0,
      comments: (Array.isArray(p?.comments) ? p.comments : []).slice(0, 100)
        .map((c) => ({ id: str(c?.id, 60), name: str(c?.name, 20), text: str(c?.text, 300) }))
        .filter((c) => c.id && c.text)
    }))
    .filter((p) => p.id && p.unit && Number.isFinite(p.ep) && (p.en || p.note))
}

// 同じ投稿は1つにまとめ、コメントだけを合流させる
export function mergePosts(current, incoming) {
  const map = new Map(current.map((p) => [p.id, p]))
  for (const p of incoming) {
    const old = map.get(p.id)
    if (!old) { map.set(p.id, p); continue }
    const comments = new Map([...old.comments, ...p.comments].map((c) => [c.id, c]))
    map.set(p.id, { ...old, comments: [...comments.values()] })
  }
  return [...map.values()]
}

// 写真は保存容量を食うので、長辺800pxのJPEGに縮めてから保存する(位置情報などもこのとき消える)
export async function shrinkImage(file) {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const k = Math.min(1, 800 / Math.max(img.width, img.height))
    const c = document.createElement('canvas')
    c.width = Math.round(img.width * k)
    c.height = Math.round(img.height * k)
    const g = c.getContext('2d')
    g.fillStyle = '#fff'
    g.fillRect(0, 0, c.width, c.height)
    g.drawImage(img, 0, 0, c.width, c.height)
    return c.toDataURL('image/jpeg', 0.7)
  } finally {
    URL.revokeObjectURL(url)
  }
}
