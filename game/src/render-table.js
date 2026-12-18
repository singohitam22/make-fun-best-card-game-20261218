// render-table.js — the whole table as HTML: life totals, both face-up hands,
// Kaelith's declared intent, the three lanes with live combo labels, and the
// title / victory / defeat overlays. Rebuilt from state after every action.

import { SUITS, describeCard } from './card-catalog.js';
import { scoreLane } from './combo-scoring.js';
import { confettiHtml } from './clash-animations.js';
import { CONTROLS_HINT } from './keyboard-mouse-input.js';
import { escapeHtml, handCardHtml, laneCardHtml, suitIconHtml } from './render-cards.js';
import { intentCard } from './rival-brain.js';
import { CYCLE_LEGEND } from './suit-cycle.js';

function lifeBarHtml(duelist, side) {
  const pct = Math.max(0, Math.min(100, (duelist.life / 20) * 100));
  const shield = duelist.shield > 0 ? `<span class="shield-badge">🛡 ${duelist.shield}</span>` : '';
  return `<div class="life-block ${side}">
    <span class="life-name">${side === 'player' ? 'YOU' : 'KAELITH'}</span>
    <span class="life-total">${Math.max(0, duelist.life)} ♥</span>${shield}
    <span class="life-bar"><span style="width:${pct}%"></span></span>
  </div>`;
}

function energyHtml(duelist) {
  let pips = '';
  for (let i = 0; i < duelist.maxEnergy; i += 1) {
    pips += `<span class="energy-pip${i < duelist.energy ? ' lit' : ''}"></span>`;
  }
  return `<span class="energy" title="Energy">${pips}<b>${duelist.energy}/${duelist.maxEnergy}</b></span>`;
}

function rivalHandHtml(state) {
  const cards = state.rival.hand.map((card) => handCardHtml(card, {
    small: true,
    intent: state.intent && card.uid === state.intent.uid,
  })).join('');
  return `<section class="hand-row rival-hand">
    <div class="hand-label">RIVAL HAND<br><span>deck ${state.rival.deck.length}</span></div>
    <div class="hand-cards">${cards}</div>${energyHtml(state.rival)}
  </section>`;
}

function intentBannerHtml(state) {
  const card = intentCard(state);
  if (!card) return '<div class="intent-banner quiet">Kaelith studies the lanes…</div>';
  const laneName = state.lanes[state.intent.laneIndex].name;
  return `<div class="intent-banner">⚠ RIVAL INTENT: <b>${escapeHtml(describeCard(card))}</b>`
    + ` → <b>${laneName}</b> <span>— counter its suit or outscore the lane!</span></div>`;
}

function laneHtml(state, lane, laneIndex) {
  const mine = scoreLane(lane.player, lane.rival);
  const theirs = scoreLane(lane.rival, lane.player);
  const selected = state.player.hand[state.selectedIndex];
  const playable = selected && selected.cost <= state.player.energy && !state.busy;
  const classes = ['lane'];
  if (playable) classes.push('playable');
  if (state.laneCursor === laneIndex) classes.push('cursor');
  if (state.clashLanes.includes(laneIndex)) classes.push('clashing');
  const comboLabels = [...mine.labels.map((l) => `<span class="combo mine">${l}</span>`),
    ...theirs.labels.map((l) => `<span class="combo theirs">${l}</span>`)].join('');
  const floaters = state.floaters.filter((f) => f.laneIndex === laneIndex)
    .map((f) => `<span class="floater ${f.kind} ${f.side}">${f.text}</span>`).join('');
  return `<section class="${classes.join(' ')}" data-action="play-lane" data-lane="${laneIndex}">
    <div class="lane-cards rival-side">${lane.rival.map((c) => laneCardHtml(c, 'rival')).join('') || '<span class="empty-slot">—</span>'}</div>
    <div class="lane-score"><span class="score theirs">${theirs.total}</span>
      <span class="lane-title">${lane.name}</span>
      <span class="score mine">${mine.total}</span></div>
    <div class="combo-row">${comboLabels || '<span class="combo-none">pair suits for SURGE +3</span>'}</div>
    <div class="lane-cards player-side">${lane.player.map((c) => laneCardHtml(c, 'player')).join('') || '<span class="empty-slot">click to play here</span>'}</div>
    ${floaters}</section>`;
}

function playerHandHtml(state) {
  const cards = state.player.hand.map((card, index) => handCardHtml(card, {
    clickable: true,
    index,
    keyHint: index + 1,
    selected: index === state.selectedIndex,
    affordable: card.cost <= state.player.energy,
  })).join('');
  return `<section class="hand-row player-hand">
    <div class="hand-label">YOUR HAND<br><span>deck ${state.player.deck.length}</span></div>
    <div class="hand-cards">${cards}</div>
    <div class="turn-controls">${energyHtml(state.player)}
      <button class="end-turn" data-action="end-turn" ${state.busy ? 'disabled' : ''}>END TURN ⏎</button>
    </div></section>`;
}

