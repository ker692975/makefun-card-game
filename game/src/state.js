import { createDeck, shuffle, drawCards, mulberry32, resolveTrick, getSuit, costOf, SUIT_BY_ID } from './cards.js';

function createInitialState(seed = 12345) {
  const rng = mulberry32(seed);
  const deck = shuffle(createDeck(), rng);
  const p1Hand = drawCards(deck, 5);
  const p2Hand = drawCards(deck, 5);

  return {
    rng,
    seed,
    deck,
    discard: [],
    p1: { life: 20, hand: p1Hand, shield: false, tricks: 0, chainSuit: null, chainCount: 0, bestChain: 0 },
    p2: { life: 20, hand: p2Hand, shield: false, tricks: 0, chainSuit: null, chainCount: 0, bestChain: 0 },
    energy: 3,
    maxEnergy: 3,
    bankedEnergy: 0,
    round: 1,
    phase: 'title',
    selectedIndex: -1,
    confirmed: false,
    p2CardIndex: -1,
    p2Intent: 'Rival studies your hand',
    lastTrick: null,
    trickBanner: '',
    abilityPop: null,
    gameOver: false,
    winner: null,
    stalemate: false,
  };
}

function refillHand(state, player) {
  const hand = state[player].hand;
  while (hand.length < 5 && (state.deck.length > 0 || state.discard.length > 0)) {
    if (state.deck.length === 0) {
      state.deck = shuffle(state.discard, state.rng);
      state.discard = [];
    }
    hand.push(state.deck.shift());
  }
}

function refillBoth(state) {
  refillHand(state, 'p1');
  refillHand(state, 'p2');
}

function canAfford(state, card) {
  return card.cost <= state.energy;
}

function playCard(state, player, cardIndex) {
  const p = state[player];
  if (cardIndex < 0 || cardIndex >= p.hand.length) return null;
  const card = p.hand[cardIndex];
  if (player === 'p1' && !canAfford(state, card)) return null;
  p.hand.splice(cardIndex, 1);
  if (player === 'p1') state.energy -= card.cost;
  return card;
}

function applyDamage(state, targetPlayer, amount) {
  const target = state[targetPlayer];
  if (target.shield) {
    target.shield = false;
    return { blocked: true, damage: 0 };
  }
  const dmg = Math.max(1, amount);
  target.life = Math.max(0, target.life - dmg);
  return { blocked: false, damage: dmg };
}

function applyAbility(state, winnerPlayer, loserPlayer, card) {
  const suit = getSuit(card.suit);
  const winner = state[winnerPlayer];
  const loser = state[loserPlayer];
  let pop = null;

  if (suit.id === 'sun') {
    winner.life = Math.min(20, winner.life + 2);
    pop = { type: 'sun', text: 'Sun heals +2 life' };
  } else if (suit.id === 'tide') {
    if (state.deck.length === 0 && state.discard.length > 0) {
      state.deck = shuffle(state.discard, state.rng);
      state.discard = [];
    }
    if (state.deck.length > 0) {
      winner.hand.push(state.deck.shift());
      pop = { type: 'tide', text: 'Tide draws +1 card' };
    }
  } else if (suit.id === 'leaf') {
    winner.shield = true;
    pop = { type: 'leaf', text: 'Leaf grants a shield' };
  } else if (suit.id === 'moon') {
    if (loser.hand.length > 0) {
      let maxIdx = 0;
      for (let i = 1; i < loser.hand.length; i++) {
        if (loser.hand[i].value > loser.hand[maxIdx].value) maxIdx = i;
      }
      const discarded = loser.hand.splice(maxIdx, 1)[0];
      state.discard.push(discarded);
      pop = { type: 'moon', text: `Moon strips ${SUIT_BY_ID[discarded.suit].name} ${discarded.value}` };
    }
  }
  return pop;
}

