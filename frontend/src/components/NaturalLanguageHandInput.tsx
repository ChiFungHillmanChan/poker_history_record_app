// Update NaturalLanguageHandInput.tsx

import React, { useState, useEffect, useRef } from 'react';
import { Hand } from '../types';
import { parseHandText as parseHandFromText } from '../utils/handParsingUtils';

interface NaturalLanguageHandInputProps {
  onHandParsed: (parsedHand: Partial<Hand>) => void;
  initialText?: string;
}

const HandTemplates = [
    {
      name: "Cash Game",
      template: "1/2 game, UTG opens to 10, MP calls, Hero in BTN with [cards] calls, blinds fold. Flop [board] checks to Hero, Hero bets 15, UTG calls, MP folds. Turn [card] UTG checks, Hero checks. River [card] UTG bets 40, Hero calls. UTG shows [cards]."
    },
    {
      name: "Tournament",
      template: "10k/20k blinds, ante 2k. MP opens to 45k, Hero in SB with [cards] 3-bets to 110k, MP calls. Flop [board] Hero c-bets 80k, MP calls. Turn [card] Hero checks, MP checks. River [card] Hero jams 220k, MP folds."
    },
    {
      name: "Short & Simple",
      template: "1/2, Hero BTN [cards], UTG open 10, Hero call, BB call. Flop [board] checks to Hero, Hero bet 15, BB call, UTG fold. Turn [card] BB check, Hero check. River [card] BB bet 35, Hero call. BB show [cards]."
    }
  ];

