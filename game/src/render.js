import { SUIT_BY_ID, costOf } from './cards.js';

function createCardElement(card, isOpponent = false, index = -1) {
  const suit = SUIT_BY_ID[card.suit];
  const el = document.createElement('div');
  el.className = `card suit-${card.suit}${isOpponent ? ' opp' : ''}`;
  el.dataset.index = index;
  el.dataset.suit = card.suit;
  el.dataset.value = card.value;
  el.dataset.cost = card.cost;

  const value = document.createElement('div');
  value.className = 'value';
  value.textContent = card.value;
  el.appendChild(value);

  const valueCenter = document.createElement('div');
  valueCenter.className = 'value-center';
  valueCenter.textContent = card.value;
  el.appendChild(valueCenter);

  const glyph = document.createElement('div');
  glyph.className = 'glyph';
  glyph.textContent = suit.glyph;
  el.appendChild(glyph);

  const suitName = document.createElement('div');
  suitName.className = 'suit-name';
  suitName.textContent = suit.name;
  el.appendChild(suitName);

  const cost = document.createElement('div');
  cost.className = 'cost';
  for (let i = 0; i < card.cost; i++) {
    const pip = document.createElement('div');
    pip.className = 'pip';
    cost.appendChild(pip);
  }
  el.appendChild(cost);

  return el;
}

function renderHand(hand, container, isOpponent, onClick, onHover) {
  container.innerHTML = '';
  hand.forEach((card, i) => {
    const el = createCardElement(card, isOpponent, i);
    if (!isOpponent) {
      el.addEventListener('click', () => onClick(i));
      el.addEventListener('mouseenter', () => onHover(i, card, el));
      el.addEventListener('mouseleave', () => onHover(-1, null, null));
    }
    container.appendChild(el);
  });
}

function renderTableSlot(slotEl, card, isPlayer) {
  slotEl.innerHTML = '';
  if (card) {
    const el = createCardElement(card, false);
    el.classList.add('played', 'flip');
    slotEl.appendChild(el);
  }
}

function renderHUD(state) {
  const p1Life = state.p1.life;
  const p2Life = state.p2.life;
  document.getElementById('life-fill-p1').style.width = `${(p1Life / 20) * 100}%`;
  document.getElementById('life-value-p1').textContent = p1Life;

  const lifeFillP2 = document.getElementById('life-fill-p2');
  const lifeValueP2 = document.getElementById('life-value-p2');
  if (lifeFillP2) lifeFillP2.style.width = `${(p2Life / 20) * 100}%`;
  if (lifeValueP2) lifeValueP2.textContent = p2Life;

  document.getElementById('round-badge').textContent = `Round ${state.round}`;
  document.getElementById('score-p1').textContent = `Tricks: ${state.p1.tricks}`;
  document.getElementById('score-p2').textContent = `Tricks: ${state.p2.tricks}`;

  const energyPips = document.getElementById('energy-pips');
  energyPips.innerHTML = '';
  for (let i = 0; i < 5; i++) {
    const pip = document.createElement('div');
    pip.className = `energy-pip${i < state.energy ? ' full' : ''}`;
    energyPips.appendChild(pip);
  }

  const chainBadge = document.getElementById('chain-badge');
  const chainCount = Math.max(state.p1.chainCount, state.p2.chainCount);
  if (chainCount >= 2) {
    chainBadge.textContent = `Blossom chain x${chainCount}`;
    chainBadge.classList.add('show');
  } else {
    chainBadge.classList.remove('show');
  }

  document.getElementById('intent-badge').textContent = state.p2Intent;

  updateCardAffordability(state);
}

function updateCardAffordability(state) {
  const cards = document.querySelectorAll('#player-hand .card:not(.opp)');
  cards.forEach((el, i) => {
    const card = state.p1.hand[i];
    if (!card) return;
    const affordable = card.cost <= state.energy;
    el.classList.toggle('disabled', !affordable);
    if (!affordable) {
      el.title = `Cost ${card.cost} > Energy ${state.energy}`;
    } else {
      el.title = '';
    }
  });
}

