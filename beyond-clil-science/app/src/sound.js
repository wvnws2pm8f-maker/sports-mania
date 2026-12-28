// 正解・不正解の短い音。授業でじゃまにならないように、はじめは切ってある
let ctx
export function chime(right, on) {
  if (!on) return
  try {
    ctx ??= new AudioContext()
    ;(right ? [523, 659, 784] : [330, 262]).forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.11
      o.frequency.value = f; o.type = 'triangle'
      g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35)
      o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.36)
    })
  } catch { /* 音が出せない端末でも、学習は続けられる */ }
}
