import React, { useState, useEffect } from 'react';
import { getFlopTextures, createFlopTexture, deleteFlopTexture } from '../services/api';

export interface FlopTextureType {
  id: number;
  name: string;
  description: string | null;
  user_id: number;
  is_default: boolean;
}

// Re-export for consistency
export type FlopTexture = FlopTextureType ;

interface FlopTextureSelectorProps {
  value?: string;
  values?: number[];
  onChange: (value: string | number[]) => void;
}

const FlopTextureSelector: React.FC<FlopTextureSelectorProps> = ({ 
  value, 
  values = [],
  onChange 
}) => {
  const [textures, setTextures] = useState<FlopTextureType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newTextureName, setNewTextureName] = useState('');
  const [newTextureDescription, setNewTextureDescription] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);

  // Determine if we're using the legacy string mode or the new array mode
  const isLegacyMode = value !== undefined;

  useEffect(() => {
    const fetchTextures = async () => {
      try {
        const data = await getFlopTextures();
        setTextures(data);
      } catch (err) {
        console.error('Error fetching flop textures:', err);
        setError('Failed to load flop textures');
      } finally {
        setLoading(false);
      }
    };

    fetchTextures();
  }, []);

  const handleTextureSelect = (textureId: number, textureName: string) => {
    // console.log(`Texture clicked: ${textureName} (ID: ${textureId})`);
    
    // Check if this texture is already selected
    const isSelected = values.includes(textureId);
    
    if (isSelected) {
      console.log(`Removing texture: ${textureName} from selection`);
      const newValues = values.filter(id => id !== textureId);
      onChange(newValues);
      console.log('Updated selection:', newValues);
    } else {
      console.log(`Adding texture: ${textureName} to selection`);
      const newValues = [...values, textureId];
      onChange(newValues);
      console.log('Updated selection:', newValues);
    }
  };

  const handleAddTexture = async () => {
    if (!newTextureName.trim()) {
      return;
    }

    try {
      const newTexture = await createFlopTexture({
        name: newTextureName.trim(),
        description: newTextureDescription.trim() || null
      });
      
      setTextures(prevTextures => [...prevTextures, newTexture]);
      setNewTextureName('');
      setNewTextureDescription('');
      setIsAddingNew(false);
      
      // Select the newly created texture
      onChange(newTexture.name);
    } catch (err) {
      console.error('Error creating flop texture:', err);
      setError('Failed to create new flop texture');
    }
  };

  if (loading) {
    return <div className="text-gray-500">Loading textures...</div>;
  }

  if (error) {
    return <div className="text-red-600">{error}</div>;
  }

  const handleDeleteTexture = async (textureId: number) => {
    try {
      await deleteFlopTexture(textureId);
      setTextures(prevTextures => prevTextures.filter(t => t.id !== textureId));
      setShowDeleteConfirm(null);
      
      // If the deleted texture was selected, reset selection
      const deletedTexture = textures.find(t => t.id === textureId);
      if (deletedTexture && deletedTexture.name === value) {
        onChange([]);
      }
    } catch (err) {
      console.error('Error deleting texture:', err);
      setError('Failed to delete texture');
    }
  };

  return (
    <div>
      <div className="mb-4">
        <div className="flex flex-wrap gap-2 mb-4">
          {textures.map(texture => {
            const isSelected = values.includes(texture.id);
            return (
              <div 
                key={texture.id} 
                onClick={() => handleTextureSelect(texture.id, texture.name)}
                className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm cursor-pointer transition-colors
                  ${isSelected 
                    ? 'bg-blue-500 text-white ring-2 ring-blue-300' 
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              >
                {texture.name}
                {!texture.is_default && ' (custom)'}
                {isSelected && (
                  <span className="ml-1.5 font-bold">✓</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Selected textures display - with a more prominent design */}
      <div className="mb-4">
        <div className="text-sm font-medium text-gray-700 mb-2">
          {values.length > 0 ? 'Selected Textures:' : 'No textures selected'}
        </div>
        {values.length > 0 ? (
          <div className="p-3 bg-blue-50 rounded-md border border-blue-100">
            <div className="flex flex-wrap gap-2">
              {values.map(textureId => {
                const texture = textures.find(t => t.id === textureId);
                return texture ? (
                  <div key={texture.id} className="inline-flex items-center bg-blue-100 text-blue-800 rounded-full px-3 py-1 text-sm">
                    {texture.name}
                    <button 
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleTextureSelect(texture.id, texture.name);
                      }}
                      className="ml-2 text-blue-500 hover:text-blue-700"
                      aria-label={`Remove ${texture.name}`}
                    >
                      ×
                    </button>
                  </div>
                ) : null;
              })}
            </div>
          </div>
        ) : (
          <div className="p-3 bg-gray-50 rounded-md border border-gray-100 text-gray-500 text-sm italic">
            Click on textures above to select them
          </div>
        )}
      </div>
      
      {/* Rest of your component remains the same */}
      <div className="flex flex-wrap gap-2 mb-4 mt-4">
        <div className="text-sm font-medium text-gray-700 w-full mb-1">Custom Textures:</div>
        {textures.filter(t => !t.is_default).length > 0 ? (
          textures.filter(t => !t.is_default).map(texture => (
            <div key={texture.id} className="inline-flex items-center bg-gray-100 rounded-full px-3 py-1 text-sm">
              {texture.name}
              <button 
                type="button"
                onClick={() => setShowDeleteConfirm(texture.id)}
                className="ml-2 text-red-500 hover:text-red-700"
              >
                ×
              </button>
              
              {showDeleteConfirm === texture.id && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                  <div className="bg-white p-4 rounded-lg shadow-lg max-w-sm w-full">
                    <h3 className="text-lg font-medium mb-2">Delete Texture</h3>
                    <p className="mb-4">Are you sure you want to delete "{texture.name}"?</p>
                    <div className="flex justify-end space-x-2">
                      <button
                        type="button"
                        onClick={() => setShowDeleteConfirm(null)}
                        className="px-3 py-1 bg-gray-200 rounded text-sm"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteTexture(texture.id)}
                        className="px-3 py-1 bg-red-600 text-white rounded text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="text-gray-500 text-sm italic">No custom textures added yet</div>
        )}
      </div>
  
      {!isAddingNew ? (
        <button
          type="button"
          onClick={() => setIsAddingNew(true)}
          className="text-sm text-blue-600 hover:text-blue-800"
        >
          + Add custom texture
        </button>
      ) : (
        <div className="mt-3 p-3 border border-gray-200 rounded-md bg-gray-50">
          <h4 className="text-sm font-medium mb-2">Add New Flop Texture</h4>
          <div className="mb-2">
            <input
              type="text"
              value={newTextureName}
              onChange={(e) => setNewTextureName(e.target.value)}
              placeholder="Texture name"
              className="block w-full rounded-md border border-gray-300 py-1 px-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 text-sm"
            />
          </div>
          <div className="mb-2">
            <input
              type="text"
              value={newTextureDescription}
              onChange={(e) => setNewTextureDescription(e.target.value)}
              placeholder="Description (optional)"
              className="block w-full rounded-md border border-gray-300 py-1 px-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 text-sm"
            />
          </div>
          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={() => setIsAddingNew(false)}
              className="px-2 py-1 text-xs text-gray-700 bg-gray-200 rounded hover:bg-gray-300"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAddTexture}
              disabled={!newTextureName.trim()}
              className="px-2 py-1 text-xs text-white bg-blue-600 rounded hover:bg-blue-700 disabled:bg-blue-300"
            >
              Add
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FlopTextureSelector;