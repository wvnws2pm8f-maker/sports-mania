// 「[ヒント]」を空欄とみなして、文を「文字」と「空欄」に分ける。
// 例: "A uses [X]." -> [{text:"A uses "}, {slot:"X"}, {text:"."}]
export function parseTemplate(template, { bareLetters = false } = {}) {
  const parts = []
  const pushText = (text) => {
    if (!text) return
    if (!bareLetters) return parts.push({ text })
    // lenses.json の "A is [形] than B." のように、かっこ無しで書かれた A・B も空欄にする
    text.split(/\b([AB])\b/).forEach((t, i) => t && parts.push(i % 2 ? { slot: t } : { text: t }))
  }
  let last = 0
  for (const m of template.matchAll(/\[([^\]]*)\]/g)) {
    pushText(template.slice(last, m.index))
    const inner = m[1]
    if (/^\s*\/\s*$/.test(inner)) parts.push({ slot: '' }, { text: ' / ' }, { slot: '' })
    else parts.push({ slot: inner.trim() })
    last = m.index + m[0].length
  }
  pushText(template.slice(last))
  return parts
}

export function composeSentence(parts, values) {
  let i = 0
  const s = parts.map((p) => (p.text !== undefined ? p.text : (values[i++] || '').trim() || '___')).join('')
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export const slotCount = (parts) => parts.filter((p) => p.slot !== undefined).length