function updateChain(state, winnerPlayer, card) {
  const winner = state[winnerPlayer];
  if (winner.chainSuit === card.suit) {
    winner.chainCount++;
  } else {
    winner.chainSuit = card.suit;
    winner.chainCount = 1;
  }
  if (winner.chainCount > winner.bestChain) winner.bestChain = winner.chainCount;
  return winner.chainCount;
}

function chainBonus(chainCount) {
  if (chainCount >= 3) return 4;
  if (chainCount >= 2) return 2;
  return 0;
}

function resolveTrickResult(state, card1, card2) {
  const result = resolveTrick(card1, card2);
  let winnerPlayer = null;
  let loserPlayer = null;
  let winnerCard = null;
  let loserCard = null;
  let damage = 0;
  let abilityPop = null;
  let chainCount = 0;

  if (result.winner === 'A') {
    winnerPlayer = 'p1';
    loserPlayer = 'p2';
    winnerCard = card1;
    loserCard = card2;
  } else if (result.winner === 'B') {
    winnerPlayer = 'p2';
    loserPlayer = 'p1';
    winnerCard = card2;
    loserCard = card1;
  }

  if (winnerPlayer) {
    state[winnerPlayer].tricks++;
    chainCount = updateChain(state, winnerPlayer, winnerCard);
    const bonus = chainBonus(chainCount);
    const baseDamage = Math.abs(card1.value - card2.value);
    damage = Math.max(1, baseDamage) + bonus;
    const dmgResult = applyDamage(state, loserPlayer, damage);
    abilityPop = applyAbility(state, winnerPlayer, loserPlayer, winnerCard);
    state.discard.push(winnerCard, loserCard);
  } else {
    const dmg1 = applyDamage(state, 'p1', 1);
    const dmg2 = applyDamage(state, 'p2', 1);
    damage = 1;
    state.discard.push(card1, card2);
    state.p1.chainSuit = null;
    state.p1.chainCount = 0;
    state.p2.chainSuit = null;
    state.p2.chainCount = 0;
  }

  refillBoth(state);
  state.round++;
  state.energy = Math.min(5, state.maxEnergy + state.bankedEnergy);
  state.bankedEnergy = Math.max(0, state.energy - state.maxEnergy);
  state.maxEnergy = 3;
  state.selectedIndex = -1;
  state.confirmed = false;
  state.p2CardIndex = -1;
  state.lastTrick = { winner: result.winner, card1, card2, reason: result.reason, damage, chainCount, bonus: chainBonus(chainCount) };
  state.trickBanner = buildBannerText(result, chainCount, chainBonus(chainCount));
  state.abilityPop = abilityPop;

  checkGameOver(state);
  return result;
}

function buildBannerText(result, chainCount, bonus) {
  if (result.winner === 'draw') return 'Draw — both take 1 damage';
  const suitName = getSuit(result.winner === 'A' ? 'sun' : 'tide').name;
  let text = result.reason + ' — you take the trick';
  if (result.winner === 'B') text = result.reason + ' — rival takes the trick';
  if (chainCount >= 2) text += `, Blossom chain x${chainCount} (+${bonus} dmg)`;
  return text;
}

function checkGameOver(state) {
  if (state.p1.life <= 0 || state.p2.life <= 0) {
    state.gameOver = true;
    state.winner = state.p1.life > state.p2.life ? 'p1' : 'p2';
    state.phase = state.winner === 'p1' ? 'win' : 'loss';
    return true;
  }
  if (state.round > 15) {
    state.gameOver = true;
    state.stalemate = true;
    state.phase = 'stalemate';
    return true;
  }
  return false;
}

function startMatch(state) {
  Object.assign(state, createInitialState(state.seed));
  state.phase = 'play';
}

function resetForNewMatch(state) {
  const seed = state.seed;
  Object.assign(state, createInitialState(seed));
  state.phase = 'play';
}

export { createInitialState, playCard, resolveTrickResult, refillHand, refillBoth, canAfford, applyDamage, applyAbility, updateChain, chainBonus, checkGameOver, startMatch, resetForNewMatch, getSuit };