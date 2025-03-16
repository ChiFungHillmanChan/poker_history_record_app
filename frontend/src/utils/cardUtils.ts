export type Suit = 'h' | 'd' | 'c' | 's';
export type Rank = 'A' | 'K' | 'Q' | 'J' | 'T' | '9' | '8' | '7' | '6' | '5' | '4' | '3' | '2';
export type Card = `${Rank}${Suit}`;

export const suits = {
  h: { symbol: '♥', name: 'hearts', color: 'text-poker-red' },
  d: { symbol: '♦', name: 'diamonds', color: 'text-poker-red' },
  c: { symbol: '♣', name: 'clubs', color: 'text-poker-black' },
  s: { symbol: '♠', name: 'spades', color: 'text-poker-black' }
};

export const ranks = {
  A: { name: 'Ace', value: 14 },
  K: { name: 'King', value: 13 },
  Q: { name: 'Queen', value: 12 },
  J: { name: 'Jack', value: 11 },
  T: { name: 'Ten', value: 10 },
  '9': { name: 'Nine', value: 9 },
  '8': { name: 'Eight', value: 8 },
  '7': { name: 'Seven', value: 7 },
  '6': { name: 'Six', value: 6 },
  '5': { name: 'Five', value: 5 },
  '4': { name: 'Four', value: 4 },
  '3': { name: 'Three', value: 3 },
  '2': { name: 'Two', value: 2 }
};

export const parseCard = (cardString: string): { rank: Rank; suit: Suit } => {
  if (cardString.length !== 2) {
    throw new Error(`Invalid card: ${cardString}. Must be 2 characters.`);
  }
  
  const rank = cardString[0].toUpperCase() as Rank;
  const suit = cardString[1].toLowerCase() as Suit;
  
  if (!ranks[rank]) {
    throw new Error(`Invalid rank: ${rank}`);
  }
  
  if (!suits[suit]) {
    throw new Error(`Invalid suit: ${suit}`);
  }
  
  return { rank, suit };
};

export const parseCards = (cardsString: string): Array<{ rank: Rank; suit: Suit }> => {
  const cleanString = cardsString.replace(/\s+/g, '');
  
  if (cleanString.length % 2 !== 0) {
    throw new Error('Invalid card string length. Each card must be 2 characters.');
  }
  
  const cards = [];
  
  for (let i = 0; i < cleanString.length; i += 2) {
    const cardString = cleanString.slice(i, i + 2);
    cards.push(parseCard(cardString));
  }
  
  return cards;
};

export const getCardDisplay = (card: { rank: Rank; suit: Suit }) => {
  const { rank, suit } = card;
  const suitInfo = suits[suit];
  
  return {
    rank,
    rankName: ranks[rank].name,
    suit,
    suitName: suitInfo.name,
    suitSymbol: suitInfo.symbol,
    color: suitInfo.color,
    displayName: `${ranks[rank].name} of ${suitInfo.name}`,
    shortDisplay: `${rank}${suitInfo.symbol}`
  };
};

export const getCardsDescription = (cardsString: string): string => {
  try {
    const cards = parseCards(cardsString);
    return cards.map(card => getCardDisplay(card).displayName).join(', ');
  } catch (error) {
    return cardsString;
  }
};

export const positions = {
  UTG: 'Under the Gun',
  MP: 'Middle Position',
  HJ: 'Hijack',
  CO: 'Cut-off',
  BTN: 'Button',
  SB: 'Small Blind',
  BB: 'Big Blind'
};

export type TableType = '6-max' | 'full-ring' | 'heads-up';

export const tableTypes = {
  '6-max': '6-Max (6 players)',
  'full-ring': 'Full Ring (9 players)',
  'heads-up': 'Heads-Up (2 players)'
};