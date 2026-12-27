import { useEffect, useState } from 'react'
import { getNflPlayoffs } from '../services/espn.js'
import { nflPlayoffFormat } from '../data/championshipInfo.js'
import NflPlayoffBracket from './NflPlayoffBracket.jsx'

// NFLプレーオフのトーナメント表タブ(2026-12-27の要望)。MlbPlayoffView.jsxと同じ構成だが、
// NFLは一発勝負なので「ラウンド別の詳細」を別立てにする必要が無く、ブラケットの各試合
// そのものに日程・タップで試合詳細・ハイライト動画リンクを持たせている(NflPlayoffBracket.jsx側)。

function FormatExplainer() {
  return (
    <>
      <div className="standings-group-title">🏆 プレーオフ方式</div>
      <ul className="playoff-format-list">
        {nflPlayoffFormat.rounds.map((r) => (
          <li key={r.name}>
            <strong>{r.name}</strong>: {r.format}
          </li>
        ))}
      </ul>
      <div className="playoff-format-tip">{nflPlayoffFormat.tip}</div>
    </>
  )
}

export default function NflPlayoffView({ onSelectGame }) {
  const [data, setData] = useState(undefined) // undefined=読み込み中
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    getNflPlayoffs()
      .then((d) => !cancelled && setData(d))
      .catch((err) => {
        console.warn('[NflPlayoffView] load failed', err)
        if (!cancelled) setError('プレーオフ情報を取得できませんでした')
      })
    return () => {
      cancelled = true
    }
  }, [])

  if (error) return <p className="error-text">{error}</p>
  if (data === undefined) return <p className="muted">よみこみちゅう…</p>

  if (!data?.inPostseason || !data.rounds || data.rounds.length === 0) {
    return (
      <div>
        <FormatExplainer />
        <p className="muted" style={{ marginTop: 12 }}>
          プレーオフはまだ始まっていません。開幕すると、ここに対戦組み合わせが表示されます。
        </p>
      </div>
    )
  }

  return (
    <div>
      <div className="standings-group-title">🏆 トーナメント表</div>
      <NflPlayoffBracket rounds={data.rounds} onSelectGame={onSelectGame} />
      <div className="playoff-format-tip" style={{ margin: '14px 0' }}>
        {nflPlayoffFormat.tip}
      </div>
    </div>
  )
}