function showTrickBanner(text, winner) {
  const banner = document.getElementById('trick-banner');
  banner.textContent = text;
  banner.className = 'trick-banner show';
  if (winner === 'p1') banner.classList.add('p1');
  else if (winner === 'p2') banner.classList.add('p2');
  else banner.classList.add('draw');
}

function hideTrickBanner() {
  const banner = document.getElementById('trick-banner');
  banner.classList.remove('show', 'p1', 'p2', 'draw');
}

function showAbilityPop(pop) {
  if (!pop) return;
  const container = document.getElementById('stage');
  const el = document.createElement('div');
  el.className = `ability-pop ${pop.type}`;
  el.textContent = pop.text;
  container.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}

function showPreviewTip(text) {
  const tip = document.getElementById('preview-tip');
  tip.textContent = text;
  tip.classList.add('show');
}

function hidePreviewTip() {
  document.getElementById('preview-tip').classList.remove('show');
}

function setCardSelected(index) {
  const cards = document.querySelectorAll('#player-hand .card:not(.opp)');
  cards.forEach((el, i) => {
    el.classList.toggle('selected', i === index);
  });
}

function clearSelection() {
  document.querySelectorAll('#player-hand .card.selected').forEach(el => el.classList.remove('selected'));
}

function showOverlay(id) {
  document.querySelectorAll('.overlay').forEach(el => el.classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden');
}

function hideOverlays() {
  document.querySelectorAll('.overlay').forEach(el => el.classList.add('hidden'));
}

function renderTitleFan() {
  const fan = document.getElementById('title-fan');
  fan.innerHTML = '';
  const suits = ['sun', 'tide', 'leaf', 'moon'];
  suits.forEach(suitId => {
    const suit = SUIT_BY_ID[suitId];
    const card = { suit: suitId, value: 7, cost: costOf(7) };
    const el = createCardElement(card, false);
    el.style.width = '96px';
    el.style.height = '144px';
    el.querySelector('.value').style.fontSize = '22px';
    el.querySelector('.glyph').style.fontSize = '44px';
    el.querySelector('.suit-name').style.fontSize = '11px';
    el.querySelector('.suit-name').style.bottom = '28px';
    el.querySelector('.cost').style.top = '6px';
    el.querySelector('.cost').style.right = '8px';
    el.querySelectorAll('.pip').forEach(p => { p.style.width = '12px'; p.style.height = '12px'; });
    fan.appendChild(el);
  });
}

function renderWinStats(state, containerId) {
  const container = document.getElementById(containerId);
  container.innerHTML = '';
  const stats = [
    { label: 'Final Life', value: state.p1.life, class: 'p1' },
    { label: 'Rival Life', value: state.p2.life, class: 'p2' },
    { label: 'Tricks Won', value: state.p1.tricks, class: 'p1' },
    { label: 'Best Chain', value: state.p1.bestChain, class: 'gold' },
    { label: 'Rounds', value: state.round - 1, class: '' },
  ];
  stats.forEach(s => {
    const div = document.createElement('div');
    div.className = 'stat';
    div.innerHTML = `<span class="stat-label">${s.label}</span><span class="stat-value ${s.class}">${s.value}</span>`;
    container.appendChild(div);
  });
}

function spawnConfetti() {
  const colors = ['#e86c5a', '#4aa5a0', '#6ab06a', '#9b59b6', '#d4a843'];
  const stage = document.getElementById('stage');
  for (let i = 0; i < 40; i++) {
    const el = document.createElement('div');
    el.className = 'confetti';
    el.style.left = `${Math.random() * 1280}px`;
    el.style.background = colors[Math.floor(Math.random() * colors.length)];
    el.style.animationDelay = `${Math.random() * 0.5}s`;
    el.style.animationDuration = `${2 + Math.random() * 1.5}s`;
    stage.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  }
}

export { createCardElement, renderHand, renderTableSlot, renderHUD, showTrickBanner, hideTrickBanner, showAbilityPop, showPreviewTip, hidePreviewTip, setCardSelected, clearSelection, showOverlay, hideOverlays, renderTitleFan, renderWinStats, spawnConfetti, updateCardAffordability };