import bust from './img/crow-bust.webp'
import full from './img/crow-full.webp'

// 案内役のクロウ教授。絵の表情は1種類なので、mood は小さな印と動きで見せる
export function Crow({ mood = 'hello', whole }) {
  return (
    <span className={`crow ${mood}`}>
      <img src={whole ? full : bust} alt="" />
      {mood === 'think' && <i>？</i>}
      {mood === 'happy' && !whole && <i>！</i>}
      {mood === 'sad' && <svg viewBox="0 0 20 30" aria-hidden="true"><path d="M10 1q-9 14-9 19a9 9 0 0 0 18 0q0-5-9-19z" fill="#6cc3ea" stroke="#fff" strokeWidth="2" /></svg>}
    </span>
  )
}

export function Say({ mood, title, children, tone = '' }) {
  return (
    <div className={`say ${tone}`}>
      <Crow mood={mood} />
      <div>{title && <b>{title}</b>}{children}</div>
    </div>
  )
}
