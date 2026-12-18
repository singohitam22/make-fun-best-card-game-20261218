// clash-animations.js — floating damage numbers and the victory confetti burst.
// Pure helpers that describe effects; render-table.js turns them into DOM.

export function makeDamageFloater(side, amount, laneIndex) {
  return {
    id: `${side}-${laneIndex}-${amount}-${Math.random()}`,
    side,
    laneIndex,
    text: amount > 0 ? `-${amount}` : 'BLOCKED',
    kind: amount > 0 ? 'damage' : 'blocked',
  };
}

export function makeHealFloater(side, amount) {
  return { id: `heal-${side}-${Math.random()}`, side, laneIndex: 1, text: `+${amount}`, kind: 'heal' };
}

const CONFETTI_COLORS = ['#ff7a2f', '#2fb7ff', '#52d273', '#c792ff', '#ffd94d'];

// Deterministic confetti pieces (seeded by index) so the victory screen is stable.
export function confettiPieces(count = 90) {
  const pieces = [];
  for (let i = 0; i < count; i += 1) {
    const wave = Math.sin(i * 12.9898) * 43758.5453;
    const frac = wave - Math.floor(wave);
    pieces.push({
      left: (i * 100) / count + frac * 2,
      delay: frac * 1.6,
      duration: 2.6 + frac * 1.8,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
      rotate: Math.floor(frac * 360),
      round: i % 3 === 0,
    });
  }
  return pieces;
}

export function confettiHtml() {
  return confettiPieces().map((piece) => (
    `<span class="confetti${piece.round ? ' round' : ''}" style="left:${piece.left}%;`
    + `background:${piece.color};animation-delay:${piece.delay}s;`
    + `animation-duration:${piece.duration}s;transform:rotate(${piece.rotate}deg)"></span>`
  )).join('');
}
