// 案内役のクロウ教授。mood で表情が変わる
export function Crow({ mood = 'hello' }) {
  const happy = mood === 'happy', think = mood === 'think', sad = mood === 'sad'
  return (
    <svg className={`crow ${mood}`} viewBox="0 0 160 170" aria-hidden="true">
      <ellipse cx="80" cy="163" rx="46" ry="6" fill="#00000026" />
      <path d="M66 146v14m-7 2h14M94 146v14m-7 2h14" stroke="#d98a1c" strokeWidth="5" strokeLinecap="round" fill="none" />
      {happy
        ? <><path d="M40 92C20 84 10 62 14 44c14 6 32 22 38 40z" fill="#222c3d" /><path d="M120 92c20-8 30-30 26-48-14 6-32 22-38 40z" fill="#2f3b50" /></>
        : <><path d="M40 86c-14 14-18 34-12 50 12-4 22-16 24-32z" fill="#222c3d" />{think ? <path d="M118 104c14-2 18-16 8-26l-10-4c-6 6-10 18-8 28z" fill="#2f3b50" /> : <path d="M120 86c14 14 18 34 12 50-12-4-22-16-24-32z" fill="#2f3b50" />}</>}
      <path d="M80 60c30 0 44 24 44 50 0 26-18 42-44 42s-44-16-44-42c0-26 14-50 44-50z" fill="#2a3548" />
      <path d="M80 84c-20 0-40 6-42 30 2 24 20 38 42 38s40-14 42-38c-2-24-22-30-42-30z" fill="#fff" />
      <path d="M80 84l-14 22 14 46 14-46z" fill="#2a3548" />
      <path d="M66 106L58 92l22-8 22 8-8 14-14-14z" fill="#e3e9ee" />
      <path d="M72 88l8 6 8-6v12l-8-6-8 6z" fill="#b92f52" />
      <circle cx="80" cy="48" r="38" fill="#2a3548" />
      <path d="M80 86a38 38 0 0 0 38-38c0-9-3-17-8-24 2 28-16 48-44 60 4 1 9 2 14 2z" fill="#222c3d" />
      <path d="M72 12c-2-8 4-12 10-10-3 3-2 6 2 8M84 11c2-6 8-8 13-5-4 1-5 4-4 8" fill="#2a3548" />
      <circle cx="63" cy="46" r="15" fill="#fff" /><circle cx="97" cy="46" r="15" fill="#fff" />
      {happy ? <path d="M54 48q9-11 18 0M88 48q9-11 18 0" fill="none" stroke="#1a2230" strokeWidth="4" strokeLinecap="round" />
        : <><circle cx={think ? 67 : 65} cy={think ? 41 : sad ? 50 : 47} r="6.5" fill="#1a2230" /><circle cx={think ? 101 : 95} cy={think ? 41 : sad ? 50 : 47} r="6.5" fill="#1a2230" /><circle cx={think ? 69 : 67} cy={think ? 39 : 45} r="2" fill="#fff" /><circle cx={think ? 103 : 97} cy={think ? 39 : 45} r="2" fill="#fff" /></>}
      {sad && <path d="M50 34l18-6M110 34l-18-6" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" />}
      <path d="M78 46h4M48 44l-7-3M112 44l7-3" stroke="#c79a3a" strokeWidth="3" /><circle cx="63" cy="46" r="16" fill="none" stroke="#c79a3a" strokeWidth="3" /><circle cx="97" cy="46" r="16" fill="none" stroke="#c79a3a" strokeWidth="3" />
      {happy ? <><path d="M68 60q12-7 24 0l-12 20z" fill="#f2a93b" /><path d="M72 64q8 4 16 0l-8 12z" fill="#a83c2e" /></> : <path d="M68 60q12-8 24 0l-12 17z" fill="#f2a93b" />}
      <path d="M69 61q11 4 22 0" stroke="#b9741a" strokeWidth="2" fill="none" />
      {think && <><circle cx="132" cy="34" r="4" fill="#8fa39a" /><circle cx="142" cy="22" r="6" fill="#8fa39a" /></>}
    </svg>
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
