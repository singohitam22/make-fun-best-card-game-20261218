// main.js — Emberfall Duels in motion: owns the state, plays cards into lanes,
// runs Kaelith's declared intent, resolves the clash, and handles win/loss.
// Deterministic ?shot=cover|title|victory|defeat states render real game screens
// for screenshots; ?seed= picks the shuffle.

import { cardById } from './card-catalog.js';
import { scoreLane, clashDamage } from './combo-scoring.js';
import { instantiateCard, drawCards } from './deck-builder.js';
import { beginRound, createDuel, duelOutcome } from './duel-state.js';
import { attachInput } from './keyboard-mouse-input.js';
import { renderApp } from './render-table.js';
import { chooseExtraPlay, chooseIntent, intentCard, RIVAL_TAUNTS } from './rival-brain.js';
import { playSound, unlockAudio } from './sound-effects.js';
import { suitsMatchForSurge } from './suit-cycle.js';

const root = document.getElementById('app');
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 7);
let state = createDuel(seed);

function render() {
  renderApp(root, state);
}

function namedCard(id, bonus = 0) {
  const card = instantiateCard(cardById(id));
  card.bonus = bonus;
  return card;
}

// A hand-picked mid-duel table: both hands face-up, a SURGE already formed,
// Kaelith's intent declared — the cover screenshot and a fair picture of play.
function presetCoverState() {
  state.screen = 'duel';
  state.round = 4;
  state.player.life = 18;
  state.rival.life = 14;
  state.player.energy = 3;
  state.player.maxEnergy = 5;
  state.rival.energy = 5;
  state.rival.maxEnergy = 5;
  state.player.hand = ['tide-sprite', 'wave-warden', 'comet-duelist', 'thorn-elder', 'ash-archer'].map((id) => namedCard(id));
  state.rival.hand = ['ember-knight', 'mist-oracle', 'briar-ranger', 'star-moth', 'pyre-herald'].map((id) => namedCard(id));
  state.lanes[0].player = [namedCard('thorn-cub')];
  state.lanes[0].rival = [namedCard('tide-sprite')];
  state.lanes[1].player = [namedCard('ember-knight'), namedCard('cinder-imp', 2)];
  state.lanes[1].rival = [namedCard('vine-trickster')];
  state.lanes[2].player = [namedCard('nova-oracle')];
  state.lanes[2].rival = [namedCard('wave-warden')];
  state.intent = { uid: state.rival.hand[0].uid, laneIndex: 1 };
  state.selectedIndex = 2;
  state.laneCursor = 1;
  state.log = 'SURGE in the Middle Lane — counter her intent or commit?';
  state.stats = { cardsPlayed: 11, damageDealt: 9, damageTaken: 5, combos: 3, bestLane: 15 };
}

function presetEndState(screen) {
  presetCoverState();
  state.screen = screen;
  state.selectedIndex = -1;
  if (screen === 'victory') {
    state.rival.life = 0;
    state.player.life = 9;
    state.round = 7;
    state.stats = { cardsPlayed: 19, damageDealt: 23, damageTaken: 11, combos: 6, bestLane: 17 };
  } else {
    state.player.life = 0;
    state.rival.life = 6;
    state.round = 8;
    state.stats = { cardsPlayed: 21, damageDealt: 14, damageTaken: 24, combos: 4, bestLane: 14 };
  }
}

// Play one card from a hand into a lane, firing its ability on the way in.
function playCardToLane(side, card, laneIndex) {
  const duelist = state[side];
  const rival = side === 'player' ? state.rival : state.player;
  const lane = state.lanes[laneIndex];
  const laneCards = lane[side];
  duelist.hand = duelist.hand.filter((held) => held.uid !== card.uid);
  duelist.energy = Math.max(0, duelist.energy - card.cost);
  if (card.ability === 'surge' && laneCards.some((held) => suitsMatchForSurge(held.suit, card.suit))) {
    card.bonus += 2;
  } else if (card.ability === 'echo') {
    const combo = scoreLane(laneCards, lane[side === 'player' ? 'rival' : 'player']);
    card.bonus += combo.labels.length > 0 ? 2 : 1;
  } else if (card.ability === 'shield') {
    duelist.shield += 3;
  } else if (card.ability === 'draw') {
    drawCards(duelist, 1, state.random);
  } else if (card.ability === 'drain') {
    rival.life -= 1;
    duelist.life = Math.min(20, duelist.life + 1);
  }
  laneCards.push(card);
  if (side === 'player') state.stats.cardsPlayed += 1;
  return card;
}

function applyDamage(side, amount, laneIndex) {
  const duelist = state[side];
  const absorbed = Math.min(duelist.shield, amount);
  duelist.shield -= absorbed;
  const dealt = amount - absorbed;
  duelist.life -= dealt;
  state.floaters.push({
    id: `${side}-${laneIndex}-${Date.now()}`,
    side, laneIndex, text: dealt > 0 ? `-${dealt}` : 'BLOCKED', kind: dealt > 0 ? 'damage' : 'blocked',
  });
  if (side === 'rival') state.stats.damageDealt += dealt;
  else state.stats.damageTaken += dealt;
  return dealt;
}

