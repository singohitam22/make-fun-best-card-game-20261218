// duel-state.js — the whole match in one plain object: two duelists, three lanes,
// life, energy, hands, decks, the rival's declared intent, and match statistics.

import { buildShuffledDeck, drawCards, makeSeededRandom } from './deck-builder.js';

export const LANE_NAMES = ['West Lane', 'Middle Lane', 'East Lane'];
export const STARTING_LIFE = 20;
export const HAND_SIZE = 5;

export function createDuelist(name, random) {
  return {
    name,
    life: STARTING_LIFE,
    shield: 0,
    energy: 3,
    maxEnergy: 3,
    hand: [],
    deck: buildShuffledDeck(random),
    discard: [],
  };
}

export function createDuel(seed = 7) {
  const random = makeSeededRandom(seed);
  const state = {
    screen: 'title', // title | duel | victory | defeat
    round: 1,
    random,
    player: createDuelist('You', random),
    rival: createDuelist('Kaelith, Ash Rival', random),
    lanes: LANE_NAMES.map((name) => ({ name, player: [], rival: [] })),
    selectedIndex: -1,
    laneCursor: 1,
    intent: null, // { uid, laneIndex } — the rival card the player can see coming
    busy: false,
    helpOpen: false,
    muted: false,
    log: 'The braziers flare. Kaelith waits across the table.',
    floaters: [],
    clashLanes: [],
    stats: { cardsPlayed: 0, damageDealt: 0, damageTaken: 0, combos: 0, bestLane: 0 },
  };
  drawCards(state.player, HAND_SIZE, random);
  drawCards(state.rival, HAND_SIZE, random);
  return state;
}

export function energyForRound(round, isRival) {
  const growth = Math.floor((round - 1) / 2);
  return Math.min(3 + growth, isRival ? 7 : 6);
}

// Refill both duelists for a fresh round: energy grows slowly, hands top up to five.
export function beginRound(state) {
  for (const [duelist, isRival] of [[state.player, false], [state.rival, true]]) {
    duelist.maxEnergy = energyForRound(state.round, isRival);
    duelist.energy = duelist.maxEnergy;
    if (duelist.hand.length < HAND_SIZE) {
      drawCards(duelist, HAND_SIZE - duelist.hand.length, state.random);
    }
  }
  state.selectedIndex = -1;
  state.floaters = [];
  state.clashLanes = [];
}

export function duelOutcome(state) {
  if (state.rival.life <= 0) return 'victory';
  if (state.player.life <= 0) return 'defeat';
  return null;
}
