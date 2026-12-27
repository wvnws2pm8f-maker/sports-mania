// NFLプレーオフのトーナメント表用データ取得(2026-12-27の要望: MLBと同じようにNFLにも
// プレーオフ画面が欲しい)。MlbPlayoffBracket.jsx/fetch-mlb-playoffs.mjsと同じ発想だが、
// NFLはプレーオフが「一発勝負」(ベストオブN戦のシリーズではない)なので、シリーズの
// 勝敗数を追う必要が無く、MLBより単純。
//
// ESPNのスコアボードAPIは、ポストシーズン中の各試合のcomp.notes[0].headlineに
// "AFC Wild Card Playoffs" / "NFC Divisional Playoffs" / "AFC Championship" /
// "Super Bowl LX" のような文字列を持つ(2025年度シーズンの実データで確認済み)。
// この文字列だけでラウンド・カンファレンスが分かるため、MLBのように試合をシリーズに
// 再構成する必要は無く、ラウンドごとに試合を集めるだけでよい。
import { writeFileSync } from 'node:fs'

const BASE = 'https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard'

const ROUND_ORDER = { 'Wild Card': 1, Divisional: 2, Championship: 3 }
const ROUND_NAME = { 'Wild Card': 'ワイルドカード', Divisional: 'ディビジョナルラウンド', Championship: 'カンファレンスチャンピオンシップ' }

async function fetchJson(url, timeoutMs = 15000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'sports-mania-app/1.0 (data sync script)' }, signal: controller.signal })
    if (!res.ok) throw new Error(`fetch failed ${res.status} ${url}`)
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}

// NFLのレギュラーシーズンは9月開幕・翌年1月終了、プレーオフは翌年1〜2月(スーパーボウル)。
// fetch-nfl-weeks.mjsと同じ「シーズン年」の判定方式(7月以前は前年開幕シーズンの途中とみなす)。
function currentNflSeasonYear() {
  const now = new Date()
  const month = now.getMonth() + 1
  return month <= 7 ? now.getFullYear() - 1 : now.getFullYear()
}

// Pro Bowl等、プレーオフ以外の試合がseasontype=3の月に混ざることがあるため、
// 既知のラウンド表記に厳密一致するものだけを対象にする(MLBの"Doubleheader"混入問題と同じ対策)。
function parseRound(comp) {
  const headline = comp.notes?.[0]?.headline || ''
  if (/^Super Bowl/.test(headline)) {
    return { code: 'SB', name: 'スーパーボウル', order: 4, conference: null }
  }
  const m = headline.match(/^(AFC|NFC) (Wild Card|Divisional|Championship)/)
  if (!m) return null
  const [, conference, roundName] = m
  return { code: `${conference}-${roundName}`, name: ROUND_NAME[roundName], order: ROUND_ORDER[roundName], conference }
}

function normalizeEvent(ev) {
  const comp = ev.competitions?.[0]
  const competitors = comp?.competitors || []
  const home = competitors.find((c) => c.homeAway === 'home')
  const away = competitors.find((c) => c.homeAway === 'away')
  const statusType = ev.status?.type || {}
  const round = parseRound(comp || {})
  if (!round) return null
  return {
    id: ev.id,
    date: ev.date,
    statusDetail: statusType.shortDetail || statusType.description || '',
    isLive: statusType.state === 'in',
    isFinal: Boolean(statusType.completed),
    home: { id: home?.team?.id || '', team: home?.team?.displayName || '', score: home?.score ?? '', logo: home?.team?.logo || '' },
    away: { id: away?.team?.id || '', team: away?.team?.displayName || '', score: away?.score ?? '', logo: away?.team?.logo || '' },
    round
  }
}

async function fetchPostseasonEvents(seasonYear) {
  // プレーオフは翌年1月(ワイルドカード〜カンファレンスチャンピオンシップ)と
  // 2月(スーパーボウル)に行われる。安全マージンとして3月も見ておく。
  const year = seasonYear + 1
  const months = [`${year}01`, `${year}02`, `${year}03`]
  const results = await Promise.all(
    months.map((ym) =>
      fetchJson(`${BASE}?dates=${ym}&seasontype=3&limit=500`).catch((err) => {
        console.log(`::warning::nfl-playoffs ${ym} 取得失敗: ${err.message}`)
        return { events: [] }
      })
    )
  )
  const byId = new Map()
  for (const data of results) {
    for (const ev of data.events || []) {
      const norm = normalizeEvent(ev)
      if (norm) byId.set(norm.id, norm)
    }
  }
  return [...byId.values()].sort((a, b) => new Date(a.date) - new Date(b.date))
}

async function main() {
  try {
    const seasonYear = currentNflSeasonYear()
    const events = await fetchPostseasonEvents(seasonYear)
    const roundsMap = new Map()
    for (const ev of events) {
      const key = ev.round.code
      if (!roundsMap.has(key)) {
        roundsMap.set(key, { code: ev.round.code, name: ev.round.name, order: ev.round.order, conference: ev.round.conference, games: [] })
      }
      roundsMap.get(key).games.push({
        id: ev.id,
        date: ev.date,
        statusDetail: ev.statusDetail,
        isLive: ev.isLive,
        isFinal: ev.isFinal,
        home: ev.home,
        away: ev.away
      })
    }
    const rounds = [...roundsMap.values()].sort((a, b) => a.order - b.order || (a.conference || '').localeCompare(b.conference || ''))
    // ESPNはレギュラーシーズン終了前からカンファレンスチャンピオンシップ・スーパーボウルの
    // 日程だけを「TBD vs TBD」のプレースホルダーで先に公開していることがある(2026-12-27、
    // 実データで確認: レギュラーシーズンがまだ週16〜18の途中なのに、この2ラウンドだけ
    // 存在していた)。ワイルドカードの組み合わせが無い=まだ実質的に無意味な状態なので、
    // ワイルドカードが1件以上無ければ「プレーオフ未開幕」として扱う。
    const hasWildCard = rounds.some((r) => r.code.includes('Wild Card'))
    const data = { inPostseason: hasWildCard, seasonYear, rounds, updatedAt: new Date().toISOString() }
    writeFileSync(new URL('../public/data/nfl-playoffs.json', import.meta.url), JSON.stringify(data))
    console.log(`ok: nfl-playoffs (events=${events.length}, rounds=${rounds.length})`)
  } catch (err) {
    console.log(`::error::FAILED nfl-playoffs: ${err.message}`)
  }
}

main()
