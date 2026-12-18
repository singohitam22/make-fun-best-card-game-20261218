// suit-cycle.js — the rock-paper-scissors heart of Emberfall Duels.
// Ember burns Thorn, Thorn drinks Tide, Tide quenches Ember. Star is wild:
// it never wins or loses the cycle, but it matches any suit for a Surge.

export const BEATS = { ember: 'thorn', thorn: 'tide', tide: 'ember', star: null };

export function suitBeats(attackerSuit, defenderSuit) {
  return BEATS[attackerSuit] === defenderSuit;
}

export function suitsMatchForSurge(a, b) {
  return a === b || a === 'star' || b === 'star';
}

export const CYCLE_LEGEND = 'Ember burns Thorn · Thorn drinks Tide · Tide quenches Ember · Star is wild';

export function cycleAdvantage(mySuit, theirSuit) {
  if (!mySuit || !theirSuit) return 0;
  return suitBeats(mySuit, theirSuit) ? 2 : 0;
}

export function counterSuitFor(suit) {
  // The suit that beats the given one — what a player wants in hand against an intent.
  for (const [candidate, prey] of Object.entries(BEATS)) {
    if (prey === suit) return candidate;
  }
  return 'star';
}
