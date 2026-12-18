// keyboard-mouse-input.js — every control in one place.
// Mouse: click a hand card, then click a lane. Keys: 1-5 select, arrows pick a
// lane, Enter plays, Space/E ends the turn, R restarts, M mutes, H shows help.

export function attachInput(root, actions) {
  root.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    const { action, index, lane } = target.dataset;
    if (action === 'select-card') actions.selectCard(Number(index));
    else if (action === 'play-lane') actions.playSelectedToLane(Number(lane));
    else if (action === 'end-turn') actions.endTurn();
    else if (action === 'start') actions.startDuel();
    else if (action === 'restart') actions.restart();
    else if (action === 'toggle-help') actions.toggleHelp();
    else if (action === 'toggle-mute') actions.toggleMute();
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '5') actions.selectCard(Number(key) - 1);
    else if (key === 'arrowleft') { event.preventDefault(); actions.moveLaneCursor(-1); }
    else if (key === 'arrowright') { event.preventDefault(); actions.moveLaneCursor(1); }
    else if (key === 'enter') actions.playSelectedToLane(null);
    else if (key === ' ' || key === 'e') { event.preventDefault(); actions.endTurnOrStart(); }
    else if (key === 'r') actions.restart();
    else if (key === 'm') actions.toggleMute();
    else if (key === 'h') actions.toggleHelp();
  });
}

export const CONTROLS_HINT = 'Click card → click lane · Keys 1-5 select · ←/→ lane · Enter play · Space end turn · H help · M mute · R restart';
