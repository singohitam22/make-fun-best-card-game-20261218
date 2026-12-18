// deck-builder.js — builds a shuffled 32-card deck (two copies of every catalog card)
// from a seeded random source, so screenshot states and tests stay deterministic.

import { CARD_CATALOG } from './card-catalog.js';

let instanceCounter = 0;

export function makeSeededRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function instantiateCard(catalogCard) {
  instanceCounter += 1;
  return { ...catalogCard, uid: `${catalogCard.id}-${instanceCounter}`, bonus: 0 };
}

export function buildShuffledDeck(random) {
  const deck = [];
  for (const card of CARD_CATALOG) {
    deck.push(instantiateCard(card), instantiateCard(card));
  }
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// Draw up to `count` cards into a hand, reshuffling the discard pile when the deck runs out.
export function drawCards(duelist, count, random) {
  const drawn = [];
  for (let n = 0; n < count; n += 1) {
    if (duelist.deck.length === 0 && duelist.discard.length > 0) {
      duelist.deck = duelist.discard.splice(0);
      for (let i = duelist.deck.length - 1; i > 0; i -= 1) {
        const j = Math.floor(random() * (i + 1));
        [duelist.deck[i], duelist.deck[j]] = [duelist.deck[j], duelist.deck[i]];
      }
      for (const card of duelist.deck) card.bonus = 0;
    }
    const card = duelist.deck.pop();
    if (!card) break;
    duelist.hand.push(card);
    drawn.push(card);
  }
  return drawn;
}
