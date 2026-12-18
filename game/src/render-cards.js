// render-cards.js — one card, drawn big and readable: huge value, a suit icon that
// differs by shape as well as colour, energy cost pips, name and ability text.

import { SUITS } from './card-catalog.js';

const SUIT_PATHS = {
  flame: 'M50 4 C62 26 84 38 84 62 A34 34 0 1 1 16 62 C16 42 34 30 40 14 C46 26 52 30 56 34 C54 22 52 12 50 4 Z',
  droplet: 'M50 4 C58 24 82 44 82 66 A32 32 0 1 1 18 66 C18 44 42 24 50 4 Z',
  leaf: 'M86 14 C50 16 22 34 16 78 C14 88 20 90 28 86 C66 70 84 48 86 14 Z M24 80 C40 58 58 40 78 26',
  star: 'M50 4 L61 38 L97 38 L68 59 L79 94 L50 72 L21 94 L32 59 L3 38 L39 38 Z',
};

export function suitIconHtml(suitId, className = 'suit-icon') {
  const suit = SUITS[suitId];
  return `<svg class="${className}" viewBox="0 0 100 100" aria-hidden="true">`
    + `<path d="${SUIT_PATHS[suit.shape]}" fill="${suit.color}" stroke="rgba(0,0,0,.35)" stroke-width="3"/></svg>`;
}

export function costPipsHtml(cost) {
  let pips = '';
  for (let i = 0; i < 3; i += 1) pips += `<span class="pip${i < cost ? ' lit' : ''}"></span>`;
  return `<span class="cost-pips" title="Energy cost ${cost}">${pips}</span>`;
}

export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}

// A full hand card. `options`: selected, affordable, intent (rival's declared card),
// small (rival hand), index for the click handler and the 1-5 key hint.
export function handCardHtml(card, options = {}) {
  const suit = SUITS[card.suit];
  const classes = ['card', `suit-${card.suit}`];
  if (options.small) classes.push('card-small');
  if (options.selected) classes.push('selected');
  if (options.intent) classes.push('intent-card');
  if (options.affordable === false) classes.push('unaffordable');
  const action = options.clickable ? ` data-action="select-card" data-index="${options.index}"` : '';
  const keyHint = options.keyHint ? `<span class="key-hint">${options.keyHint}</span>` : '';
  const bonus = card.bonus ? `<span class="card-bonus">+${card.bonus}</span>` : '';
  return `<article class="${classes.join(' ')}" style="--suit:${suit.color};--suit-deep:${suit.deep}"${action}>`
    + `<header><span class="card-value">${card.value}</span>${suitIconHtml(card.suit)}${costPipsHtml(card.cost)}</header>`
    + `<div class="card-art">${suitIconHtml(card.suit, 'suit-icon big')}</div>`
    + `<h3>${escapeHtml(card.name)}</h3>`
    + `<p class="card-suit-name">${suit.name} · cost ${card.cost}</p>`
    + `<p class="card-text">${escapeHtml(card.text)}</p>${bonus}${keyHint}</article>`;
}

// A compact card sitting in a lane: value and suit stay huge, name stays legible.
export function laneCardHtml(card, side) {
  const suit = SUITS[card.suit];
  const bonus = card.bonus ? `<span class="card-bonus">+${card.bonus}</span>` : '';
  return `<article class="lane-card suit-${card.suit} ${side}" style="--suit:${suit.color};--suit-deep:${suit.deep}">`
    + `<span class="lane-value">${card.value}</span>${suitIconHtml(card.suit, 'suit-icon lane-icon')}`
    + `<span class="lane-name">${escapeHtml(card.name)}</span>${bonus}</article>`;
}
