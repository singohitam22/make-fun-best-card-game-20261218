// rival-brain.js — Kaelith, the Ash Rival. She declares one intent card face-up
// before your turn, so every loss feels readable and every counter feels earned.
// She favours strong cards, lanes you left thin, and suits that beat your lane.

import { scoreLane } from './combo-scoring.js';

export function chooseIntent(state) {
  const { rival, lanes } = state;
  let best = null;
  rival.hand.forEach((card) => {
    if (card.cost > rival.maxEnergy) return;
    lanes.forEach((lane, laneIndex) => {
      const mine = scoreLane([...lane.rival, card], lane.player).total;
      const yours = scoreLane(lane.player, [...lane.rival, card]).total;
      const swing = mine - yours + card.value * 0.1 - card.cost * 0.4;
      if (!best || swing > best.swing) best = { uid: card.uid, laneIndex, swing };
    });
  });
  if (!best && rival.hand.length > 0) {
    const cheapest = [...rival.hand].sort((a, b) => a.cost - b.cost)[0];
    best = { uid: cheapest.uid, laneIndex: 1, swing: 0 };
  }
  return best ? { uid: best.uid, laneIndex: best.laneIndex } : null;
}

export function intentCard(state) {
  if (!state.intent) return null;
  return state.rival.hand.find((card) => card.uid === state.intent.uid) || null;
}

// After playing her declared intent, Kaelith spends leftover energy on one more
// card when the round is late enough — the difficulty ramp, kept readable.
export function chooseExtraPlay(state) {
  const { rival, lanes } = state;
  if (state.round < 2) return null;
  const affordable = rival.hand.filter((card) => card.cost <= rival.energy);
  if (affordable.length === 0) return null;
  let best = null;
  affordable.forEach((card) => {
    lanes.forEach((lane, laneIndex) => {
      const swing = scoreLane([...lane.rival, card], lane.player).total
        - scoreLane(lane.player, [...lane.rival, card]).total;
      if (!best || swing > best.swing) best = { uid: card.uid, laneIndex, swing };
    });
  });
  return best && best.swing > -2 ? { uid: best.uid, laneIndex: best.laneIndex } : null;
}

export const RIVAL_TAUNTS = [
  'Kaelith: "Read my intent. Then fail anyway."',
  'Kaelith: "The ash remembers every lane you abandon."',
  'Kaelith: "Counter the suit, or feed the fire."',
];
