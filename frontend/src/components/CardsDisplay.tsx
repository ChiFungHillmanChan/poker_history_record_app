import React from 'react';
import Card from './Card';

interface CardsDisplayProps {
  cards: string;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

const CardsDisplay: React.FC<CardsDisplayProps> = ({ 
  cards,
  size = 'md',
  label
}) => {
  if (!cards) {
    return null;
  }

  // Clean up the card string and split into individual cards
  const cleanCards = cards.replace(/\s+/g, '');
  const cardArray = [];
  
  for (let i = 0; i < cleanCards.length; i += 2) {
    if (i + 1 < cleanCards.length) {
      cardArray.push(cleanCards.slice(i, i + 2));
    }
  }

  return (
    <div className="flex flex-col items-center">
      {label && (
        <div className="text-sm text-gray-500 mb-1">{label}</div>
      )}
      <div className="flex space-x-2">
        {cardArray.map((card, index) => (
          <Card key={index} card={card} size={size} />
        ))}
      </div>
    </div>
  );
};

export default CardsDisplay;