const NaturalLanguageHandInput: React.FC<NaturalLanguageHandInputProps> = ({ 
  onHandParsed, 
  initialText = '' 
}) => {
  const [handText, setHandText] = useState(initialText);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [highlightedText, setHighlightedText] = useState<string>('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [templates, setTemplates] = useState<{name: string, template: string}[]>(HandTemplates);
  
  // Process input when text changes (with debounce)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (handText.trim()) {
        parseHandText(handText);
      }
    }, 800); // Wait 800ms after typing stops
    
    return () => clearTimeout(timer);
  }, [handText]);
  

    const parseHandText = (text: string) => {
        setIsAnalyzing(true);
        
        // Parse the hand text using imported function
        const parsedHand = parseHandFromText(text);
        
        // Highlight recognized elements
        setHighlightedText(highlightRecognizedElements(text));
        
        // Cast to the expected type when passing to onHandParsed
        onHandParsed(parsedHand as Partial<Hand>);
        setIsAnalyzing(false);
    };

  const applyTemplate = (template: string) => {
    setHandText(template);
    if (textareaRef.current) {
      const cardPlaceholder = '[cards]';
      const cardPos = template.indexOf(cardPlaceholder);
      if (cardPos !== -1) {
        setTimeout(() => {
          textareaRef.current?.focus();
          textareaRef.current?.setSelectionRange(cardPos, cardPos + cardPlaceholder.length);
        }, 0);
      }
    }
  };
  
  // Function to highlight recognized poker elements
  const highlightRecognizedElements = (text: string): string => {
    // Highlight cards (e.g., Ah, Td, etc.)
    text = text.replace(/\b([2-9TJQKA][cdhs])\b/gi, '<span class="text-green-600 font-medium">$1</span>');
    
    // Highlight positions
    text = text.replace(/\b(utg|mp|hj|co|btn|sb|bb)\b/gi, '<span class="text-blue-600 font-medium">$1</span>');
    
    // Highlight actions
    text = text.replace(/\b(bet|call|raise|fold|check|jam|shove)\b/gi, '<span class="text-purple-600 font-medium">$1</span>');
    
    // Highlight streets
    text = text.replace(/\b(preflop|flop|turn|river)\b/gi, '<span class="text-orange-600 font-semibold">$1</span>');
    
    // Highlight pot and stack sizes
    text = text.replace(/\b(pot|stack|eff|effective)\s+(\d+)\b/gi, '$1 <span class="text-red-600 font-medium">$2</span>');
    
    return text;
  };
  
  const handleInsertCard = (card: string) => {
    if (textareaRef.current) {
      const textarea = textareaRef.current;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      
      const newText = 
        handText.substring(0, start) + 
        card + 
        handText.substring(end);
      
      setHandText(newText);
      
      // Reset cursor position after the inserted card
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + card.length, start + card.length);
      }, 0);
    }
  };
  
  // Prepare card insertion helper
  const cardRanks = ['A', 'K', 'Q', 'J', 'T', '9', '8', '7', '6', '5', '4', '3', '2'];
  const cardSuits = [
    { symbol: 'h', color: 'text-red-600' },
    { symbol: 'd', color: 'text-red-600' },
    { symbol: 'c', color: 'text-gray-800' },
    { symbol: 's', color: 'text-gray-800' }
  ];
  
  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h3 className="text-lg font-medium mb-4">Describe Your Hand</h3>
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
            Start with a Template
        </label>
        <div className="flex flex-wrap gap-2">
            {templates.map((template, i) => (
            <button
                key={i}
                type="button"
                onClick={() => applyTemplate(template.template)}
                className="px-3 py-1.5 border border-gray-300 rounded-md hover:bg-blue-50 hover:border-blue-300 text-sm"
            >
                {template.name}
            </button>
            ))}
        </div>
        </div>
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Enter your hand in your own words
        </label>
        <div className="relative">
          <textarea
            ref={textareaRef}
            value={handText}
            onChange={(e) => setHandText(e.target.value)}
            className="w-full h-48 p-3 border border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500"
            placeholder="Example: 1/2 game, +1 open 10, +2 hero call 5s5d, bb reg eff 140 calls..."
          />
          {isAnalyzing && (
            <div className="absolute top-2 right-2">
              <span className="text-sm text-blue-600">Analyzing...</span>
            </div>
          )}
        </div>
      </div>
      
      {/* Quick Card Insertion Buttons */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Insert Cards Quickly
        </label>
        <div className="flex flex-wrap gap-1 max-w-lg">
          {cardRanks.map(rank => (
            <div key={rank} className="flex flex-col items-center">
              <span className="text-xs mb-1">{rank}</span>
              <div className="flex space-x-1">
                {cardSuits.map(suit => (
                  <button
                    key={`${rank}${suit.symbol}`}
                    type="button"
                    onClick={() => handleInsertCard(`${rank}${suit.symbol}`)}
                    className={`w-8 h-8 flex items-center justify-center border border-gray-300 rounded ${suit.color} hover:bg-gray-100`}
                  >
                    {rank}{suit.symbol === 'h' ? '♥' : suit.symbol === 'd' ? '♦' : suit.symbol === 'c' ? '♣' : '♠'}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      
      {/* Template Phrases */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Common Phrases
        </label>
        <div className="flex flex-wrap gap-2">
          {['Hero calls', 'Villain bets', 'Hero raises', 'Flop comes', 'Turn card', 'River card'].map(phrase => (
            <button
              key={phrase}
              type="button"
              onClick={() => handleInsertCard(` ${phrase} `)}
              className="px-2 py-1 text-sm border border-gray-300 rounded hover:bg-gray-100"
            >
              {phrase}
            </button>
          ))}
        </div>
      </div>
      
      {/* Preview of Parsed Elements */}
      {highlightedText && (
        <div className="mt-4 p-3 bg-gray-50 rounded-md border border-gray-200">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Recognized Elements:</h4>
          <div 
            className="text-sm"
            dangerouslySetInnerHTML={{ __html: highlightedText }}
          />
        </div>
      )}
      
      <div className="text-sm text-gray-500 mt-4">
        <p>Type or paste your hand history in any format. The system will try to extract key information.</p>
        <p className="mt-1">Use the card and phrase buttons to quickly add common elements.</p>
      </div>
    </div>
  );
};

export default NaturalLanguageHandInput;