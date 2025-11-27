import React, { useEffect, useState } from 'react';
import { UserState, DayTopic, DailyContent } from '../types';
import { generateDailyContent } from '../services/geminiService';
import { CheckCircle2, Circle, PlayCircle, Loader2, ArrowRight, BrainCircuit, WalletCards } from 'lucide-react';
import QuizView from './QuizView';
import FlashcardView from './FlashcardView';

interface DailyStudyProps {
  dayTopic: DayTopic;
  userState: UserState;
  onUpdateState: (newState: Partial<UserState>) => void;
  onCompleteDay: (day: number, score: { correct: number, total: number }) => void;
}

const DailyStudy: React.FC<DailyStudyProps> = ({ dayTopic, userState, onUpdateState, onCompleteDay }) => {
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<DailyContent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<'STUDY' | 'QUIZ' | 'FLASHCARDS'>('STUDY');

  // Checklists State
  const [completedNotes, setCompletedNotes] = useState<Set<number>>(new Set());
  const [completedReview, setCompletedReview] = useState<Set<number>>(new Set());

  useEffect(() => {
    // Reset state when day changes
    setContent(null);
    setMode('STUDY');
    setCompletedNotes(new Set());
    setCompletedReview(new Set());
    
    const loadContent = async () => {
      // Check cache first
      if (userState.generatedContentCache[dayTopic.day]) {
        setContent(userState.generatedContentCache[dayTopic.day]);
        return;
      }

      setLoading(true);
      setError(null);
      
      const data = await generateDailyContent(dayTopic);
      
      if (data) {
        setContent(data);
        // Update cache
        onUpdateState({
          generatedContentCache: {
            ...userState.generatedContentCache,
            [dayTopic.day]: data
          }
        });
      } else {
        setError("Failed to generate content. Please check your API key or try again.");
      }
      setLoading(false);
    };

    loadContent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dayTopic.day]);

  const toggleNote = (index: number) => {
    const next = new Set(completedNotes);
    if (next.has(index)) next.delete(index);
    else next.add(index);
    setCompletedNotes(next);
  };

  const toggleReview = (index: number) => {
    const next = new Set(completedReview);
    if (next.has(index)) next.delete(index);
    else next.add(index);
    setCompletedReview(next);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <Loader2 className="animate-spin text-emerald-500" size={48} />
        <p className="text-slate-400 text-lg animate-pulse">Consulting the AI Instructor...</p>
        <p className="text-slate-600 text-sm">Generating custom notes, questions, and flashcards for {dayTopic.title}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-96 space-y-4">
        <div className="text-red-500 text-xl font-bold">Error Loading Content</div>
        <p className="text-slate-400">{error}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="px-4 py-2 bg-slate-800 rounded hover:bg-slate-700"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!content) return null;

  if (mode === 'QUIZ') {
    return (
      <QuizView 
        questions={content.questions} 
        onComplete={(score) => {
          onCompleteDay(dayTopic.day, score);
          setMode('STUDY');
        }}
        onBack={() => setMode('STUDY')}
      />
    );
  }

  if (mode === 'FLASHCARDS') {
    return (
      <FlashcardView 
        flashcards={content.flashcards || []} // Fallback for older cached content
        masteredTerms={userState.masteredTerms}
        onComplete={(count) => {
          // If we wanted to track mastered terms persistently, we'd pass them up here.
          // For now, we just return.
          setMode('STUDY');
        }}
        onBack={() => setMode('STUDY')}
      />
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <BrainCircuit size={120} />
        </div>
        <h4 className="text-emerald-500 font-bold uppercase tracking-wider text-sm mb-2">Day {dayTopic.day} - Domain {dayTopic.domain}</h4>
        <h1 className="text-3xl lg:text-4xl font-bold text-white mb-4">{dayTopic.title}</h1>
        <p className="text-slate-400 max-w-2xl">
          Today's 4-hour structured session focuses on mastering these core concepts. Complete the checklist and reading before attempting the daily assessment.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Col: Plan & Videos */}
        <div className="lg:col-span-2 space-y-8">
          
          <section>
            <h3 className="text-xl font-bold text-white mb-4 flex items-center">
              <span className="w-8 h-8 rounded-full bg-emerald-900/50 text-emerald-500 flex items-center justify-center mr-3 text-sm">1</span>
              Study Plan Strategy
            </h3>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <ul className="space-y-3">
                {content.planPoints.map((point, i) => (
                  <li key={i} className="flex items-start text-slate-300">
                    <span className="mr-3 text-emerald-500 mt-1.5">•</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section>
            <h3 className="text-xl font-bold text-white mb-4 flex items-center">
              <span className="w-8 h-8 rounded-full bg-blue-900/50 text-blue-500 flex items-center justify-center mr-3 text-sm">2</span>
              Recommended Videos
            </h3>
            <div className="grid gap-3">
              {content.videoTitles.map((title, i) => (
                <div key={i} className="flex items-center p-4 bg-slate-800/50 rounded-lg border border-slate-700/50 hover:bg-slate-800 transition-colors cursor-pointer group">
                  <PlayCircle className="text-blue-500 mr-3 group-hover:scale-110 transition-transform" />
                  <span className="text-slate-300 font-medium">{title}</span>
                </div>
              ))}
            </div>
          </section>

        </div>

        {/* Right Col: Checklists */}
        <div className="space-y-8">
          <section>
            <h3 className="text-xl font-bold text-white mb-4 flex items-center">
              <span className="w-8 h-8 rounded-full bg-purple-900/50 text-purple-500 flex items-center justify-center mr-3 text-sm">3</span>
              Knowledge Checklist
            </h3>
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
               <div className="space-y-2">
                 {content.notesChecklist.map((note, i) => (
                   <button 
                    key={i}
                    onClick={() => toggleNote(i)}
                    className="w-full flex items-start text-left p-2 rounded hover:bg-slate-800 transition-colors"
                   >
                     {completedNotes.has(i) 
                       ? <CheckCircle2 className="text-emerald-500 mr-3 shrink-0" size={20} />
                       : <Circle className="text-slate-600 mr-3 shrink-0" size={20} />
                     }
                     <span className={`text-sm ${completedNotes.has(i) ? 'text-slate-500 line-through' : 'text-slate-300'}`}>
                       {note}
                     </span>
                   </button>
                 ))}
               </div>
            </div>
          </section>

          <section>
             <h3 className="text-xl font-bold text-white mb-4 flex items-center">
              <span className="w-8 h-8 rounded-full bg-orange-900/50 text-orange-500 flex items-center justify-center mr-3 text-sm">4</span>
              Review Checklist
            </h3>
             <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
               <div className="space-y-2">
                 {content.reviewChecklist.map((item, i) => (
                   <button 
                    key={i}
                    onClick={() => toggleReview(i)}
                    className="w-full flex items-start text-left p-2 rounded hover:bg-slate-800 transition-colors"
                   >
                     {completedReview.has(i) 
                       ? <CheckCircle2 className="text-orange-500 mr-3 shrink-0" size={20} />
                       : <Circle className="text-slate-600 mr-3 shrink-0" size={20} />
                     }
                     <span className={`text-sm ${completedReview.has(i) ? 'text-slate-500 line-through' : 'text-slate-300'}`}>
                       {item}
                     </span>
                   </button>
                 ))}
               </div>
            </div>
          </section>

          <div className="space-y-3">
             {/* Flashcard Button */}
             <button
              onClick={() => setMode('FLASHCARDS')}
              className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-bold text-lg border border-slate-700 transition-all flex items-center justify-center group"
            >
              <WalletCards className="mr-2 text-blue-400 group-hover:scale-110 transition-transform" />
              Practice Flashcards
            </button>

            <button
              onClick={() => setMode('QUIZ')}
              className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-bold text-lg shadow-lg shadow-emerald-900/20 transition-all flex items-center justify-center group"
            >
              Start Daily Assessment
              <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DailyStudy;