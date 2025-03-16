import React from 'react';
import CardSelector from './CardSelector';

interface OpponentsSectionProps {
  opponentsData: Array<{ position: string; cards: string }>;
  opponentCardsArrays: Record<number, string[]>;
  currentPositions: Record<string, string>;
  errors: Record<string, string>;
  handleOpponentPositionChange: (opponentIndex: number, position: string) => void;
  handleOpponentCardSelect: (opponentIndex: number, card: string) => void;
  handleAddOpponent: () => void;
  handleRemoveOpponent: (opponentIndex: number) => void;
  getDisabledCardsForEntity: (entityCards: string[]) => string[];
  maxOpponents: number;
}

const OpponentsSection: React.FC<OpponentsSectionProps> = ({
  opponentsData,
  opponentCardsArrays,
  currentPositions,
  errors,
  handleOpponentPositionChange,
  handleOpponentCardSelect,
  handleAddOpponent,
  handleRemoveOpponent,
  getDisabledCardsForEntity,
  maxOpponents
}) => {
  return (
    <div className="bg-white p-4 rounded-lg shadow-md">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-lg font-medium">Opponents Cards</h3>
        {(opponentsData.length < maxOpponents) && (
          <button
            type="button"
            onClick={handleAddOpponent}
            className="bg-blue-100 text-blue-600 px-2 py-1 text-sm rounded-md hover:bg-blue-200 transition-colors"
          >
            Add Opponent
          </button>
        )}
      </div>
      
      {opponentsData.length > 0 ? (
        <div className="space-y-3">
          {opponentsData.map((opponent, index) => (
            <div key={index} className="p-3 border border-gray-200 rounded-lg bg-gray-50">
              <div className="flex justify-between items-center mb-2">
                <h4 className="font-medium text-sm">Opponent {index + 1}</h4>
                <button
                  type="button"
                  onClick={() => handleRemoveOpponent(index)}
                  className="text-red-600 hover:text-red-800 text-sm"
                >
                  Remove
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    Position
                  </label>
                  <select
                    value={opponent.position}
                    onChange={(e) => handleOpponentPositionChange(index, e.target.value)}
                    className={`block w-full text-sm rounded-md border ${
                      errors[`opponent_${index}_position`] ? 'border-red-500' : 'border-gray-300'
                    } py-1 px-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500`}
                  >
                    <option value="">Select Position</option>
                    {Object.entries(currentPositions).map(([value, label]) => (
                      <option key={value} value={value}>
                        {value} - {label}
                      </option>
                    ))}
                  </select>
                  {errors[`opponent_${index}_position`] && (
                    <p className="mt-1 text-xs text-red-600">{errors[`opponent_${index}_position`]}</p>
                  )}
                </div>
                
                <div>
                  <CardSelector
                    label="Cards"
                    onCardSelect={(card) => handleOpponentCardSelect(index, card)}
                    selectedCards={opponentCardsArrays[index] || []}
                    maxSelectableCards={2}
                    disabledCards={getDisabledCardsForEntity(opponentCardsArrays[index] || [])}
                  />
                  {errors[`opponent_${index}_cards`] && (
                    <p className="mt-1 text-xs text-red-600">{errors[`opponent_${index}_cards`]}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500 italic text-sm">No opponents added yet.</p>
      )}
    </div>
  );
};

export default OpponentsSection;