import { Hand, OpponentCard } from '../types';
import { positions, tableTypes } from './cardUtils';

// In handParsingUtils.ts, add these implementations:

// Extract pot sizes from text
function extractPotSizes(text: string): { flop?: number, turn?: number, river?: number } {
    const result = {
      flop: undefined as number | undefined,
      turn: undefined as number | undefined,
      river: undefined as number | undefined
    };
    
    // Look for pot sizes on each street
    const flopPotRegex = /flop\s*(?:pot|size)?\s*(\d+)/i;
    const turnPotRegex = /turn\s*(?:pot|size)?\s*(\d+)/i;
    const riverPotRegex = /river\s*(?:pot|size)?\s*(\d+)/i;
    
    const flopMatch = text.match(flopPotRegex);
    const turnMatch = text.match(turnPotRegex);
    const riverMatch = text.match(riverPotRegex);
    
    if (flopMatch && flopMatch[1]) {
      result.flop = parseInt(flopMatch[1], 10);
    }
    
    if (turnMatch && turnMatch[1]) {
      result.turn = parseInt(turnMatch[1], 10);
    }
    
    if (riverMatch && riverMatch[1]) {
      result.river = parseInt(riverMatch[1], 10);
    }
    
    return result;
  }
  
  // Extract opponent cards from text
  function extractOpponentCards(text: string): Partial<OpponentCard>[] {
    const result: Partial<OpponentCard>[] = [];
    
    // Look for patterns like "villain shows AhKd", "BB has AhKd", etc.
    const opponentRegex = /\b(utg|mp|hj|co|btn|sb|bb|villain)\s+(?:shows|has|with|holds)\s+([2-9TJQKA][cdhs][2-9TJQKA][cdhs])/ig;
    
    let match;
    while ((match = opponentRegex.exec(text)) !== null) {
      const position = match[1].toUpperCase();
      const cards = match[2].toUpperCase();
      
      result.push({
        position,
        cards
      });
    }
    
    return result;
  }

  export function parseHandText(
    text: string
  ): Partial<Hand & { opponent_cards?: Partial<OpponentCard>[] }> {
    const parsedHand: Partial<Hand & { opponent_cards?: Partial<OpponentCard>[] }> = {
      opponent_cards: []
    };
  
  // Normalize the text for easier parsing
  const normalizedText = text.toLowerCase().replace(/\s+/g, ' ');
  
  // Extract stake information
  parsedHand.stake = extractStake(normalizedText);
  
  // Extract positions
  const positionInfo = extractPositions(normalizedText);
  parsedHand.hero_position = positionInfo.heroPosition;
  
  // Extract cards
  const cardInfo = extractCards(normalizedText);
  parsedHand.hero_cards = cardInfo.heroCards;
  parsedHand.flop_cards = cardInfo.flopCards;
  parsedHand.turn_card = cardInfo.turnCard;
  parsedHand.river_card = cardInfo.riverCard;
  
  // Extract actions
  const actionInfo = extractActions(normalizedText);
  parsedHand.action_preflop = actionInfo.preflop;
  parsedHand.action_postflop = actionInfo.flop;
  parsedHand.action_turn = actionInfo.turn;
  parsedHand.action_river = actionInfo.river;
  
  // Extract stack information
  parsedHand.effective_stack = extractEffectiveStack(normalizedText);
  
  // Extract pot sizes
  const potInfo = extractPotSizes(normalizedText);
  parsedHand.pot_flop = potInfo.flop;
  parsedHand.pot_turn = potInfo.turn;
  parsedHand.pot_river = potInfo.river;
  
  // Parse opponent information
  parsedHand.opponent_cards = extractOpponentCards(normalizedText);
  
  // Guess table type based on positions mentioned
  parsedHand.table_type = guessTableType(normalizedText);
  
  // Extract flop texture information
  parsedHand.flop_texture = extractFlopTexture(normalizedText);
  
  return parsedHand;
}

// Helper functions for specific extraction tasks
function extractStake(text: string): string {
  // Look for patterns like "1/2", "$1/$2", "1/2 NL", etc.
  const stakeRegex = /\$?(\d+\/\d+)|(\d+\/\d+)\s*(?:nl|game|cash)/i;
  const match = text.match(stakeRegex);
  return match ? match[0] : '';
}

function extractPositions(text: string): { heroPosition: string } {
  const result = { heroPosition: '' };
  
  // Look for hero position patterns
  const positionKeys = Object.keys(positions);
  for (const pos of positionKeys) {
    // Check for patterns like "hero in SB", "SB (hero)", "hero from BB"
    const posRegex = new RegExp(`hero\\s+(?:in|from|@)\\s+${pos}|${pos}\\s+(?:hero)|hero\\s+${pos}`, 'i');
    if (posRegex.test(text)) {
      result.heroPosition = pos;
      break;
    }
  }
  
  return result;
}

