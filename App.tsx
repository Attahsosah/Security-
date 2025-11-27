import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import DailyStudy from './components/DailyStudy';
import { CURRICULUM, DOMAIN_NAMES } from './data/curriculum';
import { UserState, INITIAL_STATE, DayTopic } from './types';

// Helper to calculate days between dates ignoring time
const getDaysDifference = (d1: Date, d2: Date) => {
  const date1 = new Date(d1);
  const date2 = new Date(d2);
  // Reset time to midnight to compare calendar days
  date1.setHours(0, 0, 0, 0);
  date2.setHours(0, 0, 0, 0);
  const diffTime = Math.abs(date2.getTime() - date1.getTime());
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
};

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [userState, setUserState] = useState<UserState>(() => {
    const saved = localStorage.getItem('securityPlusState');
    return saved ? JSON.parse(saved) : INITIAL_STATE;
  });

  // Persist state
  useEffect(() => {
    localStorage.setItem('securityPlusState', JSON.stringify(userState));
  }, [userState]);

  // Check and validate streak on mount
  useEffect(() => {
    if (userState.lastStudyDate) {
      const last = new Date(userState.lastStudyDate);
      const today = new Date();
      const diff = getDaysDifference(last, today);

      // If gap is more than 1 day (yesterday), reset streak
      // Exception: If streak is 0, it remains 0.
      if (diff > 1 && userState.studyStreak > 0) {
        setUserState(prev => ({ ...prev, studyStreak: 0 }));
      }
    }
  }, []); // Run once on mount

  const updateState = (newState: Partial<UserState>) => {
    setUserState(prev => ({ ...prev, ...newState }));
  };

  const handleDayComplete = (day: number, score: { correct: number, total: number }) => {
    const dayData = CURRICULUM.find(d => d.day === day);
    if (!dayData) return;

    // Calculate Streak
    const today = new Date();
    const lastDate = new Date(userState.lastStudyDate);
    const diffDays = getDaysDifference(lastDate, today);
    
    let newStreak = userState.studyStreak;

    if (userState.studyStreak === 0) {
      newStreak = 1;
    } else {
      if (diffDays === 0) {
        // Same day activity, maintain streak
        newStreak = userState.studyStreak; 
      } else if (diffDays === 1) {
        // Consecutive day
        newStreak += 1;
      } else {
        // Broken streak (should be caught by useEffect usually, but handle here too)
        newStreak = 1;
      }
    }

    // Update Mastery
    const domain = dayData.domain;
    if (domain !== 0) { // 0 is review/exam
        const currentMastery = userState.domainMastery[domain] || 0;
        const newScorePercent = (score.correct / score.total) * 100;
        // Simple moving average for mastery
        const newMastery = Math.round((currentMastery + newScorePercent) / 2);
        
        setUserState(prev => ({
            ...prev,
            completedDays: [...new Set([...prev.completedDays, day])],
            quizScores: { ...prev.quizScores, [day]: score },
            domainMastery: { ...prev.domainMastery, [domain]: newMastery },
            currentDay: prev.currentDay < 21 ? prev.currentDay + 1 : 21,
            studyStreak: newStreak,
            lastStudyDate: new Date().toISOString()
        }));
    } else {
        // Review Days
         setUserState(prev => ({
            ...prev,
            completedDays: [...new Set([...prev.completedDays, day])],
            quizScores: { ...prev.quizScores, [day]: score },
            currentDay: prev.currentDay < 21 ? prev.currentDay + 1 : 21,
            studyStreak: newStreak,
            lastStudyDate: new Date().toISOString()
        }));
    }

    // Navigate to Dashboard to see results
    setActiveTab('dashboard');
  };

  const currentDayData = CURRICULUM.find(d => d.day === userState.currentDay) || CURRICULUM[0];

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard userState={userState} />;
      case 'study':
        return (
          <DailyStudy 
            dayTopic={currentDayData} 
            userState={userState} 
            onUpdateState={updateState}
            onCompleteDay={handleDayComplete}
          />
        );
      case 'practice':
        return (
          <div className="space-y-6">
            <h2 className="text-3xl font-bold text-white">Review & Practice</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
               {CURRICULUM.map(day => (
                 <button 
                   key={day.day}
                   onClick={() => {
                     updateState({ currentDay: day.day });
                     setActiveTab('study');
                   }}
                   className={`p-4 rounded-xl border text-left transition-all ${
                     userState.completedDays.includes(day.day) 
                       ? 'bg-emerald-900/20 border-emerald-800 text-emerald-400'
                       : day.day === userState.currentDay
                       ? 'bg-blue-900/20 border-blue-700 text-white shadow-lg shadow-blue-900/20'
                       : 'bg-slate-900 border-slate-800 text-slate-500 hover:border-slate-700'
                   }`}
                 >
                   <div className="text-xs uppercase tracking-wider mb-1 opacity-70">Day {day.day}</div>
                   <div className="font-bold truncate">{day.title}</div>
                   {userState.quizScores[day.day] && (
                     <div className="mt-2 text-xs font-mono">
                       Score: {Math.round((userState.quizScores[day.day].correct / userState.quizScores[day.day].total) * 100)}%
                     </div>
                   )}
                 </button>
               ))}
            </div>
          </div>
        );
      default:
        return <Dashboard userState={userState} />;
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderContent()}
    </Layout>
  );
};

export default App;