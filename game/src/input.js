import { canAfford, playCard, resolveTrickResult, startMatch, resetForNewMatch } from './state.js';
import { pickOpponentCard } from './ai.js';
import { getSuit, SUIT_BY_ID, costOf } from './cards.js';
import { renderHand, renderTableSlot, showOverlay, hideOverlays, renderHUD, showTrickBanner, hideTrickBanner, showAbilityPop, showPreviewTip, hidePreviewTip, setCardSelected, clearSelection, renderTitleFan, renderWinStats, spawnConfetti } from './render.js';
import { toggleMute, playSnap, playChime, playThud, playFlourish, playFall } from './sound.js';

let state = null;
let animating = false;

function initInput(gameState) {
  state = gameState;
  renderTitleFan();
  if (state.phase === 'play') renderAll();

  document.getElementById('btn-play').addEventListener('click', () => beginMatch());
  document.getElementById('btn-rules').addEventListener('click', () => showOverlay('overlay-rules'));
  document.getElementById('btn-rules-close').addEventListener('click', () => showOverlay('overlay-title'));
  document.getElementById('btn-play-again-win').addEventListener('click', () => restartMatch());
  document.getElementById('btn-play-again-loss').addEventListener('click', () => restartMatch());
  document.getElementById('btn-play-again-stalemate').addEventListener('click', () => restartMatch());

  document.addEventListener('keydown', onKeyDown);
}

function beginMatch() {
  startMatch(state);
  hideOverlays();
  renderAll();
  state.p2Intent = 'Rival studies your hand';
  pickOpponentCard(state);
  renderHUD(state);
}

function restartMatch() {
  resetForNewMatch(state);
  hideOverlays();
  renderAll();
  state.p2Intent = 'Rival studies your hand';
  pickOpponentCard(state);
  renderHUD(state);
}

function onKeyDown(e) {
  if (state.phase === 'title') {
    if (e.key === 'Enter') beginMatch();
    return;
  }
  if (state.phase === 'win' || state.phase === 'loss' || state.phase === 'stalemate') {
    if (e.key === 'Enter') restartMatch();
    return;
  }
  if (state.phase !== 'play' || animating) return;

  if (e.key === 'm' || e.key === 'M') {
    toggleMute();
    return;
  }

  const handSize = state.p1.hand.length;
  if (handSize === 0) return;

  if (e.key >= '1' && e.key <= '5') {
    const idx = parseInt(e.key, 10) - 1;
    if (idx < handSize) selectCard(idx);
    return;
  }

  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    const dir = e.key === 'ArrowLeft' ? -1 : 1;
    let idx = state.selectedIndex;
    if (idx === -1) idx = dir === 1 ? 0 : handSize - 1;
    else idx = (idx + dir + handSize) % handSize;
    selectCard(idx);
    return;
  }

  if (e.key === 'Enter' || e.key === ' ') {
    if (state.selectedIndex >= 0) {
      if (state.confirmed) commitPlay();
      else confirmSelection();
    }
    return;
  }

  if (e.key === 'Escape') {
    clearSelection();
    state.selectedIndex = -1;
    state.confirmed = false;
    hidePreviewTip();
    renderHUD(state);
  }
}

function selectCard(index) {
  const card = state.p1.hand[index];
  if (!card) return;
  if (!canAfford(state, card)) {
    showPreviewTip(`Not enough energy: ${card.cost} cost, ${state.energy} available`);
    return;
  }
  state.selectedIndex = index;
  state.confirmed = false;
  setCardSelected(index);
  const suit = getSuit(card.suit);
  showPreviewTip(`${suit.name} ${card.value} · cost ${card.cost} · beats ${SUIT_BY_ID[suit.beats].name} · ${suit.ability}`);
}

function confirmSelection() {
  if (state.selectedIndex < 0) return;
  state.confirmed = true;
  const card = state.p1.hand[state.selectedIndex];
  const suit = getSuit(card.suit);
  showPreviewTip(`Confirm: ${suit.name} ${card.value} (cost ${card.cost}) — Press Enter again to play`);
}

function commitPlay() {
  if (state.selectedIndex < 0 || animating) return;
  animating = true;
  hidePreviewTip();

  const p1Card = playCard(state, 'p1', state.selectedIndex);
  if (!p1Card) { animating = false; return; }
  playSnap();

  const p2Idx = pickOpponentCard(state);
  const p2Card = playCard(state, 'p2', p2Idx);

  renderTableSlot(document.getElementById('slot-p1'), p1Card, true);
  renderTableSlot(document.getElementById('slot-p2'), p2Card, false);

  setTimeout(() => {
    const result = resolveTrickResult(state, p1Card, p2Card);
    playChime();

    let winner = null;
    if (result.winner === 'A') winner = 'p1';
    else if (result.winner === 'B') winner = 'p2';

    showTrickBanner(state.trickBanner, winner);
    if (state.abilityPop) showAbilityPop(state.abilityPop);
    if (state.lastTrick && state.lastTrick.bonus > 0) playChime();

    renderHUD(state);
    renderHand(state.p1.hand, document.getElementById('player-hand'), false, selectCard, showPreviewTip);
    renderHand(state.p2.hand, document.getElementById('opponent-hand'), true, () => {}, () => {});

    setTimeout(() => {
      hideTrickBanner();
      renderTableSlot(document.getElementById('slot-p1'), null, true);
      renderTableSlot(document.getElementById('slot-p2'), null, false);

      if (state.gameOver) {
        handleGameOver();
      } else {
        state.p2Intent = 'Rival studies your hand';
        pickOpponentCard(state);
        renderHUD(state);
        animating = false;
      }
    }, 1800);
  }, 400);
}

function handleGameOver() {
  if (state.stalemate) {
    state.phase = 'stalemate';
    renderWinStats(state, 'stalemate-stats');
    showOverlay('overlay-stalemate');
    playFall();
  } else if (state.winner === 'p1') {
    state.phase = 'win';
    renderWinStats(state, 'win-stats');
    showOverlay('overlay-win');
    spawnConfetti();
    playFlourish();
  } else {
    state.phase = 'loss';
    renderWinStats(state, 'loss-stats');
    showOverlay('overlay-loss');
    playFall();
  }
  animating = false;
}

function renderAll() {
  renderHand(state.p1.hand, document.getElementById('player-hand'), false, selectCard, showPreviewTip);
  renderHand(state.p2.hand, document.getElementById('opponent-hand'), true, () => {}, () => {});
  renderTableSlot(document.getElementById('slot-p1'), null, true);
  renderTableSlot(document.getElementById('slot-p2'), null, false);
  renderHUD(state);
}

export { initInput };