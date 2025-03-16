// HandFormPage.tsx
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Hand, OpponentCard} from '../types';
import { getHand } from '../services/api';
import HandForm from '../components/HandForm';
import NaturalLanguageHandInput from '../components/NaturalLanguageHandInput';
import { parseHandText } from '../utils/handParsingUtils';
import ParsedHandVisualization from '../components/ParsedHandVisualization';

const HandFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  
  const [hand, setHand] = useState<Hand | undefined>(undefined);
  const [parsedHand, setParsedHand] = useState<Partial<Hand>>({});
  const [loading, setLoading] = useState(isEditing);
  const [error, setError] = useState<string | null>(null);
  const [inputMode, setInputMode] = useState<'form' | 'text'>('form');

  useEffect(() => {
    if (isEditing) {
      const fetchHand = async () => {
        try {
          const handData = await getHand(parseInt(id!, 10));
          setHand(handData);
        } catch (err) {
          console.error('Error fetching hand:', err);
          setError('Failed to load hand for editing.');
        } finally {
          setLoading(false);
        }
      };

      fetchHand();
    }
  }, [id, isEditing]);

  const handleHandParsed = (parsed: Partial<Hand>) => {
    setParsedHand(parsed);
  };

  const toggleInputMode = () => {
    setInputMode(prev => prev === 'form' ? 'text' : 'form');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">
        {isEditing ? 'Edit Hand' : 'Record New Hand'}
      </h1>

      <div className="mb-6 flex justify-end">
        <button
          type="button"
          onClick={toggleInputMode}
          className="bg-blue-100 text-blue-700 px-4 py-2 rounded-md hover:bg-blue-200 transition-colors"
        >
          Switch to {inputMode === 'form' ? 'Text' : 'Form'} Input
        </button>
      </div>

      {loading ? (
        <div className="text-center py-8">
          <p className="text-gray-500">Loading hand data...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 p-4 rounded-md mb-6">
          <p className="text-red-800">{error}</p>
        </div>
      ) : (
        <>
          {inputMode === 'text' ? (
            <div>
              <NaturalLanguageHandInput 
                onHandParsed={handleHandParsed} 
                initialText=""
              />
              
              <div className="mt-8">
                <ParsedHandVisualization parsedHand={parsedHand} />
                
                <div className="mt-4 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setInputMode('form')}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                  >
                    Continue with Form
                  </button>
                </div>
              </div>
            </div>
          ) : (
           // In HandFormPage.tsx
            <HandForm 
              initialData={(hand ? 
                {...hand, ...parsedHand} : 
                parsedHand) as Hand & { opponent_cards?: OpponentCard[] }
              }
              isEditing={isEditing} 
            />
          )}
        </>
      )}
    </div>
  );
};

export default HandFormPage;