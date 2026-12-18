import { createInitialState, playCard, resolveTrickResult, refillBoth } from './state.js';
import { pickOpponentCard } from './ai.js';
import { getSuit } from './cards.js';

function applyShot(state, shot) {
  switch (shot) {
    case 'title':
      state.phase = 'title';
      break;
    case 'table':
      state.phase = 'play';
      simulateTricks(state, 5, 12345);
      break;
    case 'win':
      state.phase = 'play';
      simulateToWin(state, true);
      state.phase = 'win';
      break;
    case 'loss':
      state.phase = 'play';
      simulateToWin(state, false);
      state.phase = 'loss';
      break;
  }
}

function simulateTricks(state, count, seed) {
  let trick = 0;
  while (trick < count && !state.gameOver) {
    const p1Idx = chooseCardForShot(state.p1.hand, trick);
    if (p1Idx < 0) break;
    const p1Card = playCard(state, 'p1', p1Idx);

    const p2Idx = pickOpponentCard(state);
    const p2Card = playCard(state, 'p2', p2Idx);

    resolveTrickResult(state, p1Card, p2Card);
    trick++;
  }
  state.round = Math.min(state.round, 15);
}

function chooseCardForShot(hand, trick) {
  const preferences = [
    { suit: 'sun', value: 7 },
    { suit: 'tide', value: 6 },
    { suit: 'leaf', value: 5 },
    { suit: 'moon', value: 8 },
    { suit: 'sun', value: 4 },
    { suit: 'tide', value: 9 },
    { suit: 'leaf', value: 3 },
    { suit: 'moon', value: 6 },
  ];
  const pref = preferences[trick % preferences.length];
  for (let i = 0; i < hand.length; i++) {
    if (hand[i].suit === pref.suit && hand[i].value === pref.value) return i;
  }
  for (let i = 0; i < hand.length; i++) {
    if (hand[i].suit === pref.suit) return i;
  }
  return 0;
}

function simulateToWin(state, playerWins) {
  const targetLife = playerWins ? 'p2' : 'p1';
  const attacker = playerWins ? 'p1' : 'p2';

  while (state[targetLife].life > 0 && state.round <= 15 && !state.gameOver) {
    const hand = state[attacker].hand;
    let bestIdx = 0;
    let bestVal = -1;
    for (let i = 0; i < hand.length; i++) {
      if (hand[i].value > bestVal) { bestVal = hand[i].value; bestIdx = i; }
    }
    const attCard = playCard(state, attacker, bestIdx);

    const defIdx = pickOpponentCard(state);
    const defCard = playCard(state, attacker === 'p1' ? 'p2' : 'p1', defIdx);

    resolveTrickResult(state, attCard, defCard);
  }
}

export function initShots(state) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {
    applyShot(state, shot);
  }
}