// combo-scoring.js — how a lane's cards add up when the clash comes.
// Base values, plus Surge (matching suits), Chain (three values in a row),
// and a +2 cycle advantage when your majority suit beats theirs.

import { cycleAdvantage, suitsMatchForSurge } from './suit-cycle.js';

export function surgeBonus(cards) {
  if (cards.length < 2) return 0;
  let bestPair = false;
  for (let i = 0; i < cards.length; i += 1) {
    for (let j = i + 1; j < cards.length; j += 1) {
      if (suitsMatchForSurge(cards[i].suit, cards[j].suit)) bestPair = true;
    }
  }
  if (!bestPair) return 0;
  return cards.length >= 3 ? 6 : 3;
}

export function chainBonus(cards) {
  const values = [...new Set(cards.map((card) => card.value))].sort((a, b) => a - b);
  for (let i = 0; i + 2 < values.length; i += 1) {
    if (values[i + 1] === values[i] + 1 && values[i + 2] === values[i] + 2) return 4;
  }
  return 0;
}

export function majoritySuit(cards) {
  const counts = {};
  for (const card of cards) {
    if (card.suit !== 'star') counts[card.suit] = (counts[card.suit] || 0) + 1;
  }
  let best = null;
  for (const [suit, count] of Object.entries(counts)) {
    if (!best || count > counts[best]) best = suit;
  }
  return best;
}

// Full lane score with the named combo labels the table shows the player.
export function scoreLane(myCards, theirCards) {
  const base = myCards.reduce((sum, card) => sum + card.value + (card.bonus || 0), 0);
  const surge = surgeBonus(myCards);
  const chain = chainBonus(myCards);
  const advantage = cycleAdvantage(majoritySuit(myCards), majoritySuit(theirCards));
  const labels = [];
  if (surge > 0) labels.push(`SURGE +${surge}`);
  if (chain > 0) labels.push(`CHAIN +${chain}`);
  if (advantage > 0) labels.push(`ADVANTAGE +${advantage}`);
  return { total: base + surge + chain + advantage, base, surge, chain, advantage, labels };
}

export function clashDamage(winnerTotal, loserTotal) {
  return Math.max(0, winnerTotal - loserTotal);
}
