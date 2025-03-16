import React, { useState } from 'react';
import { createShareLink } from '../services/api';

interface ShareLinkProps {
  handId: number;
}

const ShareLink: React.FC<ShareLinkProps> = ({ handId }) => {
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  
  const generateShareLink = async () => {
    setIsGenerating(true);
    setError(null);
    
    try {
      const response = await createShareLink(handId);
      const baseUrl = window.location.origin;
      const fullShareLink = `${baseUrl}/share/${response.share_token}`;
      setShareLink(fullShareLink);
    } catch (error) {
      console.error('Error generating share link:', error);
      setError('Failed to generate share link. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };
  
  const copyToClipboard = () => {
    if (shareLink) {
      navigator.clipboard.writeText(shareLink)
        .then(() => {
          setIsCopied(true);
          setTimeout(() => setIsCopied(false), 2000);
        })
        .catch(err => {
          console.error('Error copying to clipboard:', err);
        });
    }
  };
  
  return (
    <div className="mt-6 bg-white p-4 rounded-lg shadow border border-gray-200">
      <h3 className="text-lg font-medium mb-3">Share This Hand</h3>
      
      {error && (
        <div className="bg-red-50 p-3 rounded-md mb-3">
          <p className="text-red-800 text-sm">{error}</p>
        </div>
      )}
      
      {shareLink ? (
        <div>
          <p className="text-sm text-gray-600 mb-2">
            Share this link with others to let them view and comment on this hand:
          </p>
          
          <div className="flex">
            <input
              type="text"
              readOnly
              value={shareLink}
              className="flex-grow rounded-l-md border border-gray-300 py-2 px-3 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
            />
            <button
              onClick={copyToClipboard}
              className="px-4 py-2 bg-gray-100 border border-l-0 border-gray-300 rounded-r-md hover:bg-gray-200 focus:outline-none"
            >
              {isCopied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          
          <p className="mt-3 text-sm text-gray-500">
            Anyone with this link can view this hand and add comments.
          </p>
        </div>
      ) : (
        <div>
          <p className="text-sm text-gray-600 mb-3">
            Generate a shareable link to get feedback on this hand from other players.
          </p>
          
          <button
            onClick={generateShareLink}
            disabled={isGenerating}
            className="bg-blue-600 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            {isGenerating ? 'Generating...' : 'Generate Share Link'}
          </button>
        </div>
      )}
    </div>
  );
};

export default ShareLink;