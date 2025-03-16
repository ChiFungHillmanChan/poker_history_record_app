import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Hand } from '../types';
import { getHands } from '../services/api';
import HandSummary from '../components/HandSummary';

const Dashboard: React.FC = () => {
  const [recentHands, setRecentHands] = useState<Hand[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchRecentHands = async () => {
      try {
        const hands = await getHands({ limit: 5 });
        setRecentHands(hands);
      } catch (err) {
        console.error('Error fetching recent hands:', err);
        setError('Failed to load recent hands. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchRecentHands();
  }, []);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-white shadow-md rounded-lg p-6 mb-8">
        <h2 className="text-xl font-bold mb-4">New Feature: Natural Language Hand Entry</h2>
        <p className="text-gray-600 mb-6">
          You can now record hands naturally by simply describing them in your own words.
          Our smart parser will extract the key information automatically.
        </p>
        <div className="flex space-x-4">
          <Link
            to="/hands/new"
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            Try Natural Language Input
          </Link>
          <Link
            to="/hands"
            className="bg-gray-100 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-200 transition-colors"
          >
            View All Hands
          </Link>
        </div>
      </div>

      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Recent Hands</h2>
          <Link to="/hands" className="text-blue-600 hover:text-blue-800">
            View All
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <p className="text-gray-500">Loading recent hands...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 p-4 rounded-md">
            <p className="text-red-800">{error}</p>
          </div>
        ) : recentHands.length === 0 ? (
          <div className="bg-gray-50 p-6 rounded-md text-center">
            <p className="text-gray-600 mb-4">No hands recorded yet.</p>
            <Link
              to="/hands/new"
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              Record Your First Hand
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {recentHands.map((hand) => (
              <HandSummary key={hand.id} hand={hand} />
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white shadow-md rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-3">Quick Stats</h3>
          <div className="space-y-2">
            <p className="text-gray-600">
              Total Hands: <span className="font-bold">{recentHands.length}</span>
            </p>
            {/* Add more stats here as we implement them */}
          </div>
        </div>

        <div className="bg-white shadow-md rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-3">Features</h3>
          <ul className="space-y-2 text-gray-600">
            <li>✅ Record hand histories with detailed information</li>
            <li>✅ Add private notes to hands</li>
            <li>✅ Filter hands by position, stakes, and more</li>
            <li>✅ Share hands with others for feedback</li>
            <li>✅ Review hands to improve your game</li>
          </ul>
        </div>

        <div className="bg-white shadow-md rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-3">Coming Soon</h3>
          <ul className="space-y-2 text-gray-600">
            <li>📊 Hand statistics and analysis</li>
            <li>🎮 Interactive hand replayer</li>
            <li>📱 Mobile application</li>
            <li>🔍 Advanced filtering options</li>
            <li>🔄 Multi-session tracking</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;