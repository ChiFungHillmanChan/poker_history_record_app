// Create a new component: ParsedHandVisualization.tsx

import React from 'react';
import { Hand } from '../types';
import Card from './Card';
import CardsDisplay from './CardsDisplay';

interface ParsedHandVisualizationProps {
  parsedHand: Partial<Hand & { opponent_cards?: any[] }>;
}

const ParsedHandVisualization: React.FC<ParsedHandVisualizationProps> = ({ parsedHand }) => {
  if (Object.keys(parsedHand).length === 0) {
    return null;
  }

  // Helper to check if we have valid card data
  const hasCards = (cardStr?: string) => cardStr && cardStr.length >= 2;

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-medium mb-4">Parsed Hand Information</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 className="font-medium mb-2">Basic Information</h4>
          <div className="space-y-2">
            {parsedHand.stake && (
              <div>
                <span className="text-gray-600">Stake: </span>
                <span className="font-medium">{parsedHand.stake}</span>
              </div>
            )}
            
            {parsedHand.table_type && (
              <div>
                <span className="text-gray-600">Table Type: </span>
                <span className="font-medium">{parsedHand.table_type}</span>
              </div>
            )}
            
            {parsedHand.hero_position && (
              <div>
                <span className="text-gray-600">Hero Position: </span>
                <span className="font-medium">{parsedHand.hero_position}</span>
              </div>
            )}
            
            {parsedHand.effective_stack && (
              <div>
                <span className="text-gray-600">Effective Stack: </span>
                <span className="font-medium">{parsedHand.effective_stack}</span>
              </div>
            )}
          </div>
        </div>
        
        <div>
          <h4 className="font-medium mb-2">Cards</h4>
          <div className="space-y-4">
            {hasCards(parsedHand.hero_cards) && (
              <div>
                <div className="text-sm text-gray-600 mb-1">Hero Cards</div>
                <CardsDisplay cards={parsedHand.hero_cards || ''} size="sm" />
              </div>
            )}
            
            {hasCards(parsedHand.flop_cards) && (
              <div>
                <div className="text-sm text-gray-600 mb-1">Flop</div>
                <CardsDisplay cards={parsedHand.flop_cards || ''} size="sm" />
              </div>
            )}
            
            <div className="flex space-x-6">
              {hasCards(parsedHand.turn_card) && (
                <div>
                  <div className="text-sm text-gray-600 mb-1">Turn</div>
                  <CardsDisplay cards={parsedHand.turn_card || ''} size="sm" />
                </div>
              )}
              
              {hasCards(parsedHand.river_card) && (
                <div>
                  <div className="text-sm text-gray-600 mb-1">River</div>
                  <CardsDisplay cards={parsedHand.river_card || ''} size="sm" />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      
      <div className="mt-6">
        <h4 className="font-medium mb-2">Action</h4>
        <div className="space-y-3">
          {parsedHand.action_preflop && (
            <div>
              <div className="text-sm text-gray-600 mb-1">Preflop</div>
              <div className="p-2 bg-gray-50 rounded">{parsedHand.action_preflop}</div>
            </div>
          )}
          
          {parsedHand.action_postflop && (
            <div>
              <div className="text-sm text-gray-600 mb-1">Flop</div>
              <div className="p-2 bg-gray-50 rounded">{parsedHand.action_postflop}</div>
            </div>
          )}
          
          {parsedHand.action_turn && (
            <div>
              <div className="text-sm text-gray-600 mb-1">Turn</div>
              <div className="p-2 bg-gray-50 rounded">{parsedHand.action_turn}</div>
            </div>
          )}
          
          {parsedHand.action_river && (
            <div>
              <div className="text-sm text-gray-600 mb-1">River</div>
              <div className="p-2 bg-gray-50 rounded">{parsedHand.action_river}</div>
            </div>
          )}
        </div>
      </div>
      
      {parsedHand.flop_texture && (
        <div className="mt-6">
          <h4 className="font-medium mb-2">Flop Texture</h4>
          <div className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
            {parsedHand.flop_texture}
          </div>
        </div>
      )}
      
      <div className="mt-6 flex justify-end">
        <button
          type="button"
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
        >
          Use This Information
        </button>
      </div>
    </div>
  );
};

export default ParsedHandVisualization;