// card-catalog.js — the sixteen original Emberfall cards and the four suits they belong to.
// Every card shows a big value, a suit told apart by colour AND shape, energy cost pips,
// a name, and one short ability. Nothing here knows about turns or rendering.

export const SUITS = {
  ember: { id: 'ember', name: 'Ember', color: '#ff7a2f', deep: '#7a2405', shape: 'flame' },
  tide: { id: 'tide', name: 'Tide', color: '#2fb7ff', deep: '#063a63', shape: 'droplet' },
  thorn: { id: 'thorn', name: 'Thorn', color: '#52d273', deep: '#0d4a24', shape: 'leaf' },
  star: { id: 'star', name: 'Star', color: '#c792ff', deep: '#3d1470', shape: 'star' },
};

export const ABILITY_TEXT = {
  surge: 'Surge: +2 if a matching suit is already in this lane.',
  shield: 'Shield: gain 3 shield against the next clash.',
  draw: 'Draw: draw a card when played.',
  drain: 'Drain: steal 1 life from your rival.',
  echo: 'Echo: +2 if this lane already holds a combo, else +1.',
};

// id, name, suit, value (2-10), energy cost (1-3), ability.
const ROWS = [
  ['cinder-imp', 'Cinder Imp', 'ember', 3, 1, 'surge'],
  ['ash-archer', 'Ash Archer', 'ember', 5, 1, 'draw'],
  ['ember-knight', 'Ember Knight', 'ember', 7, 2, 'surge'],
  ['pyre-herald', 'Pyre Herald', 'ember', 9, 3, 'drain'],
  ['tide-sprite', 'Tide Sprite', 'tide', 3, 1, 'draw'],
  ['mist-oracle', 'Mist Oracle', 'tide', 4, 1, 'echo'],
  ['wave-warden', 'Wave Warden', 'tide', 6, 2, 'shield'],
  ['brine-colossus', 'Brine Colossus', 'tide', 10, 3, 'shield'],
  ['thorn-cub', 'Thorn Cub', 'thorn', 2, 1, 'surge'],
  ['vine-trickster', 'Vine Trickster', 'thorn', 5, 1, 'echo'],
  ['briar-ranger', 'Briar Ranger', 'thorn', 6, 2, 'drain'],
  ['thorn-elder', 'Thorn Elder', 'thorn', 8, 3, 'shield'],
  ['star-moth', 'Star Moth', 'star', 4, 1, 'draw'],
  ['nova-oracle', 'Nova Oracle', 'star', 7, 2, 'echo'],
  ['comet-duelist', 'Comet Duelist', 'star', 8, 2, 'surge'],
  ['astral-wyrm', 'Astral Wyrm', 'star', 10, 3, 'drain'],
];

export const CARD_CATALOG = ROWS.map(([id, name, suit, value, cost, ability]) => ({
  id, name, suit, value, cost, ability, text: ABILITY_TEXT[ability],
}));

export function cardById(id) {
  return CARD_CATALOG.find((card) => card.id === id);
}

export function suitOf(card) {
  return SUITS[card.suit];
}

export function describeCard(card) {
  return `${SUITS[card.suit].name} ${card.value} — ${card.name} (cost ${card.cost})`;
}
