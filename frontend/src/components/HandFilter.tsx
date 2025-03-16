import React, { useState, useEffect } from 'react';
import { HandFilters } from '../types';
import { positions, tableTypes } from '../utils/cardUtils';
import { getFlopTextures } from '../services/api';
import { FlopTextureType } from './FlopTextureSelector';

interface HandFilterProps {
  onFilterChange: (filters: HandFilters) => void;
}

const HandFilter: React.FC<HandFilterProps> = ({ onFilterChange }) => {
  const [filters, setFilters] = useState<HandFilters>({
    stake: '',
    table_type: '',
    hero_position: '',
    flop_texture: '',
    min_pot_size: undefined,
  });

  const [isExpanded, setIsExpanded] = useState(false);
  const [flopTextures, setFlopTextures] = useState<FlopTextureType[]>([]);
  const [texturesLoading, setTexturesLoading] = useState(true);

  // Fetch flop textures when component mounts
  useEffect(() => {
    const fetchTextures = async () => {
      try {
        const data = await getFlopTextures();
        setFlopTextures(data);
      } catch (err) {
        console.error('Error fetching flop textures:', err);
      } finally {
        setTexturesLoading(false);
      }
    };

    fetchTextures();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    const newValue = name === 'min_pot_size' 
      ? value === '' ? undefined : parseFloat(value) 
      : value;
    
    setFilters(prev => ({
      ...prev,
      [name]: newValue,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onFilterChange(filters);
  };

  const handleReset = () => {
    const resetFilters: HandFilters = {
      stake: '',
      table_type: '',
      hero_position: '',
      flop_texture: '',
      min_pot_size: undefined,
    };
    
    setFilters(resetFilters);
    onFilterChange(resetFilters);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-4 mb-6 border border-gray-200">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">Filter Hands</h3>
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-blue-600 text-sm hover:text-blue-800"
        >
          {isExpanded ? 'Hide Filters' : 'Show Filters'}
        </button>
      </div>

      {isExpanded && (
        <form onSubmit={handleSubmit} className="mt-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="stake" className="block text-sm font-medium text-gray-700">
                Stake
              </label>
              <input
                type="text"
                id="stake"
                name="stake"
                value={filters.stake}
                onChange={handleChange}
                placeholder="e.g., £1/£2"
                className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
              />
            </div>

            <div>
              <label htmlFor="table_type" className="block text-sm font-medium text-gray-700">
                Table Type
              </label>
              <select
                id="table_type"
                name="table_type"
                value={filters.table_type}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
              >
                <option value="">All Table Types</option>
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
                value={filters.hero_position}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
              >
                <option value="">All Positions</option>
                {Object.entries(positions).map(([value, label]) => (
                  <option key={value} value={value}>
                    {value} - {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="flop_texture" className="block text-sm font-medium text-gray-700">
                Flop Texture
              </label>
              <select
                id="flop_texture"
                name="flop_texture"
                value={filters.flop_texture}
                onChange={handleChange}
                className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
                disabled={texturesLoading}
              >
                <option value="">All Flop Textures</option>
                {texturesLoading ? (
                  <option value="" disabled>Loading textures...</option>
                ) : (
                  flopTextures.map(texture => (
                    <option key={texture.id} value={texture.name}>
                      {texture.name} {!texture.is_default && '(custom)'}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label htmlFor="min_pot_size" className="block text-sm font-medium text-gray-700">
                Minimum Pot Size
              </label>
              <input
                type="number"
                id="min_pot_size"
                name="min_pot_size"
                value={filters.min_pot_size || ''}
                onChange={handleChange}
                placeholder="e.g., 100"
                className="mt-1 block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="mt-4 flex justify-end space-x-3">
            <button
              type="button"
              onClick={handleReset}
              className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Reset
            </button>
            <button
              type="submit"
              className="bg-blue-600 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Apply Filters
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default HandFilter;