export function tableHtml(state) {
  return `<div class="table">
    <header class="top-bar">${lifeBarHtml(state.player, 'player')}
      <div class="round-block"><span class="game-name">EMBERFALL DUELS</span>
      <span class="round-label">ROUND ${state.round}</span></div>
      ${lifeBarHtml(state.rival, 'rival')}
      <button class="icon-btn" data-action="toggle-help" title="Help (H)">?</button>
      <button class="icon-btn" data-action="toggle-mute" title="Mute (M)">${state.muted ? '🔇' : '🔊'}</button>
    </header>
    ${rivalHandHtml(state)}
    ${intentBannerHtml(state)}
    <main class="lanes">${state.lanes.map((lane, i) => laneHtml(state, lane, i)).join('')}</main>
    ${playerHandHtml(state)}
    <footer class="table-footer"><span class="legend">${CYCLE_LEGEND}</span>
      <span class="log">${escapeHtml(state.log)}</span>
      <span class="controls-hint">${CONTROLS_HINT}</span></footer>
  </div>`;
}

function suitLegendHtml() {
  return Object.values(SUITS).map((suit) => (
    `<div class="legend-suit" style="--suit:${suit.color}">${suitIconHtml(suit.id, 'suit-icon legend-icon')}`
    + `<b>${suit.name}</b></div>`
  )).join('');
}

function howToHtml() {
  return `<div class="how-to">
    <p><b>Goal:</b> drive Kaelith from 20 ♥ to 0 before she does the same to you.</p>
    <p><b>Each round:</b> spend energy to play cards into 3 lanes, then End Turn.
    Kaelith plays her declared <b>intent</b> card — you always see it coming.</p>
    <p><b>Clash:</b> higher lane total wins; the loser takes the difference as damage.</p>
    <p><b>Combos:</b> matching suits = <b>SURGE +3</b> · three values in a row = <b>CHAIN +4</b>
    · winning the suit cycle = <b>ADVANTAGE +2</b>. Star is wild.</p>
    <p class="cycle-line">${CYCLE_LEGEND}</p>
    <p class="controls-line">${CONTROLS_HINT}</p>
  </div>`;
}

export function titleHtml() {
  return `<div class="overlay title-screen">
    <div class="title-flames">${suitIconHtml('ember', 'suit-icon title-icon')}${suitIconHtml('star', 'suit-icon title-icon')}${suitIconHtml('tide', 'suit-icon title-icon')}</div>
    <h1>EMBERFALL<br>DUELS</h1>
    <p class="tagline">A lane-duel card game against Kaelith, the Ash Rival — who always shows her next card.</p>
    <div class="legend-row">${suitLegendHtml()}</div>
    ${howToHtml()}
    <button class="big-btn" data-action="start">▶ START DUEL</button>
  </div>`;
}

function statsHtml(state) {
  const s = state.stats;
  return `<div class="final-stats">
    <div><b>${state.round}</b><span>rounds</span></div>
    <div><b>${Math.max(0, state.player.life)} ♥</b><span>your life</span></div>
    <div><b>${Math.max(0, state.rival.life)} ♥</b><span>rival life</span></div>
    <div><b>${s.cardsPlayed}</b><span>cards played</span></div>
    <div><b>${s.damageDealt}</b><span>damage dealt</span></div>
    <div><b>${s.combos}</b><span>combos landed</span></div>
    <div><b>${s.bestLane}</b><span>best lane</span></div>
  </div>`;
}

export function victoryHtml(state) {
  return `<div class="overlay victory-screen">${confettiHtml()}
    <div class="end-icon">${suitIconHtml('star', 'suit-icon end-suit')}</div>
    <h1 class="victory-title">VICTORY!</h1>
    <p class="tagline">Kaelith's braziers gutter out. The lanes are yours, duelist.</p>
    ${statsHtml(state)}
    <button class="big-btn" data-action="restart">▶ PLAY AGAIN</button>
  </div>`;
}

export function defeatHtml(state) {
  return `<div class="overlay defeat-screen">
    <div class="end-icon rival-portrait">${suitIconHtml('ember', 'suit-icon end-suit')}</div>
    <h1 class="defeat-title">DEFEAT</h1>
    <p class="tagline">Kaelith, the Ash Rival, collects your cards. "Read my intent," she says. "Then counter it."</p>
    ${statsHtml(state)}
    <button class="big-btn" data-action="restart">▶ TRY AGAIN</button>
  </div>`;
}

export function helpHtml() {
  return `<div class="overlay help-screen"><h2>HOW TO PLAY</h2>
    <div class="legend-row">${suitLegendHtml()}</div>${howToHtml()}
    <button class="big-btn" data-action="toggle-help">CLOSE (H)</button></div>`;
}

export function renderApp(root, state) {
  let html = tableHtml(state);
  if (state.screen === 'title') html += titleHtml();
  else if (state.screen === 'victory') html += victoryHtml(state);
  else if (state.screen === 'defeat') html += defeatHtml(state);
  if (state.helpOpen) html += helpHtml();
  root.innerHTML = html;
}
