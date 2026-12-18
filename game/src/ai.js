import { getSuit, suitBeats, SUIT_BY_ID } from './cards.js';

function pickOpponentCard(state) {
  const hand = state.p2.hand;
  if (hand.length === 0) return -1;

  const p1Hand = state.p1.hand;
  const p1Life = state.p1.life;
  const p2Life = state.p2.life;
  const behind = p2Life < p1Life - 3;

  const suitCounts = {};
  for (const c of p1Hand) suitCounts[c.suit] = (suitCounts[c.suit] || 0) + 1;
  let mostLikelySuit = null;
  let maxCount = 0;
  for (const [suit, count] of Object.entries(suitCounts)) {
    if (count > maxCount) { maxCount = count; mostLikelySuit = suit; }
  }

  let bestIdx = -1;
  let bestScore = -Infinity;
  let intentText = 'Rival studies your hand';

  for (let i = 0; i < hand.length; i++) {
    const card = hand[i];
    let score = card.value * 0.5;

    if (mostLikelySuit && suitBeats(card.suit, mostLikelySuit)) {
      score += 8;
      intentText = `Rival counters your ${SUIT_BY_ID[mostLikelySuit].name}`;
    } else if (mostLikelySuit && suitBeats(mostLikelySuit, card.suit)) {
      score -= 4;
    }

    if (card.value === 9) {
      if (behind) {
        score += 2;
      } else {
        score -= 1;
        if (Math.random() < 0.3) {
          score -= 3;
          intentText = 'Rival guards low, saving the 9';
        }
      }
    }

    if (card.suit === 'moon' && behind && p1Hand.length > 0) {
      let maxVal = 0;
      for (const c of p1Hand) if (c.value > maxVal) maxVal = c.value;
      if (maxVal >= 7) {
        score += 6;
        intentText = 'Rival will strip your best card';
      }
    }

    if (card.suit === 'leaf' && !state.p2.shield) {
      score += 2;
    }

    if (card.suit === 'sun' && state.p2.life < 15) {
      score += 3;
    }

    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }

  if (bestIdx === -1) bestIdx = 0;

  const chosen = hand[bestIdx];
  if (!intentText.startsWith('Rival')) {
    if (chosen.suit === 'moon' && behind) intentText = 'Rival will strip your best card';
    else if (chosen.value >= 7) intentText = 'Rival will strike high';
    else if (chosen.suit === 'leaf') intentText = 'Rival guards low';
    else intentText = `Rival eyes your ${SUIT_BY_ID[mostLikelySuit]?.name || 'hand'}`;
  }

  state.p2CardIndex = bestIdx;
  state.p2Intent = intentText;
  return bestIdx;
}

export { pickOpponentCard };