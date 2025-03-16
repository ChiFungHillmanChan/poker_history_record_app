import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { HandCreateForm, Hand } from '../types';
import { positions, tableTypes } from '../utils/cardUtils';
import { createHand, updateHand } from '../services/api';
import CardSelector from './CardSelector';
import CardsDisplay from './CardsDisplay';
import OpponentsSection from './OpponentsSelection';
import FlopTextureSelector, { FlopTextureType } from './FlopTextureSelector';

// Extended types for opponent cards
interface OpponentCard {
  position: string;
  cards: string;
}

interface ExtendedHandCreateForm extends HandCreateForm {
  opponent_cards?: OpponentCard[];
  flop_texture?: string;
  flop_texture_ids?: number[];
}

interface HandFormProps {
  initialData?: Hand & { opponent_cards?: OpponentCard[] };
  isEditing?: boolean;
}

const HandForm: React.FC<HandFormProps> = ({ initialData, isEditing = false }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<ExtendedHandCreateForm>({
    stake: '',
    table_type: '6-max',
    hero_position: 'BTN',
    effective_stack: 100,
    hero_cards: '',
    action_preflop: '',
    pot_flop: undefined,
    flop_cards: '',
    action_postflop: '',
    pot_turn: undefined,
    turn_card: '',
    action_turn: '',
    pot_river: undefined,
    river_card: '',
    action_river: '',
    notes: '',
    flop_texture: initialData?.flop_texture || '',
    flop_texture_ids: initialData?.flop_texture_ids || [],
    opponent_cards: []
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Track all selected cards to prevent duplicates
  const [allSelectedCards, setAllSelectedCards] = useState<string[]>([]);

  // Split card strings into arrays for the CardSelector
  const [heroCardsArray, setHeroCardsArray] = useState<string[]>([]);
  const [flopCardsArray, setFlopCardsArray] = useState<string[]>([]);
  const [turnCardArray, setTurnCardArray] = useState<string[]>([]);
  const [riverCardArray, setRiverCardArray] = useState<string[]>([]);
  
  // Track opponent cards arrays (for each opponent)
  const [opponentCardsArrays, setOpponentCardsArrays] = useState<Record<number, string[]>>({});

  const [flopTextures, setFlopTextures] = useState<FlopTextureType[]>([]);

  // Maximum number of opponents allowed
  const MAX_OPPONENTS = 4;

  // Position options based on table type
  const getPositionOptions = (tableType: string): Record<string, string> => {
    if (tableType === 'heads-up') {
      return { 'BTN': 'Button', 'BB': 'Big Blind' };
    } 
    else if (tableType === '6-max') {
      return {
        'UTG': 'Under the Gun',
        'HJ': 'Hijack',
        'CO': 'Cutoff',
        'BTN': 'Button',
        'SB': 'Small Blind',
        'BB': 'Big Blind'
      };
    } 
    else { // 9-max
      return {
        'UTG': 'Under the Gun',
        'UTG+1': 'Under the Gun +1',
        'UTG+2': 'Under the Gun +2',
        'LJ': 'Lojack',
        'HJ': 'Hijack',
        'CO': 'Cutoff',
        'BTN': 'Button',
        'SB': 'Small Blind',
        'BB': 'Big Blind'
      };
    }
  };

  // Parse initial card strings into arrays
  useEffect(() => {
    if (initialData) {
      const initialFormData: ExtendedHandCreateForm = {
        stake: initialData.stake || '',
        table_type: initialData.table_type || '6-max',
        hero_position: initialData.hero_position || 'BTN',
        effective_stack: initialData.effective_stack || 100,
        hero_cards: initialData.hero_cards || '',
        action_preflop: initialData.action_preflop || '',
        pot_flop: initialData.pot_flop,
        flop_cards: initialData.flop_cards || '',
        action_postflop: initialData.action_postflop || '',
        pot_turn: initialData.pot_turn,
        turn_card: initialData.turn_card || '',
        action_turn: initialData.action_turn || '',
        pot_river: initialData.pot_river,
        river_card: initialData.river_card || '',
        action_river: initialData.action_river || '',
        notes: initialData.notes || '',
        flop_texture: initialData?.flop_texture || '',
        flop_texture_ids: initialData?.flop_texture_ids || [],
        opponent_cards: initialData.opponent_cards || []
      };
      
      // Clean up any odd data formats that might have come from parsing
      if (typeof initialFormData.effective_stack !== 'number') {
        initialFormData.effective_stack = parseFloat(initialFormData.effective_stack as any) || 100;
      }
      
      setFormData(initialFormData);
      
      // Log what was parsed (for debugging)
      if (process.env.NODE_ENV === 'development') {
        console.log('Initialized form with data:', initialFormData);
      }
    }
  }, [initialData]);

  // Update all card arrays when formData changes
  useEffect(() => {
    // Parse hero cards
    const heroCards = [];
    const heroCardsStr = formData.hero_cards || '';
    for (let i = 0; i < heroCardsStr.length; i += 2) {
      if (i + 1 < heroCardsStr.length) {
        heroCards.push(heroCardsStr.slice(i, i + 2));
      }
    }
    setHeroCardsArray(heroCards);

    // Parse flop cards
    const flopCards = [];
    const flopCardsStr = formData.flop_cards || '';
    for (let i = 0; i < flopCardsStr.length; i += 2) {
      if (i + 1 < flopCardsStr.length) {
        flopCards.push(flopCardsStr.slice(i, i + 2));
      }
    }
    setFlopCardsArray(flopCards);

    // Parse turn card
    const turnCard = formData.turn_card ? [formData.turn_card] : [];
    setTurnCardArray(turnCard);

    // Parse river card
    const riverCard = formData.river_card ? [formData.river_card] : [];
    setRiverCardArray(riverCard);

    // Parse opponent cards
    const opponentCards: Record<number, string[]> = {};
    formData.opponent_cards?.forEach((opponent, index) => {
      const cards = [];
      const cardsStr = opponent.cards || '';
      for (let i = 0; i < cardsStr.length; i += 2) {
        if (i + 1 < cardsStr.length) {
          cards.push(cardsStr.slice(i, i + 2));
        }
      }
      opponentCards[index] = cards;
    });
    setOpponentCardsArrays(opponentCards);

    // Combine all selected cards
    const allCards = [
      ...heroCards,
      ...flopCards,
      ...turnCard,
      ...riverCard,
      ...Object.values(opponentCards).flat()
    ];
    setAllSelectedCards(allCards);
  }, [formData]);

  // Set default hero position when table type changes
  useEffect(() => {
    const positionOptions = getPositionOptions(formData.table_type);
    const validPositions = Object.keys(positionOptions);
    
    // If current position is not valid for this table type, reset to a default
    if (!validPositions.includes(formData.hero_position)) {
      setFormData(prev => ({
        ...prev,
        hero_position: validPositions[0]
      }));
    }
  }, [formData.table_type]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.stake) newErrors.stake = 'Stake is required';
    if (!formData.hero_cards || formData.hero_cards.length < 4) newErrors.hero_cards = 'Two hero cards are required';
    if (!formData.action_preflop) newErrors.action_preflop = 'Preflop action is required';

    // Validate flop cards if provided
    if (formData.flop_cards && formData.flop_cards.length !== 6) {
      newErrors.flop_cards = 'Flop must have exactly 3 cards';
    }
    
    // Validate turn card if provided
    if (formData.turn_card && formData.turn_card.length !== 2) {
      newErrors.turn_card = 'Turn must have exactly 1 card';
    }
    
    // Validate river card if provided
    if (formData.river_card && formData.river_card.length !== 2) {
      newErrors.river_card = 'River must have exactly 1 card';
    }

    // Validate opponent cards
    formData.opponent_cards?.forEach((opponent, index) => {
      if (opponent.cards && opponent.cards.length !== 4) {
        newErrors[`opponent_${index}_cards`] = 'Opponent must have exactly 2 cards';
      }
      if (!opponent.position) {
        newErrors[`opponent_${index}_position`] = 'Opponent position is required';
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: name.includes('stack') || name.includes('pot') ? parseFloat(value) || 0 : value
    }));
  };

  // Handle hero card selection/deselection
  const handleHeroCardSelect = (card: string) => {
    const cardIndex = heroCardsArray.indexOf(card);
    let newHeroCards: string[];
    
    if (cardIndex >= 0) {
      // Card is already selected, remove it
      newHeroCards = heroCardsArray.filter(c => c !== card);
    } else {
      // Add card if we have less than 2
      if (heroCardsArray.length < 2) {
        newHeroCards = [...heroCardsArray, card];
      } else {
        return; // Already have 2 cards
      }
    }
    
    setFormData(prev => ({
      ...prev,
      hero_cards: newHeroCards.join('')
    }));
  };

  // Handle flop card selection/deselection
  const handleFlopCardSelect = (card: string) => {
    const cardIndex = flopCardsArray.indexOf(card);
    let newFlopCards: string[];
    
    if (cardIndex >= 0) {
      // Card is already selected, remove it
      newFlopCards = flopCardsArray.filter(c => c !== card);
    } else {
      // Add card if we have less than 3
      if (flopCardsArray.length < 3) {
        newFlopCards = [...flopCardsArray, card];
      } else {
        return; // Already have 3 cards
      }
    }
    
    setFormData(prev => ({
      ...prev,
      flop_cards: newFlopCards.join('')
    }));
  };

  // Handle turn card selection/deselection
  const handleTurnCardSelect = (card: string) => {
    if (turnCardArray.includes(card)) {
      // Remove card
      setFormData(prev => ({
        ...prev,
        turn_card: ''
      }));
    } else {
      // Set card
      setFormData(prev => ({
        ...prev,
        turn_card: card
      }));
    }
  };

  // Handle river card selection/deselection
  const handleRiverCardSelect = (card: string) => {
    if (riverCardArray.includes(card)) {
      // Remove card
      setFormData(prev => ({
        ...prev,
        river_card: ''
      }));
    } else {
      // Set card
      setFormData(prev => ({
        ...prev,
        river_card: card
      }));
    }
  };

  // Handle opponent card selection/deselection
  const handleOpponentCardSelect = (opponentIndex: number, card: string) => {
    const currentCards = opponentCardsArrays[opponentIndex] || [];
    const cardIndex = currentCards.indexOf(card);
    let newCards: string[];
    
    if (cardIndex >= 0) {
      // Card is already selected, remove it
      newCards = currentCards.filter(c => c !== card);
    } else {
      // Add card if we have less than 2
      if (currentCards.length < 2) {
        newCards = [...currentCards, card];
      } else {
        return; // Already have 2 cards
      }
    }
    
    // Update the opponent's cards in the form data
    setFormData(prev => {
      const newOpponentCards = [...(prev.opponent_cards || [])];
      
      // Ensure this opponent exists in the array
      if (!newOpponentCards[opponentIndex]) {
        newOpponentCards[opponentIndex] = { position: '', cards: '' };
      }
      
      // Update the cards
      newOpponentCards[opponentIndex] = {
        ...newOpponentCards[opponentIndex],
        cards: newCards.join('')
      };
      
      return {
        ...prev,
        opponent_cards: newOpponentCards
      };
    });
  };

  // Handle opponent position change
  const handleOpponentPositionChange = (opponentIndex: number, position: string) => {
    setFormData(prev => {
      const newOpponentCards = [...(prev.opponent_cards || [])];
      
      // Ensure this opponent exists in the array
      if (!newOpponentCards[opponentIndex]) {
        newOpponentCards[opponentIndex] = { position: '', cards: '' };
      }
      
      // Update the position
      newOpponentCards[opponentIndex] = {
        ...newOpponentCards[opponentIndex],
        position: position
      };
      
      return {
        ...prev,
        opponent_cards: newOpponentCards
      };
    });
  };

  const handleFlopTextureChange = (value: string | number[]) => {
    if (typeof value === 'string') {
      setFormData(prev => ({
        ...prev,
        flop_texture: value
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        flop_texture_ids: value
      }));
    }
  };
  // Add a new opponent
  const handleAddOpponent = () => {
    if (!formData.opponent_cards || formData.opponent_cards.length < MAX_OPPONENTS) {
      setFormData(prev => ({
        ...prev,
        opponent_cards: [...(prev.opponent_cards || []), { position: '', cards: '' }]
      }));
    }
  };

  // Remove an opponent
  const handleRemoveOpponent = (opponentIndex: number) => {
    setFormData(prev => {
      const newOpponentCards = [...(prev.opponent_cards || [])];
      newOpponentCards.splice(opponentIndex, 1);
      
      return {
        ...prev,
        opponent_cards: newOpponentCards
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      if (isEditing && initialData) {
        await updateHand(initialData.id, formData);
        navigate(`/hands/${initialData.id}`);
      } else {
        const newHand = await createHand(formData);
        navigate(`/hands/${newHand.id}`);
      }
    } catch (error) {
      console.error('Error saving hand:', error);
      setErrors({ form: 'Failed to save hand. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Get current table positions based on selected table type
  const currentPositions = getPositionOptions(formData.table_type);

  // Calculate all cards that are already used by other entities
  const getDisabledCardsForEntity = (entityCards: string[]) => {
    return allSelectedCards.filter(card => !entityCards.includes(card));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errors.form && (
        <div className="bg-red-50 p-4 rounded-md">
          <p className="text-red-800">{errors.form}</p>
        </div>
      )}
      
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-medium mb-4">Basic Information</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="stake" className="block text-sm font-medium text-gray-700">
              Stake (e.g., £1/£2)
            </label>
            <input
              type="text"
              id="stake"
              name="stake"
              value={formData.stake}
              onChange={handleChange}
              className={`mt-1 block w-full rounded-md border ${
                errors.stake ? 'border-red-500' : 'border-gray-300'
              } py-2 px-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500`}
            />
            {errors.stake && <p className="mt-1 text-sm text-red-600">{errors.stake}</p>}
          </div>
          
          <div>
            <label htmlFor="table_type" className="block text-sm font-medium text-gray-700">
              Table Type
            </label>
            <select
              id="table_type"
              name="table_type"
              value={formData.table_type}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
            >
              {Object.entries(tableTypes).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label htmlFor="hero_position" className="block text-sm font-medium text-gray-700">
              Hero Position
            </label>
            <select
              id="hero_position"
              name="hero_position"
              value={formData.hero_position}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
            >
              {Object.entries(currentPositions).map(([value, label]) => (
                <option key={value} value={value}>
                  {value} - {label}
                </option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="mt-4">
          <label htmlFor="effective_stack" className="block text-sm font-medium text-gray-700">
            Effective Stack
          </label>
          <input
            type="number"
            id="effective_stack"
            name="effective_stack"
            value={formData.effective_stack}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          />
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-medium mb-4">Hero Cards & Preflop</h3>
        
        <div className="mb-6">
          <CardSelector
            label="Select Your Two Hole Cards"
            onCardSelect={handleHeroCardSelect}
            selectedCards={heroCardsArray}
            maxSelectableCards={2}
            disabledCards={getDisabledCardsForEntity(heroCardsArray)}
          />
          {errors.hero_cards && <p className="mt-1 text-sm text-red-600">{errors.hero_cards}</p>}
        </div>
        
        <div className="mt-4">
          <label htmlFor="action_preflop" className="block text-sm font-medium text-gray-700">
            Preflop Action
          </label>
          <textarea
            id="action_preflop"
            name="action_preflop"
            rows={2}
            value={formData.action_preflop}
            onChange={handleChange}
            placeholder="Example: UTG open £15, BTN calls"
            className={`mt-1 block w-full rounded-md border ${
              errors.action_preflop ? 'border-red-500' : 'border-gray-300'
            } py-2 px-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500`}
          />
          {errors.action_preflop && <p className="mt-1 text-sm text-red-600">{errors.action_preflop}</p>}
        </div>
      </div>
      
      {/* Opponents Cards Section */}
      <OpponentsSection 
        opponentsData={formData.opponent_cards || []}
        opponentCardsArrays={opponentCardsArrays}
        currentPositions={currentPositions}
        errors={errors}
        handleOpponentPositionChange={handleOpponentPositionChange}
        handleOpponentCardSelect={handleOpponentCardSelect}
        handleAddOpponent={handleAddOpponent}
        handleRemoveOpponent={handleRemoveOpponent}
        getDisabledCardsForEntity={getDisabledCardsForEntity}
        maxOpponents={MAX_OPPONENTS}
      />
      
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-medium mb-4">Flop</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="pot_flop" className="block text-sm font-medium text-gray-700">
              Pot Size Going to Flop
            </label>
            <input
              type="number"
              id="pot_flop"
              name="pot_flop"
              value={formData.pot_flop || ''}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
            />
          </div>
          
          <div>
            <CardSelector
              label="Select Three Flop Cards"
              onCardSelect={handleFlopCardSelect}
              selectedCards={flopCardsArray}
              maxSelectableCards={3}
              disabledCards={getDisabledCardsForEntity(flopCardsArray)}
            />
            {errors.flop_cards && <p className="mt-1 text-sm text-red-600">{errors.flop_cards}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Flop Texture
            </label>
            <FlopTextureSelector
              value={formData.flop_texture}
              values={formData.flop_texture_ids}
              onChange={handleFlopTextureChange}
            />
          </div>
        </div>
        
        <div className="mt-4">
          <label htmlFor="action_postflop" className="block text-sm font-medium text-gray-700">
            Flop Action
          </label>
          <textarea
            id="action_postflop"
            name="action_postflop"
            rows={2}
            value={formData.action_postflop}
            onChange={handleChange}
            placeholder="Example: UTG checks, BTN bets £115, UTG folds"
            className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          />
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-medium mb-4">Turn</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="pot_turn" className="block text-sm font-medium text-gray-700">
              Pot Size Going to Turn
            </label>
            <input
              type="number"
              id="pot_turn"
              name="pot_turn"
              value={formData.pot_turn || ''}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
            />
          </div>
          
          <div>
            <CardSelector
              label="Select Turn Card"
              onCardSelect={handleTurnCardSelect}
              selectedCards={turnCardArray}
              maxSelectableCards={1}
              disabledCards={getDisabledCardsForEntity(turnCardArray)}
            />
            {errors.turn_card && <p className="mt-1 text-sm text-red-600">{errors.turn_card}</p>}
          </div>
        </div>
        
        <div className="mt-4">
          <label htmlFor="action_turn" className="block text-sm font-medium text-gray-700">
            Turn Action
          </label>
          <textarea
            id="action_turn"
            name="action_turn"
            rows={2}
            value={formData.action_turn}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          />
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-medium mb-4">River</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="pot_river" className="block text-sm font-medium text-gray-700">
              Pot Size Going to River
            </label>
            <input
              type="number"
              id="pot_river"
              name="pot_river"
              value={formData.pot_river || ''}
              onChange={handleChange}
              className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
            />
          </div>
          
          <div>
            <CardSelector
              label="Select River Card"
              onCardSelect={handleRiverCardSelect}
              selectedCards={riverCardArray}
              maxSelectableCards={1}
              disabledCards={getDisabledCardsForEntity(riverCardArray)}
            />
            {errors.river_card && <p className="mt-1 text-sm text-red-600">{errors.river_card}</p>}
          </div>
        </div>
        
        <div className="mt-4">
          <label htmlFor="action_river" className="block text-sm font-medium text-gray-700">
            River Action
          </label>
          <textarea
            id="action_river"
            name="action_river"
            rows={2}
            value={formData.action_river}
            onChange={handleChange}
            className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          />
        </div>
      </div>
      
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-lg font-medium mb-4">Notes</h3>
        
        <div>
          <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
            Hand Notes (private)
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={4}
            value={formData.notes}
            onChange={handleChange}
            placeholder="Your private notes about this hand..."
            className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          />
        </div>
      </div>
      
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mr-3 bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-blue-600 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          {isSubmitting
            ? 'Saving...'
            : isEditing
              ? 'Update Hand'
              : 'Save Hand'}
        </button>
      </div>
    </form>
  );
};

export default HandForm;