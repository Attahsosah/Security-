import React, { useState } from 'react';
import { Question } from '../types';
import { Check, X, AlertCircle, ArrowRight, RefreshCw, ChevronLeft } from 'lucide-react';

interface QuizViewProps {
  questions: Question[];
  onComplete: (score: { correct: number; total: number }) => void;
  onBack: () => void;
}

const QuizView: React.FC<QuizViewProps> = ({ questions, onComplete, onBack }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [showSummary, setShowSummary] = useState(false);

  // Group questions by type for display context
  const currentQuestion = questions[currentIndex];
  
  const handleAnswer = (option: string) => {
    if (isAnswered) return;
    setSelectedAnswer(option);
    setIsAnswered(true);

    // Simple string match check. Ideally, we'd use IDs or indices.
    // The Gemini prompt asks for "Option A..." format, or just the string. 
    // We check if the correct answer string *contains* the selected option text or matches logic.
    // For simplicity in this generated context, we'll do direct comparison or loose matching.
    
    const correct = currentQuestion.correctAnswer?.toLowerCase().trim();
    const selected = option.toLowerCase().trim();
    
    // Check if the correct answer string starts with the selected option (e.g. "A)" matches "A) The...")
    // Or exact match
    const isCorrect = correct === selected || correct?.startsWith(selected.substring(0, 10)); // Heuristic

    if (isCorrect) {
      setScore(prev => prev + 1);
    }
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setIsAnswered(false);
    } else {
      setShowSummary(true);
    }
  };

  if (showSummary) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="max-w-2xl mx-auto text-center space-y-8 py-12">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-slate-800 mb-6 border-4 border-slate-700">
             <span className={`text-3xl font-bold ${percentage >= 70 ? 'text-emerald-500' : 'text-orange-500'}`}>
               {percentage}%
             </span>
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">Assessment Complete</h2>
          <p className="text-slate-400 mb-8">
            You scored {score} out of {questions.length}. 
            {percentage >= 80 ? " Excellent work!" : " Review the explanations for missed questions."}
          </p>
          
          <div className="flex justify-center space-x-4">
             <button 
              onClick={() => onComplete({ correct: score, total: questions.length })}
              className="px-8 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold transition-colors"
             >
               Complete & Save
             </button>
          </div>
        </div>
      </div>
    );
  }

  // PBQ Rendering
  if (currentQuestion.type === 'PBQ') {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <button onClick={onBack} className="text-slate-500 hover:text-white flex items-center text-sm">
          <ChevronLeft size={16} className="mr-1" /> Quit
        </button>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8">
           <div className="flex items-center justify-between mb-6">
             <span className="px-3 py-1 rounded-full bg-blue-900/50 text-blue-400 text-xs font-bold border border-blue-800">
               PERFORMANCE BASED QUESTION
             </span>
             <span className="text-slate-500 text-sm">Question {currentIndex + 1} of {questions.length}</span>
           </div>

           <h3 className="text-xl text-white font-medium mb-6 leading-relaxed">
             {currentQuestion.question}
           </h3>

           {/* PBQ Simulation Area (Mock) */}
           <div className="bg-slate-950 rounded-lg border-2 border-dashed border-slate-800 p-12 text-center mb-6">
              <p className="text-slate-400 mb-4">Interactive Simulation Workspace</p>
              {!isAnswered ? (
                <button 
                  onClick={() => setIsAnswered(true)} // PBQ just reveals answer in this simplified app
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium transition-colors"
                >
                  Show Solution / Verify Configuration
                </button>
              ) : (
                <div className="text-left bg-slate-900 p-4 rounded border border-slate-800">
                   <p className="text-emerald-400 font-bold mb-2">Correct Configuration:</p>
                   <p className="text-slate-300 whitespace-pre-line">{currentQuestion.correctAnswer}</p>
                </div>
              )}
           </div>

           {isAnswered && (
             <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700 animate-in fade-in slide-in-from-top-4">
               <h4 className="text-white font-bold mb-2 flex items-center">
                 <AlertCircle size={18} className="mr-2 text-blue-400" /> 
                 Explanation
               </h4>
               <p className="text-slate-300 text-sm leading-relaxed">{currentQuestion.explanation}</p>
               
               <div className="mt-6 flex justify-end">
                <button 
                  onClick={() => {
                      setScore(prev => prev + 1); // Auto-credit PBQ in self-study mode
                      nextQuestion();
                  }}
                  className="px-6 py-3 bg-white text-slate-900 hover:bg-slate-200 rounded-lg font-bold flex items-center transition-colors"
                >
                  Next Question <ArrowRight size={18} className="ml-2" />
                </button>
               </div>
             </div>
           )}
        </div>
      </div>
    );
  }

  // MCQ & Scenario Rendering
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
         <button onClick={onBack} className="text-slate-500 hover:text-white flex items-center text-sm">
          <ChevronLeft size={16} className="mr-1" /> Quit
        </button>
        <div className="text-slate-500 text-sm font-medium">
          Question {currentIndex + 1} of {questions.length}
        </div>
      </div>

      <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
        <div 
          className="bg-emerald-500 h-full transition-all duration-300" 
          style={{ width: `${((currentIndex) / questions.length) * 100}%` }}
        ></div>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 shadow-2xl">
        <div className="mb-6">
          <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
            currentQuestion.type === 'SCENARIO' 
              ? 'bg-purple-900/50 text-purple-400 border-purple-800'
              : 'bg-slate-800 text-slate-400 border-slate-700'
          }`}>
            {currentQuestion.type === 'SCENARIO' ? 'SCENARIO BASED' : 'MULTIPLE CHOICE'}
          </span>
        </div>

        <h3 className="text-xl text-white font-medium mb-8 leading-relaxed">
          {currentQuestion.question}
        </h3>

        <div className="space-y-3">
          {currentQuestion.options?.map((option, idx) => {
            const isSelected = selectedAnswer === option;
            const isCorrect = currentQuestion.correctAnswer === option || (isAnswered && currentQuestion.correctAnswer?.includes(option.substring(0, 10))); // Heuristic
            
            let btnClass = "border-slate-700 hover:bg-slate-800 text-slate-300";
            if (isAnswered) {
                // If answered, highlight correct answer green
                // If selected was wrong, highlight red
                if (currentQuestion.correctAnswer?.includes(option)) {
                     btnClass = "bg-emerald-900/40 border-emerald-500/50 text-emerald-200";
                } else if (isSelected) {
                     btnClass = "bg-red-900/40 border-red-500/50 text-red-200";
                } else {
                     btnClass = "border-slate-800 text-slate-600 opacity-50";
                }
            } else if (isSelected) {
                btnClass = "bg-blue-600 border-blue-500 text-white";
            }

            return (
              <button
                key={idx}
                onClick={() => handleAnswer(option)}
                disabled={isAnswered}
                className={`w-full text-left p-4 rounded-lg border transition-all duration-200 flex items-center justify-between group ${btnClass}`}
              >
                <span>{option}</span>
                {isAnswered && currentQuestion.correctAnswer?.includes(option) && <Check size={20} className="text-emerald-500" />}
                {isAnswered && isSelected && !currentQuestion.correctAnswer?.includes(option) && <X size={20} className="text-red-500" />}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <div className="mt-8 pt-6 border-t border-slate-800 animate-in fade-in slide-in-from-top-2">
            <div className="bg-slate-800/50 rounded-lg p-4 mb-6">
              <h4 className="text-white font-bold mb-1 flex items-center">
                <AlertCircle size={16} className="mr-2 text-blue-400" /> Explanation
              </h4>
              <p className="text-slate-300 text-sm">{currentQuestion.explanation}</p>
            </div>
            
            <div className="flex justify-end">
              <button 
                onClick={nextQuestion}
                className="px-6 py-3 bg-white text-slate-900 hover:bg-slate-200 rounded-lg font-bold flex items-center transition-colors"
              >
                {currentIndex === questions.length - 1 ? 'Finish' : 'Next Question'} 
                <ArrowRight size={18} className="ml-2" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default QuizView;