function extractCards(text: string): { 
  heroCards: string, 
  flopCards: string, 
  turnCard: string, 
  riverCard: string 
} {
  const result = {
    heroCards: '',
    flopCards: '',
    turnCard: '',
    riverCard: ''
  };
  
  // Extract hero cards
  // Look for patterns like "hero with AhKd", "hero (AhKd)", etc.
  const heroCardRegex = /hero\s+(?:with|has)?\s*\(?([2-9TJQKA][cdhs][2-9TJQKA][cdhs])\)?/i;
  const heroMatch = text.match(heroCardRegex);
  if (heroMatch) {
    result.heroCards = heroMatch[1].toUpperCase();
  }
  
  // Extract flop cards
  // Look for patterns like "flop: AhKdQs", "flop AhKdQs", "flop comes AhKdQs"
  const flopRegex = /flop\s*(?::|comes|is)?s*([2-9TJQKA][cdhs][2-9TJQKA][cdhs][2-9TJQKA][cdhs])/i;
  const flopMatch = text.match(flopRegex);
  if (flopMatch) {
    result.flopCards = flopMatch[1].toUpperCase();
  }
  
  // Extract turn card
  const turnRegex = /turn\s*(?::|card|is)?s*([2-9TJQKA][cdhs])/i;
  const turnMatch = text.match(turnRegex);
  if (turnMatch) {
    result.turnCard = turnMatch[1].toUpperCase();
  }
  
  // Extract river card
  const riverRegex = /river\s*(?::|card|is)?s*([2-9TJQKA][cdhs])/i;
  const riverMatch = text.match(riverRegex);
  if (riverMatch) {
    result.riverCard = riverMatch[1].toUpperCase();
  }
  
  return result;
}

// Additional helper functions would be implemented here
// Add these improvements to handParsingUtils.ts:

// Detect common poker terminologies for flop textures
function extractFlopTexture(text: string): string {
    const textureTerms = {
      'monotone': /monotone|mono|all\s+same\s+suit/i,
      'rainbow': /rainbow|rb|three\s+different\s+suits/i,
      'two-tone': /two.tone|two\s+suit/i,
      'paired': /paired|pair\s+on\s+board/i,
      'connected': /connected|connect/i,
      'ace-high': /ace.high|a.high/i,
      'king-high': /king.high|k.high/i,
      'broadway': /broadway/i,
      'low': /low\s+board|uncoordinated/i
    };
    
    for (const [texture, regex] of Object.entries(textureTerms)) {
      if (regex.test(text)) {
        return texture.charAt(0).toUpperCase() + texture.slice(1);
      }
    }
    
    // Look for specific board textures based on card descriptions
    if (/[AK].*[AK]/.test(text)) return 'Broadway';
    if (/A[cdhs]/.test(text)) return 'Ace-High';
    if (/K[cdhs]/.test(text) && !/A[cdhs]/.test(text)) return 'King-High';
    
    return '';
  }
  
  // Implement more accurate action parsing
  function extractActions(text: string) {
    const actions = {
      preflop: '',
      flop: '',
      turn: '',
      river: ''
    };
    
    // Split the text into sections by street
    const sections = text.split(/\b(flop|turn|river)\b/i);
    
    // The first section is preflop
    if (sections.length > 0) {
      actions.preflop = cleanActionText(sections[0]);
    }
    
    // Find and extract other sections
    for (let i = 1; i < sections.length; i += 2) {
      const street = sections[i].toLowerCase();
      const actionText = i + 1 < sections.length ? sections[i + 1] : '';
      
      if (street === 'flop') {
        actions.flop = cleanActionText(actionText);
      } else if (street === 'turn') {
        actions.turn = cleanActionText(actionText);
      } else if (street === 'river') {
        actions.river = cleanActionText(actionText);
      }
    }
    
    return actions;
  }
  
  // Clean up action text
  function cleanActionText(text: string): string {
    // Remove card descriptions
    let cleaned = text.replace(/\b[2-9TJQKA][cdhs]\b/g, '');
    
    // Standard formatting
    cleaned = cleaned.trim()
      .replace(/,\s*/g, ', ')
      .replace(/\s+/g, ' ');
    
    // Add comma after position indicators
    cleaned = cleaned.replace(/\b(utg|mp|co|btn|sb|bb)\s+/gi, '$1, ');
    
    // Expand common abbreviations
    const expansions = {
      'c': 'calls',
      'r': 'raises',
      'b': 'bets',
      'f': 'folds',
      'x': 'checks'
    };
    
    for (const [abbr, full] of Object.entries(expansions)) {
      cleaned = cleaned.replace(new RegExp(`\\b${abbr}\\b`, 'gi'), full);
    }
    
    return cleaned;
  }
  
  // Extract effective stack sizes
  function extractEffectiveStack(text: string): number {
    // Look for patterns like "eff 120", "effective stack 120", "eff stack 120"
    const stackRegex = /\beff(?:ective)?(?:\s+stack)?\s+(\d+)/i;
    const match = text.match(stackRegex);
    
    if (match && match[1]) {
      return parseInt(match[1], 10);
    }
    
    // If we can't find explicit eff stack, try to infer from bet sizes
    const betMatches = text.match(/bet\s+(\d+)/gi);
    if (betMatches && betMatches.length > 0) {
      // Get the largest bet as a rough estimate
      const bets = betMatches.map(m => {
        const num = m.match(/\d+/);
        return num ? parseInt(num[0], 10) : 0;
      });
      
      const maxBet = Math.max(...bets);
      return Math.max(maxBet * 2, 100); // Estimate at least twice the max bet or 100
    }
    
    return 100; // Default value
  }
  
  // Guess the table type based on positions mentioned
  function guessTableType(text: string): string {
    // Count number of different positions mentioned
    const positions = ['utg', 'utg+1', 'utg+2', 'mp', 'hj', 'co', 'btn', 'sb', 'bb'];
    const mentionedPositions = new Set();
    
    for (const pos of positions) {
      if (new RegExp('\\b' + pos + '\\b', 'i').test(text)) {
        mentionedPositions.add(pos);
      }
    }
    
    const count = mentionedPositions.size;
    
    if (count <= 2 && /heads.up|hu/i.test(text)) {
      return 'heads-up';
    } else if (count <= 6 || /6.max/i.test(text)) {
      return '6-max';
    } else {
      return 'full-ring';
    }
  }