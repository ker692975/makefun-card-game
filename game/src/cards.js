const SUITS = [
  { id: 'sun', name: 'Sun', color: '#e86c5a', colorDark: '#c8503e', glyph: '☀', beats: 'leaf', ability: 'heal 2 life on win' },
  { id: 'tide', name: 'Tide', color: '#4aa5a0', colorDark: '#388883', glyph: '∼', beats: 'moon', ability: 'draw 1 extra card on win' },
  { id: 'leaf', name: 'Leaf', color: '#6ab06a', colorDark: '#509050', glyph: '♣', beats: 'tide', ability: 'gain shield (blocks next damage) on win' },
  { id: 'moon', name: 'Moon', color: '#9b59b6', colorDark: '#7d3f98', glyph: '☾', beats: 'sun', ability: 'opponent discards highest card on win' },
];

const SUIT_BY_ID = Object.fromEntries(SUITS.map(s => [s.id, s]));

function costOf(value) {
  if (value <= 3) return 1;
  if (value <= 6) return 2;
  return 3;
}

function createDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (let v = 1; v <= 9; v++) {
      deck.push({ suit: suit.id, value: v, cost: costOf(v) });
    }
  }
  return deck;
}

function mulberry32(seed) {
  let t = seed >>> 0;
  return function() {
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle(deck, rng) {
  const a = deck.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function drawCards(deck, count) {
  const drawn = deck.splice(0, count);
  if (deck.length === 0) return drawn;
  return drawn;
}

function getSuit(id) {
  return SUIT_BY_ID[id];
}

function suitBeats(a, b) {
  const sa = SUIT_BY_ID[a];
  const sb = SUIT_BY_ID[b];
  if (!sa || !sb) return false;
  return sa.beats === sb.id;
}

function resolveTrick(cardA, cardB) {
  const suitA = cardA.suit;
  const suitB = cardB.suit;
  const valA = cardA.value;
  const valB = cardB.value;

  if (suitA === suitB) {
    if (valA === valB) return { winner: 'draw', reason: 'Same suit, equal value' };
    return valA > valB ? { winner: 'A', reason: `Higher ${SUIT_BY_ID[suitA].name} wins` } : { winner: 'B', reason: `Higher ${SUIT_BY_ID[suitB].name} wins` };
  }

  if (suitBeats(suitA, suitB)) return { winner: 'A', reason: `${SUIT_BY_ID[suitA].name} outshines ${SUIT_BY_ID[suitB].name}` };
  if (suitBeats(suitB, suitA)) return { winner: 'B', reason: `${SUIT_BY_ID[suitB].name} outshines ${SUIT_BY_ID[suitA].name}` };

  if (valA === valB) return { winner: 'draw', reason: 'No cycle edge, equal value' };
  return valA > valB ? { winner: 'A', reason: `Higher value wins` } : { winner: 'B', reason: `Higher value wins` };
}

export { SUITS, SUIT_BY_ID, costOf, createDeck, mulberry32, shuffle, drawCards, getSuit, suitBeats, resolveTrick };