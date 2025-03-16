import React, { useState, useEffect } from 'react';

interface CardSelectorProps {
  onCardSelect: (card: string) => void;
  selectedCards: string[];
  maxSelectableCards: number;
  label: string;
  disabledCards?: string[];
}

const CardSelector: React.FC<CardSelectorProps> = ({
  onCardSelect,
  selectedCards,
  maxSelectableCards,
  label,
  disabledCards = []
}) => {
  const [selectedSuit, setSelectedSuit] = useState<string | null>(null);
  const suits = [
    { id: 'h', symbol: '♥', name: 'Hearts', color: 'text-red-600' },
    { id: 'd', symbol: '♦', name: 'Diamonds', color: 'text-red-600' },
    { id: 'c', symbol: '♣', name: 'Clubs', color: 'text-gray-800' },
    { id: 's', symbol: '♠', name: 'Spades', color: 'text-gray-800' }
  ];

  const ranks = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];

  // Create a combined list of all unavailable cards
  const [allUnavailableCards, setAllUnavailableCards] = useState<string[]>([]);

  // Update the unavailable cards list when props change
  useEffect(() => {
    setAllUnavailableCards([...selectedCards, ...disabledCards]);
  }, [selectedCards, disabledCards]);

  // Check if a card is already selected
  const isCardSelected = (rank: string, suit: string) => {
    return selectedCards.includes(rank + suit);
  };

  // Check if a card is disabled (used elsewhere)
  const isCardDisabled = (rank: string, suit: string) => {
    const card = rank + suit;
    return !isCardSelected(rank, suit) && disabledCards.includes(card);
  };

  // Check if we've reached the max selected cards
  const canSelectMore = selectedCards.length < maxSelectableCards;

  // Get suit symbol for display
  const getSuitSymbol = (suitId: string) => {
    const suit = suits.find(s => s.id === suitId);
    return suit ? suit.symbol : '';
  };

  // Handle when a rank is clicked
  const handleRankClick = (rank: string) => {
    if (!selectedSuit) return;
    
    const card = rank + selectedSuit;
    
    // If the card is disabled (used elsewhere), don't allow selection
    if (isCardDisabled(rank, selectedSuit)) {
      return;
    }
    
    if (isCardSelected(rank, selectedSuit)) {
      // If card is already selected, remove it
      onCardSelect(card);
    } else if (canSelectMore) {
      // Only add card if we haven't reached max
      onCardSelect(card);
    }
  };

  // Format a card for display - like A♥
  const formatCard = (card: string) => {
    if (card.length !== 2) return card;
    const rank = card[0];
    const suitId = card[1];
    const suitSymbol = getSuitSymbol(suitId);
    const isRedSuit = suitId === 'h' || suitId === 'd';
    
    return (
      <span className={`font-medium ${isRedSuit ? 'text-red-600' : 'text-gray-800'}`}>
        {rank}{suitSymbol}
      </span>
    );
  };

  return (
    <div className="card-selector">
      <div className="flex justify-between items-center mb-2">
        <label className="text-sm font-medium text-gray-700">{label}</label>
        
        {/* Selected cards displayed as text */}
        <div className="flex space-x-1 text-lg">
          {selectedCards.map((card, index) => (
            <div key={index} className="relative px-1 bg-gray-100 rounded">
              {formatCard(card)}
              <button 
                className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-xs"
                onClick={() => onCardSelect(card)}
                type="button"
              >
                ×
              </button>
            </div>
          ))}
          
          {/* Placeholder for cards yet to be selected */}
          {selectedCards.length < maxSelectableCards && (
            <span className="text-gray-400">
              {maxSelectableCards - selectedCards.length} card{maxSelectableCards - selectedCards.length !== 1 ? 's' : ''} left
            </span>
          )}
        </div>
      </div>
      
      {/* Suit selector - reduced size */}
      <div className="mb-2">
        <div className="flex space-x-2">
          {suits.map(suit => (
            <button
              key={suit.id}
              type="button"
              className={`w-8 h-8 rounded-md flex items-center justify-center ${
                selectedSuit === suit.id 
                  ? 'bg-blue-100 border border-blue-500' 
                  : 'bg-white border border-gray-300'
              }`}
              onClick={() => setSelectedSuit(suit.id)}
            >
              <span className={`text-lg ${suit.color}`}>{suit.symbol}</span>
            </button>
          ))}
        </div>
      </div>
      
      {/* Rank selector - only show if a suit is selected, reduced size */}
      {selectedSuit && (
        <div>
          <div className="grid grid-cols-9 gap-1">
            {ranks.map(rank => {
              const isSelected = isCardSelected(rank, selectedSuit);
              const isDisabled = (!canSelectMore && !isSelected) || isCardDisabled(rank, selectedSuit);
              
              return (
                <button
                  key={rank}
                  type="button"
                  disabled={isDisabled}
                  className={`w-7 h-7 rounded-md flex items-center justify-center text-sm font-medium 
                    ${isSelected 
                      ? 'bg-blue-500 text-white' 
                      : isDisabled
                        ? isCardDisabled(rank, selectedSuit)
                          ? 'bg-red-50 text-red-400 cursor-not-allowed' // Used elsewhere
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed' // Can't select more
                        : 'bg-white border border-gray-300 hover:bg-gray-50'
                    }`
                  }
                  onClick={() => handleRankClick(rank)}
                >
                  {rank}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default CardSelector;