import { createInitialState } from './state.js';
import { initInput } from './input.js';
import { initShots } from './shots.js';
import { renderHUD, hideOverlays } from './render.js';

function init() {
  const urlParams = new URLSearchParams(window.location.search);
  const seed = parseInt(urlParams.get('seed'), 10) || 12345;

  const state = createInitialState(seed);
  window.gameState = state;

  initShots(state);
  initInput(state);

  if (state.phase === 'title') {
    showTitle();
  } else if (state.phase === 'play') {
    hideOverlays();
    renderHUD(state);
  } else if (state.phase === 'win') {
    showWin();
  } else if (state.phase === 'loss') {
    showLoss();
  } else if (state.phase === 'stalemate') {
    showStalemate();
  }
}

function showTitle() {
  document.getElementById('overlay-title').classList.remove('hidden');
}

function showWin() {
  document.getElementById('overlay-win').classList.remove('hidden');
}

function showLoss() {
  document.getElementById('overlay-loss').classList.remove('hidden');
}

function showStalemate() {
  document.getElementById('overlay-stalemate').classList.remove('hidden');
}

init();