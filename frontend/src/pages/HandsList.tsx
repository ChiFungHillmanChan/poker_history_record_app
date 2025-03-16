import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Hand, HandFilters } from '../types';
import { getHands } from '../services/api';
import HandSummary from '../components/HandSummary';
import HandFilter from '../components/HandFilter';

const HandsList: React.FC = () => {
  const [hands, setHands] = useState<Hand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentFilters, setCurrentFilters] = useState<HandFilters>({});

  useEffect(() => {
    const fetchHands = async () => {
      setLoading(true);
      setError(null);
      
      try {
        const fetchedHands = await getHands(currentFilters);
        setHands(fetchedHands);
      } catch (err) {
        console.error('Error fetching hands:', err);
        setError('Failed to load hands. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchHands();
  }, [currentFilters]);

  const handleFilterChange = (filters: HandFilters) => {
    setCurrentFilters(filters);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">My Poker Hands</h1>
        <Link
          to="/hands/new"
          className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
        >
          Record New Hand
        </Link>
      </div>

      <HandFilter onFilterChange={handleFilterChange} />

      {loading ? (
        <div className="text-center py-8">
          <p className="text-gray-500">Loading hands...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 p-4 rounded-md mb-6">
          <p className="text-red-800">{error}</p>
        </div>
      ) : hands.length === 0 ? (
        <div className="bg-gray-50 p-6 rounded-md text-center">
          <p className="text-gray-600 mb-4">
            {Object.keys(currentFilters).some(key => 
              // @ts-ignore - We know these keys exist
              currentFilters[key] !== undefined && currentFilters[key] !== ''
            ) 
              ? 'No hands match the current filters.'
              : 'No hands recorded yet.'}
          </p>
          {Object.keys(currentFilters).some(key => 
            // @ts-ignore
            currentFilters[key] !== undefined && currentFilters[key] !== ''
          ) ? (
            <button
              onClick={() => setCurrentFilters({})}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              Clear Filters
            </button>
          ) : (
            <Link
              to="/hands/new"
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              Record Your First Hand
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {hands.map((hand) => (
            <HandSummary key={hand.id} hand={hand} />
          ))}
        </div>
      )}
    </div>
  );
};

export default HandsList;