// All three lanes clash at once; the loser of each lane takes the difference.
function resolveClash() {
  const notes = [];
  state.clashLanes = [0, 1, 2];
  state.lanes.forEach((lane, laneIndex) => {
    const mine = scoreLane(lane.player, lane.rival);
    const theirs = scoreLane(lane.rival, lane.player);
    state.stats.bestLane = Math.max(state.stats.bestLane, mine.total);
    if (mine.labels.length > 0) state.stats.combos += 1;
    if (mine.total > theirs.total) {
      const dealt = applyDamage('rival', clashDamage(mine.total, theirs.total), laneIndex);
      notes.push(`${lane.name}: you win ${mine.total}-${theirs.total}, Kaelith -${dealt} ♥`);
    } else if (theirs.total > mine.total) {
      const dealt = applyDamage('player', clashDamage(theirs.total, mine.total), laneIndex);
      notes.push(`${lane.name}: Kaelith wins ${theirs.total}-${mine.total}, you -${dealt} ♥`);
    } else if (mine.total > 0) {
      notes.push(`${lane.name}: tied ${mine.total}-${theirs.total}`);
    }
    state.player.discard.push(...lane.player.splice(0));
    state.rival.discard.push(...lane.rival.splice(0));
  });
  state.log = notes.join(' · ') || 'An empty clash. The braziers hiss.';
  playSound.clash(state.muted);
}

function finishIfDuelOver() {
  const outcome = duelOutcome(state);
  if (!outcome) return false;
  state.screen = outcome;
  state.busy = false;
  if (outcome === 'victory') playSound.victory(state.muted);
  else playSound.defeat(state.muted);
  render();
  return true;
}

const actions = {
  selectCard(index) {
    unlockAudio(state.muted);
    if (state.screen !== 'duel' || state.busy) return;
    if (index < 0 || index >= state.player.hand.length) return;
    state.selectedIndex = state.selectedIndex === index ? -1 : index;
    playSound.select(state.muted);
    render();
  },
  moveLaneCursor(delta) {
    state.laneCursor = (state.laneCursor + delta + 3) % 3;
    render();
  },
  playSelectedToLane(laneIndex) {
    unlockAudio(state.muted);
    if (state.screen !== 'duel' || state.busy) return;
    const lane = laneIndex === null ? state.laneCursor : laneIndex;
    state.laneCursor = lane;
    const card = state.player.hand[state.selectedIndex];
    if (!card) { render(); return; }
    if (card.cost > state.player.energy) {
      state.log = `${card.name} costs ${card.cost} energy — you have ${state.player.energy}.`;
      playSound.hurt(state.muted);
      render();
      return;
    }
    playCardToLane('player', card, lane);
    state.selectedIndex = -1;
    state.log = `You play ${card.name} into the ${state.lanes[lane].name}.`;
    playSound.place(state.muted);
    if (!finishIfDuelOver()) render();
  },
  endTurn() {
    unlockAudio(state.muted);
    if (state.screen !== 'duel' || state.busy) return;
    state.busy = true;
    state.selectedIndex = -1;
    const declared = intentCard(state);
    if (declared) {
      playCardToLane('rival', declared, state.intent.laneIndex);
      state.log = `Kaelith plays her intent: ${declared.name} → ${state.lanes[state.intent.laneIndex].name}.`;
      playSound.place(state.muted);
    }
    render();
    window.setTimeout(() => {
      const extra = chooseExtraPlay(state);
      if (extra) {
        const card = state.rival.hand.find((held) => held.uid === extra.uid);
        if (card) playCardToLane('rival', card, extra.laneIndex);
      }
      render();
      window.setTimeout(() => {
        resolveClash();
        render();
        window.setTimeout(() => {
          if (finishIfDuelOver()) return;
          state.round += 1;
          beginRound(state);
          state.intent = chooseIntent(state);
          state.busy = false;
          if (state.round % 3 === 0) state.log = RIVAL_TAUNTS[(state.round / 3 - 1) % RIVAL_TAUNTS.length];
          render();
        }, 900);
      }, 650);
    }, 650);
  },
  endTurnOrStart() {
    if (state.screen === 'duel') actions.endTurn();
    else actions.startDuel();
  },
  startDuel() {
    unlockAudio(state.muted);
    if (state.screen === 'duel') return;
    state = createDuel(seed + Math.floor(Math.random() * 100000));
    state.screen = 'duel';
    beginRound(state);
    state.intent = chooseIntent(state);
    state.log = 'Round 1. Kaelith declares her intent — counter it, or take a lane she ignores.';
    render();
  },
  restart() {
    state.screen = 'title';
    actions.startDuel();
  },
  toggleHelp() {
    state.helpOpen = !state.helpOpen;
    render();
  },
  toggleMute() {
    state.muted = !state.muted;
    render();
  },
};

attachInput(root, actions);

// Screenshot states: real screens, pre-set and settled, animations still visible.
const shot = params.get('shot');
if (shot === 'cover') presetCoverState();
else if (shot === 'victory' || shot === 'defeat') presetEndState(shot);
else if (shot === 'title') state.screen = 'title';
render();
