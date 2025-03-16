import React from 'react';
import { Link } from 'react-router-dom';
import { Hand } from '../types';
import CardsDisplay from './CardsDisplay';
import { positions, tableTypes } from '../utils/cardUtils';
import Card from './Card';

interface HandSummaryProps {
  hand: Hand;
  showActions?: boolean;
  opponentsCards?: string[]; // Array of opponent card strings (e.g., ["AhKh", "2c2s"])
}

const HandSummary: React.FC<HandSummaryProps> = ({ hand, showActions = true, opponentsCards = [] }) => {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const getPositionDisplay = (position: string) => {
    return positions[position as keyof typeof positions] || position;
  };

  const getTableTypeDisplay = (type: string) => {
    return tableTypes[type as keyof typeof tableTypes] || type;
  };

  // Helper function to split card string into array of individual cards
  const parseCards = (cardStr: string | null): string[] => {
    if (!cardStr) return [];
    const cards = [];
    const cleanCards = cardStr.replace(/\s+/g, '');
    for (let i = 0; i < cleanCards.length; i += 2) {
      if (i + 1 < cleanCards.length) {
        cards.push(cleanCards.slice(i, i + 2));
      }
    }
    return cards;
  };

  // Parse all cards
  const heroCards = parseCards(hand.hero_cards);
  const flopCards = parseCards(hand.flop_cards || null);
  const turnCard = parseCards(hand.turn_card || null);
  const riverCard = parseCards(hand.river_card || null);

  // Check if we have any community cards (flop, turn, or river)
  const hasCommunityCards = flopCards.length > 0 || turnCard.length > 0 || riverCard.length > 0;

  return (
    <div className="bg-white rounded-lg shadow-md p-4 border border-gray-200">
      <div className="flex flex-col md:flex-row md:justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold">
            {hand.stake} - {getTableTypeDisplay(hand.table_type)}
          </h3>
          <p className="text-sm text-gray-500">
            {formatDate(hand.created_at)}
          </p>
        </div>
        <div className="mt-2 md:mt-0">
          <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
            {getPositionDisplay(hand.hero_position)}
          </span>
          <span className="ml-2 inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
            Stack: {hand.effective_stack}
          </span>
        </div>
      </div>

      <div className="mb-4">
        {/* Hero Cards Section */}
        <div className="mb-2">
          <div className="text-sm text-gray-500 mb-1">Hero Cards</div>
          <div className="flex justify-center">
            {heroCards.map((card, idx) => (
              <div key={`hero-${idx}`} className="mx-1">
                <Card card={card} size="md" />
              </div>
            ))}
          </div>
        </div>

        {/* Community Cards Section */}
        {hasCommunityCards && (
          <div className="mt-4">
            <div className="text-sm text-gray-500 mb-1">Community Cards</div>
            <div className="flex flex-wrap justify-center">
              {/* Flop Cards */}
              <div className="flex">
                {flopCards.map((card, idx) => (
                  <div key={`flop-${idx}`} className="mx-1">
                    <Card card={card} size="md" />
                  </div>
                ))}
              </div>

              {/* Turn Card - with small gap */}
              {turnCard.length > 0 && (
                <div className="flex ml-4">
                  {turnCard.map((card, idx) => (
                    <div key={`turn-${idx}`} className="mx-1">
                      <Card card={card} size="md" />
                    </div>
                  ))}
                </div>
              )}

              {/* River Card - with small gap */}
              {riverCard.length > 0 && (
                <div className="flex ml-4">
                  {riverCard.map((card, idx) => (
                    <div key={`river-${idx}`} className="mx-1">
                      <Card card={card} size="md" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
        
        {/* Opponents Cards Section */}
        {opponentsCards.length > 0 && (
          <div className="mt-4">
            <div className="text-sm text-gray-500 mb-1">Opponents Cards</div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {opponentsCards.map((opponentCardStr, opponentIdx) => {
                // Parse opponent's cards
                const oppCards = parseCards(opponentCardStr);
                
                return (
                  <div key={`opponent-${opponentIdx}`} className="border border-gray-200 rounded-md p-2">
                    <div className="text-xs text-gray-500 mb-1 text-center">
                      Opponent {opponentIdx + 1}
                    </div>
                    <div className="flex justify-center">
                      {oppCards.map((card, cardIdx) => (
                        <div key={`opp-${opponentIdx}-card-${cardIdx}`} className="mx-1">
                          <Card card={card} size="sm" />
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-gray-200 pt-3">
        <h4 className="font-medium mb-2">Action</h4>
        <div className="text-sm">
          <p className="mb-1"><strong>Preflop:</strong> {hand.action_preflop}</p>
          {hand.action_postflop && (
            <p className="mb-1"><strong>Flop:</strong> {hand.action_postflop}</p>
          )}
          {hand.flop_texture && (
            <div className="mt-2">
              <span className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                Flop Texture: {hand.flop_texture}
              </span>
            </div>
          )}
          {hand.action_turn && (
            <p className="mb-1"><strong>Turn:</strong> {hand.action_turn}</p>
          )}
          {hand.action_river && (
            <p className="mb-1"><strong>River:</strong> {hand.action_river}</p>
          )}
        </div>
      </div>

      {hand.notes && (
        <div className="border-t border-gray-200 pt-3 mt-3">
          <h4 className="font-medium mb-2">Notes</h4>
          <p className="text-sm whitespace-pre-line">{hand.notes}</p>
        </div>
      )}

      {showActions && (
        <div className="flex justify-end mt-4 pt-3 border-t border-gray-200">
          <Link
            to={`/hands/${hand.id}`}
            className="text-blue-600 hover:text-blue-800 mr-4"
          >
            View Details
          </Link>
          <Link
            to={`/hands/${hand.id}/edit`}
            className="text-green-600 hover:text-green-800"
          >
            Edit
          </Link>
        </div>
      )}
    </div>
  );
};

export default HandSummary;