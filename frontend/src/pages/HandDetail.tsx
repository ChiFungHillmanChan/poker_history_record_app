import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { HandDetail as HandDetailType, Comment} from '../types';
import { getHand, deleteHand } from '../services/api';
import HandSummary from '../components/HandSummary';
import Comments from '../components/Comments';
import ShareLink from '../components/ShareLink';

const HandDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [hand, setHand] = useState<HandDetailType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  // Example of opponents cards (in a real implementation, this would come from your API)
  // This is a placeholder to demonstrate the feature
  const [opponentsCards, setOpponentsCards] = useState<string[]>([]);

  useEffect(() => {
    const fetchHand = async () => {
      if (!id) return;
      
      setLoading(true);
      setError(null);
      
      try {
        const handData = await getHand(parseInt(id, 10));
        setHand(handData);
        
        // Use type assertion to tell TypeScript what structure to expect
        if (handData.opponent_cards && Array.isArray(handData.opponent_cards) && handData.opponent_cards.length > 0) {
          // Type assertion - telling TypeScript that opponent_cards is an array of objects with a cards property
          const opponentCards = handData.opponent_cards as Array<{cards: string}>;
          const opponentCardStrings = opponentCards.map(opponent => opponent.cards);
          setOpponentsCards(opponentCardStrings);
        } else {
          // Fallback to example data
          setOpponentsCards([
            "AhKh", 
            "2c2s"
          ]);
        }
      } catch (err) {
        console.error('Error fetching hand details:', err);
        setError('Failed to load hand details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchHand();
  }, [id]);

  const handleDeleteClick = () => {
    setShowDeleteConfirm(true);
  };

  const handleDeleteConfirm = async () => {
    if (!id) return;
    
    setIsDeleting(true);
    
    try {
      await deleteHand(parseInt(id, 10));
      navigate('/hands');
    } catch (err) {
      console.error('Error deleting hand:', err);
      setError('Failed to delete hand. Please try again.');
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteConfirm(false);
  };

  const handleCommentAdded = (newComment: Comment) => {
    if (hand) {
      setHand({
        ...hand,
        comments: [...hand.comments, newComment],
      });
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-8">
          <p className="text-gray-500">Loading hand details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 p-4 rounded-md mb-6">
          <p className="text-red-800">{error}</p>
        </div>
        <div className="flex justify-center">
          <Link
            to="/hands"
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            Back to Hands
          </Link>
        </div>
      </div>
    );
  }

  if (!hand) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-yellow-50 p-4 rounded-md mb-6">
          <p className="text-yellow-800">Hand not found.</p>
        </div>
        <div className="flex justify-center">
          <Link
            to="/hands"
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            Back to Hands
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Hand Details</h1>
        <div className="flex space-x-3">
          <Link
            to={`/hands/${id}/edit`}
            className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
          >
            Edit Hand
          </Link>
          <button
            onClick={handleDeleteClick}
            className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors"
          >
            Delete
          </button>
        </div>
      </div>

      <HandSummary hand={hand} showActions={false} opponentsCards={opponentsCards} />
      
      <ShareLink handId={parseInt(id!, 10)} />
      
      <Comments
        handId={parseInt(id!, 10)}
        comments={hand.comments}
        onCommentAdded={handleCommentAdded}
      />

      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
            <h3 className="text-lg font-medium mb-4">Confirm Delete</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this hand? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={handleDeleteCancel}
                disabled={isDeleting}
                className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="bg-red-600 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HandDetail;