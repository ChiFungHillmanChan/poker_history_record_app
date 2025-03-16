import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { HandDetail, Comment } from '../types';
import { getSharedHand } from '../services/api';
import HandSummary from '../components/HandSummary';
import Comments from '../components/Comments';

const SharedHand: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const [hand, setHand] = useState<HandDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHand = async () => {
      if (!token) return;
      
      setLoading(true);
      setError(null);
      
      try {
        const handData = await getSharedHand(token);
        setHand(handData);
      } catch (err) {
        console.error('Error fetching shared hand:', err);
        setError('Failed to load shared hand. The link may be invalid or expired.');
      } finally {
        setLoading(false);
      }
    };

    fetchHand();
  }, [token]);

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
          <p className="text-gray-500">Loading shared hand...</p>
        </div>
      </div>
    );
  }

  if (error || !hand) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 p-6 rounded-md text-center">
          <h2 className="text-xl font-bold text-red-800 mb-2">Hand Not Found</h2>
          <p className="text-red-700">
            {error || 'The shared hand could not be found. The link may be invalid or expired.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="bg-blue-50 p-4 rounded-md mb-6">
        <p className="text-blue-800">
          This is a shared poker hand. You can leave comments to provide feedback.
        </p>
      </div>

      <HandSummary hand={hand} showActions={false} />
      
      <Comments
        handId={hand.id}
        comments={hand.comments}
        onCommentAdded={handleCommentAdded}
      />
    </div>
  );
};

export default SharedHand;