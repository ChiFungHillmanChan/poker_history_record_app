import React from 'react';
import { parseCard, getCardDisplay } from '../utils/cardUtils';

interface CardProps {
  card: string;
  size?: 'sm' | 'md' | 'lg';
}

const Card: React.FC<CardProps> = ({ card, size = 'md' }) => {
  try {
    const parsedCard = parseCard(card);
    const cardDisplay = getCardDisplay(parsedCard);
    
    const sizeClasses = {
      sm: 'w-10 h-14',
      md: 'w-16 h-20',
      lg: 'w-20 h-28',
    };
    
    const fontSizes = {
      sm: 'text-lg',
      md: 'text-xl',
      lg: 'text-2xl',
    };
    
    return (
      <div 
        className={`relative ${sizeClasses[size]} bg-white rounded-lg shadow-md border border-gray-300 flex flex-col items-center justify-center overflow-hidden`}
        title={cardDisplay.displayName}
      >
        <div className={`absolute top-1 left-1 ${fontSizes[size]} font-bold ${cardDisplay.color}`}>
          {parsedCard.rank}
        </div>
        <div className={`text-2xl ${cardDisplay.color}`}>
          {cardDisplay.suitSymbol}
        </div>
        <div className={`absolute bottom-1 right-1 ${fontSizes[size]} font-bold ${cardDisplay.color} rotate-180`}>
          {parsedCard.rank}
        </div>
      </div>
    );
  } catch (error) {
    // Fallback for invalid card strings
    return (
      <div className={`bg-gray-200 rounded-lg shadow flex items-center justify-center ${
        size === 'sm' ? 'w-10 h-14 text-sm' : size === 'md' ? 'w-16 h-20' : 'w-20 h-28 text-lg'
      }`}>
        {card}
      </div>
    );
  }
};

export default Card;