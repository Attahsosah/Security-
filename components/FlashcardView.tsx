import React, { useState, useEffect, useMemo } from 'react';
import { Flashcard } from '../types';
import { RefreshCw, Check, X, RotateCw, ChevronLeft, BrainCircuit, Filter, Layers, Play, Search } from 'lucide-react';

interface FlashcardViewProps {
  flashcards: Flashcard[];
  onComplete: (masteredCount: number) => void;
  onBack: () => void;
  masteredTerms: string[];
}

const FlashcardView: React.FC<FlashcardViewProps> = ({ flashcards, onComplete, onBack, masteredTerms }) => {
  const [mode, setMode] = useState<'SETUP' | 'ACTIVE' | 'COMPLETE'>('SETUP');
  const [includeMastered, setIncludeMastered] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Session State
  const [queue, setQueue] = useState<Flashcard[]>([]);
  const [currentCard, setCurrentCard] = useState<Flashcard | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionMastered, setSessionMastered] = useState(0);

  // Statistics
  const masteredInDeck = useMemo(() => 
    flashcards.filter(f => masteredTerms.includes(f.term)).length,
  [flashcards, masteredTerms]);
  
  const newInDeck = flashcards.length - masteredInDeck;

  // Search Logic
  const filteredFlashcards = useMemo(() => {
    if (!searchTerm) return [];
    const lower = searchTerm.toLowerCase();
    return flashcards.filter(f => 
      f.term.toLowerCase().includes(lower) || 
      f.definition.toLowerCase().includes(lower)
    );
  }, [searchTerm, flashcards]);

  // Auto-select includeMastered if there are no new cards
  useEffect(() => {
    if (newInDeck === 0 && masteredInDeck > 0) {
      setIncludeMastered(true);
    }
  }, [newInDeck, masteredInDeck]);

  const startSession = () => {
    let initialQueue = [...flashcards];
    if (!includeMastered) {
      initialQueue = initialQueue.filter(f => !masteredTerms.includes(f.term));
    }
    
    if (initialQueue.length === 0) return;

    setQueue(initialQueue);
    setSessionMastered(0);
    setMode('ACTIVE');
  };

  // Queue Management Effect
  useEffect(() => {
    if (mode === 'ACTIVE') {
        if (!currentCard && queue.length > 0) {
            setCurrentCard(queue[0]);
            setIsFlipped(false);
        } else if (!currentCard && queue.length === 0) {
            setMode('COMPLETE');
        }
    }
  }, [queue, currentCard, mode]);

  const handleFlip = () => setIsFlipped(!isFlipped);

  const handleResponse = (response: 'known' | 'review') => {
    if (!currentCard) return;

    const remaining = queue.slice(1);

    if (response === 'review') {
      // Put back at the end of the queue
      setQueue([...remaining, currentCard]);
    } else {
      // Remove from queue
      setQueue(remaining);
      setSessionMastered(prev => prev + 1);
    }
    
    setIsFlipped(false);
    setCurrentCard(null); // Triggers useEffect to pick next
  };

  // RENDER: Setup Screen
  if (mode === 'SETUP') {
    const cardCount = includeMastered ? flashcards.length : newInDeck;

    return (
      <div className="max-w-2xl mx-auto py-8 space-y-6 animate-in fade-in slide-in-from-bottom-4">
         <div className="flex items-center justify-between">
            <button onClick={onBack} className="text-slate-500 hover:text-white flex items-center text-sm">
              <ChevronLeft size={16} className="mr-1" /> Back to Dashboard
            </button>
         </div>

         <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 text-center space-y-6 shadow-2xl">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-emerald-900/30 text-emerald-500 mb-2">
              <Layers size={40} />
            </div>
            
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">Flashcard Session</h2>
              <p className="text-slate-400">Review terms for this topic or search specifically.</p>
            </div>

            {/* Search Bar */}
            <div className="relative max-w-md mx-auto w-full">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="text-slate-500" size={18} />
                </div>
                <input 
                    type="text"
                    placeholder="Search terms or definitions..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-sm rounded-lg focus:ring-emerald-500 focus:border-emerald-500 block pl-10 p-2.5 placeholder-slate-500 transition-colors"
                />
            </div>

            {searchTerm ? (
              /* Search Results Mode */
              <div className="text-left space-y-3 max-h-[400px] overflow-y-auto pr-2">
                  {filteredFlashcards.length === 0 ? (
                      <p className="text-slate-500 text-center py-4">No matching terms found.</p>
                  ) : (
                      filteredFlashcards.map(card => {
                          const isMastered = masteredTerms.includes(card.term);
                          return (
                              <div key={card.id} className="bg-slate-800/50 p-4 rounded-lg border border-slate-700/50 hover:border-slate-600 transition-colors">
                                  <div className="flex justify-between items-start mb-2">
                                      <h4 className="font-bold text-emerald-400 text-lg">{card.term}</h4>
                                      {isMastered && (
                                          <span className="text-[10px] uppercase font-bold bg-emerald-900/40 text-emerald-500 px-2 py-0.5 rounded border border-emerald-900/60">Mastered</span>
                                      )}
                                  </div>
                                  <p className="text-slate-300 text-sm leading-relaxed">{card.definition}</p>
                              </div>
                          )
                      })
                  )}
              </div>
            ) : (
              /* Standard Session Setup Mode */
              <>
                <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
                   <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                      <div className="text-2xl font-bold text-white">{newInDeck}</div>
                      <div className="text-xs text-blue-400 font-bold uppercase tracking-wider">New Terms</div>
                   </div>
                   <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
                      <div className="text-2xl font-bold text-white">{masteredInDeck}</div>
                      <div className="text-xs text-emerald-400 font-bold uppercase tracking-wider">Mastered</div>
                   </div>
                </div>

                {masteredInDeck > 0 && (
                  <div className="flex items-center justify-center space-x-4 bg-slate-800/30 p-4 rounded-lg max-w-md mx-auto border border-slate-800">
                     <button 
                      onClick={() => setIncludeMastered(!includeMastered)}
                      className={`relative w-12 h-6 rounded-full transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-emerald-500 ${includeMastered ? 'bg-emerald-600' : 'bg-slate-700'}`}
                    >
                      <span 
                        className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform duration-200 ease-in-out ${includeMastered ? 'translate-x-6' : 'translate-x-0'}`} 
                      />
                     </button>
                     <span className="text-slate-300 text-sm font-medium">Include previously mastered terms</span>
                  </div>
                )}

                <button
                  onClick={startSession}
                  disabled={cardCount === 0}
                  className={`w-full max-w-md mx-auto py-4 rounded-xl font-bold text-lg flex items-center justify-center transition-all ${
                    cardCount === 0 
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/20'
                  }`}
                >
                  <Play className="mr-2" size={20} />
                  Start Session ({cardCount} Cards)
                </button>
                
                {cardCount === 0 && (
                  <p className="text-orange-400 text-sm">No cards available. All terms mastered!</p>
                )}
              </>
            )}
         </div>
      </div>
    );
  }

  // RENDER: Completion Screen
  if (mode === 'COMPLETE') {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-6 animate-in fade-in">
        <div className="bg-emerald-900/30 p-8 rounded-full">
          <BrainCircuit size={64} className="text-emerald-500" />
        </div>
        <h2 className="text-3xl font-bold text-white">Session Complete!</h2>
        <p className="text-slate-400 max-w-md">
          You've reviewed your selected flashcards. 
          You marked {sessionMastered} terms as known in this session.
        </p>
        <button 
          onClick={() => onComplete(sessionMastered)}
          className="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold transition-colors"
        >
          Return to Study Plan
        </button>
        <button 
          onClick={() => setMode('SETUP')}
          className="text-slate-500 hover:text-white flex items-center"
        >
          <RefreshCw size={16} className="mr-2" /> Review Again
        </button>
      </div>
    );
  }

  if (!currentCard) return null;

  const isPreviouslyMastered = masteredTerms.includes(currentCard.term);
  
  return (
    <div className="max-w-2xl mx-auto space-y-8 py-8 animate-in fade-in">
      <div className="flex items-center justify-between">
        <button onClick={() => setMode('SETUP')} className="text-slate-500 hover:text-white flex items-center text-sm">
          <Filter size={16} className="mr-1" /> Adjust Filter
        </button>
        <div className="text-slate-500 text-sm font-medium">
          {queue.length} Remaining
        </div>
      </div>

      {/* Card Container */}
      <div className="relative group perspective-1000 h-80 w-full cursor-pointer" onClick={handleFlip}>
        <div className={`relative w-full h-full duration-500 transform-style-3d transition-transform ${isFlipped ? 'rotate-y-180' : ''}`}>
          
          {/* Front */}
          <div className="absolute inset-0 bg-slate-900 border border-slate-700 rounded-2xl p-8 flex flex-col items-center justify-center backface-hidden shadow-xl">
             <span className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Term</span>
             <h3 className="text-3xl font-bold text-white text-center">{currentCard.term}</h3>
             <p className="absolute bottom-6 text-slate-600 text-sm flex items-center">
               <RotateCw size={14} className="mr-2" /> Tap to flip
             </p>
             {isPreviouslyMastered && (
               <div className="absolute top-4 right-4 text-emerald-500" title="Previously Mastered">
                 <Check size={20} />
               </div>
             )}
          </div>

          {/* Back */}
          <div className="absolute inset-0 bg-slate-800 border border-slate-600 rounded-2xl p-8 flex flex-col items-center justify-center backface-hidden rotate-y-180 shadow-xl">
             <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest mb-4">Definition</span>
             <p className="text-xl text-slate-200 text-center leading-relaxed">{currentCard.definition}</p>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-2 gap-4 pt-4">
        <button
          onClick={(e) => { e.stopPropagation(); handleResponse('review'); }}
          className="py-4 rounded-xl border border-orange-900/50 bg-orange-900/20 text-orange-400 hover:bg-orange-900/30 hover:border-orange-700 transition-all flex flex-col items-center justify-center"
        >
          <RefreshCw size={24} className="mb-2" />
          <span className="font-bold">Needs Review</span>
        </button>

        <button
          onClick={(e) => { e.stopPropagation(); handleResponse('known'); }}
          className="py-4 rounded-xl border border-emerald-900/50 bg-emerald-900/20 text-emerald-400 hover:bg-emerald-900/30 hover:border-emerald-700 transition-all flex flex-col items-center justify-center"
        >
          <Check size={24} className="mb-2" />
          <span className="font-bold">I Know This</span>
        </button>
      </div>

      <style>{`
        .rotate-y-180 { transform: rotateY(180deg); }
        .perspective-1000 { perspective: 1000px; }
        .transform-style-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
      `}</style>
    </div>
  );
};

export default FlashcardView;