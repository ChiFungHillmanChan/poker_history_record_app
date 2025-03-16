import React, { useState } from 'react';
import { Comment, CommentCreateForm } from '../types';
import { createComment } from '../services/api';

interface CommentsProps {
  handId: number;
  comments: Comment[];
  onCommentAdded: (newComment: Comment) => void;
}

const Comments: React.FC<CommentsProps> = ({ handId, comments, onCommentAdded }) => {
  const [formData, setFormData] = useState<CommentCreateForm>({
    author_name: '',
    comment: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.author_name.trim() || !formData.comment.trim()) {
      setError('Name and comment are required');
      return;
    }
    
    setIsSubmitting(true);
    setError(null);
    
    try {
      const newComment = await createComment(handId, formData);
      // Use type assertion to fix the TypeScript error
      onCommentAdded(newComment as unknown as Comment);
      
      // Reset form
      setFormData({
        author_name: '',
        comment: '',
      });
    } catch (error) {
      console.error('Error adding comment:', error);
      setError('Failed to add comment. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  return (
    <div className="mt-8">
      <h3 className="text-lg font-medium mb-4">Comments</h3>
      
      {comments.length === 0 ? (
        <p className="text-gray-500 italic">No comments yet.</p>
      ) : (
        <div className="space-y-4 mb-6">
          {comments.map(comment => (
            <div key={comment.id} className="bg-gray-50 p-4 rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <h4 className="font-medium">{comment.author_name}</h4>
                <span className="text-sm text-gray-500">
                  {formatDate(comment.created_at)}
                </span>
              </div>
              <p className="whitespace-pre-line">{comment.comment}</p>
            </div>
          ))}
        </div>
      )}
      
      <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
        <h4 className="font-medium mb-3">Add a Comment</h4>
        
        {error && (
          <div className="bg-red-50 p-3 rounded-md mb-3">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}
        
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="author_name" className="block text-sm font-medium text-gray-700 mb-1">
              Your Name
            </label>
            <input
              type="text"
              id="author_name"
              name="author_name"
              value={formData.author_name}
              onChange={handleChange}
              className="block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
            />
          </div>
          
          <div className="mb-3">
            <label htmlFor="comment" className="block text-sm font-medium text-gray-700 mb-1">
              Comment
            </label>
            <textarea
              id="comment"
              name="comment"
              rows={3}
              value={formData.comment}
              onChange={handleChange}
              className="block w-full rounded-md border border-gray-300 py-2 px-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
            />
          </div>
          
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-blue-600 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              {isSubmitting ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Comments;