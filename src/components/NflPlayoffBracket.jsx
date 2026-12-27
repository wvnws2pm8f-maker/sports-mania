// NFLプレーオフの横長トーナメント表。MlbPlayoffBracket.jsxと同じ左右対称レイアウト
// (AFCは左から右、NFCは右から左へ進み、中央のスーパーボウルで合流)だが、NFLの
// プレーオフは一発勝負(ベストオブN戦のシリーズではない)なので、MLBのような
// シリーズ何勝何敗の管理は不要で、各ラウンドに試合を1つずつ並べるだけでよい。
//
// NFLは各カンファレンス7チーム(地区優勝4+ワイルドカード3)のうち、最上位シードの1チームが
// ワイルドカードを免除されて直接ディビジョナルラウンドに進む。免除されたチームは
// 「ディビジョナルラウンドには登場するがワイルドカードのどの試合にも登場しないチーム」として
// 実データから自動検出する(MLBのプレーオフ免除チーム検出と同じ考え方)。

import { translateGameStatus } from '../utils/espnLabels.js'
import { highlightSearchUrl } from '../utils/highlightLink.js'

function isDeterminedTeam(t) {
  return Boolean(t?.team) && !t.team.includes('/') && t.team !== 'TBD'
}

function formatDate(iso) {
  const d = new Date(iso)
  const w = ['日', '月', '火', '水', '木', '金', '土'][d.getDay()]
  return `${d.getMonth() + 1}/${d.getDate()}(${w})`
}

// NFLのプレーオフは一発勝負で各ラウンド1試合しか無いため、MLBのように「シリーズ詳細」を
// 別セクションに分けず、ブラケットの各試合そのものをタップで試合詳細(onSelectGame)・
// 🎥でハイライト動画検索ができるようにしている(2026-12-27、NFLプレーオフ画面新設時)。
function GameBox({ game, onSelectGame }) {
  const { home, away, isFinal, isLive, statusDetail, date } = game
  const homeScore = Number(home.score)
  const awayScore = Number(away.score)
  const homeWin = isFinal && Number.isFinite(homeScore) && Number.isFinite(awayScore) && homeScore > awayScore
  const awayWin = isFinal && Number.isFinite(homeScore) && Number.isFinite(awayScore) && awayScore > homeScore
  return (
    <div className={`bracket-match ${isLive ? 'is-live' : ''}`}>
      <button type="button" className="bracket-match-tap" onClick={() => isFinal && onSelectGame && onSelectGame(game)} disabled={!isFinal}>
        <div className={`bracket-match-team ${awayWin ? 'is-winner' : ''}`}>
          {away.logo && <img className="team-logo" src={away.logo} alt="" />}
          <span className="bracket-match-team-name">{away.team || 'TBD'}</span>
          <span className="bracket-match-score">{isFinal || isLive ? away.score : ''}</span>
        </div>
        <div className={`bracket-match-team ${homeWin ? 'is-winner' : ''}`}>
          {home.logo && <img className="team-logo" src={home.logo} alt="" />}
          <span className="bracket-match-team-name">{home.team || 'TBD'}</span>
          <span className="bracket-match-score">{isFinal || isLive ? home.score : ''}</span>
        </div>
        {isDeterminedTeam(home) && isDeterminedTeam(away) && (
          <div className="bracket-match-date">{isFinal || isLive ? translateGameStatus(statusDetail) : formatDate(date)}</div>
        )}
      </button>
      {isFinal && (
        <a
          className="bracket-match-highlight"
          href={highlightSearchUrl(`${away.team} vs ${home.team} highlights`)}
          target="_blank"
          rel="noreferrer"
          aria-label="ハイライトを見る"
        >
          🎥 ハイライト
        </a>
      )}
    </div>
  )
}

function ByeBox({ team }) {
  return (
    <div className="bracket-match bracket-bye">
      <div className="bracket-match-team">
        {team?.logo && <img className="team-logo" src={team.logo} alt="" />}
        <span className="bracket-match-team-name">{team?.team}</span>
      </div>
      <div className="bracket-bye-label">1回戦免除</div>
    </div>
  )
}

// ワイルドカードに登場していないのにディビジョナルラウンドに登場しているチーム=免除
function findByeTeams(wcRound, divRound) {
  if (!wcRound || !divRound) return []
  const wcIds = new Set()
  for (const g of wcRound.games) {
    if (g.home) wcIds.add(g.home.id)
    if (g.away) wcIds.add(g.away.id)
  }
  const seen = new Set()
  const byes = []
  for (const g of divRound.games) {
    for (const t of [g.home, g.away]) {
      if (t && isDeterminedTeam(t) && !wcIds.has(t.id) && !seen.has(t.id)) {
        seen.add(t.id)
        byes.push(t)
      }
    }
  }
  return byes
}

function ConferenceColumns({ byCode, conf, onSelectGame }) {
  const wc = byCode[`${conf}-Wild Card`]
  const div = byCode[`${conf}-Divisional`]
  const champ = byCode[`${conf}-Championship`]
  const byeTeams = findByeTeams(wc, div)

  return (
    <>
      <div className="bracket-col">
        <div className="bracket-col-label">ワイルドカード</div>
        <div className="bracket-col-matches">
          {wc?.games.map((g) => (
            <GameBox key={g.id} game={g} onSelectGame={onSelectGame} />
          ))}
          {byeTeams.map((t) => (
            <ByeBox key={t.id} team={t} />
          ))}
        </div>
      </div>
      <div className="bracket-col">
        <div className="bracket-col-label">ディビジョナル</div>
        <div className="bracket-col-matches">
          {div?.games.map((g) => (
            <GameBox key={g.id} game={g} onSelectGame={onSelectGame} />
          ))}
        </div>
      </div>
      <div className="bracket-col">
        <div className="bracket-col-label">カンファレンスCS</div>
        <div className="bracket-col-matches">
          {champ?.games.map((g) => (
            <GameBox key={g.id} game={g} onSelectGame={onSelectGame} />
          ))}
        </div>
      </div>
    </>
  )
}

export default function NflPlayoffBracket({ rounds, onSelectGame }) {
  const byCode = {}
  for (const r of rounds) byCode[r.code] = r
  const sb = byCode.SB

  return (
    <div className="bracket-scroll">
      <div className="bracket-rounds">
        <div className="bracket-league-group">
          <div className="bracket-league-heading">AFC</div>
          <div className="bracket-league-row">
            <ConferenceColumns byCode={byCode} conf="AFC" onSelectGame={onSelectGame} />
          </div>
        </div>

        <div className="bracket-col bracket-col-ws">
          <div className="bracket-col-label">スーパーボウル</div>
          <div className="bracket-col-matches">
            {sb?.games.map((g) => (
              <GameBox key={g.id} game={g} onSelectGame={onSelectGame} />
            ))}
          </div>
        </div>

        <div className="bracket-league-group">
          <div className="bracket-league-heading">NFC</div>
          <div className="bracket-league-row bracket-league-row-reverse">
            <ConferenceColumns byCode={byCode} conf="NFC" onSelectGame={onSelectGame} />
          </div>
        </div>
      </div>
    </div>
  )
}
