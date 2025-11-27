import React from 'react';
import { 
  ResponsiveContainer, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  Radar, 
  Tooltip 
} from 'recharts';
import { UserState } from '../types';
import { DOMAIN_NAMES } from '../data/curriculum';
import { Award, Flame, Target, TrendingUp } from 'lucide-react';

interface DashboardProps {
  userState: UserState;
}

const Dashboard: React.FC<DashboardProps> = ({ userState }) => {
  
  // Transform domain mastery for Radar Chart
  const masteryData = Object.entries(userState.domainMastery).map(([key, value]) => ({
    subject: `Domain ${key}`,
    A: value,
    fullMark: 100,
  }));

  // Calculate completion
  const completionPercentage = Math.round((userState.completedDays.length / 21) * 100);
  
  // Calculate average score
  const scores = Object.values(userState.quizScores) as { correct: number; total: number }[];
  const totalQuestions = scores.reduce((acc: number, curr) => acc + curr.total, 0);
  const totalCorrect = scores.reduce((acc: number, curr) => acc + curr.correct, 0);
  const averageAccuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;

  // Mock forecast
  const readinessScore = Math.round((completionPercentage * 0.4) + (averageAccuracy * 0.6));

  const StatCard = ({ title, value, sub, icon: Icon, color }: any) => (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 flex items-start justify-between">
      <div>
        <p className="text-slate-400 text-sm font-medium">{title}</p>
        <h3 className="text-3xl font-bold text-white mt-2">{value}</h3>
        <p className={`text-sm mt-1 ${color}`}>{sub}</p>
      </div>
      <div className={`p-3 rounded-lg bg-slate-800 ${color.replace('text-', 'text-opacity-80 text-')}`}>
        <Icon size={24} />
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Welcome Back, Candidate</h2>
        <p className="text-slate-400">Your journey to Security+ certification is on track.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Curriculum Progress" 
          value={`${completionPercentage}%`} 
          sub={`${userState.completedDays.length}/21 Days`}
          icon={Target}
          color="text-blue-400"
        />
        <StatCard 
          title="Exam Readiness" 
          value={`${readinessScore}%`} 
          sub="Based on performance"
          icon={TrendingUp}
          color="text-emerald-400"
        />
        <StatCard 
          title="Current Streak" 
          value={userState.studyStreak} 
          sub="Days in a row"
          icon={Flame}
          color="text-orange-400"
        />
        <StatCard 
          title="Quiz Accuracy" 
          value={`${averageAccuracy}%`} 
          sub={`${totalQuestions} Questions Taken`}
          icon={Award}
          color="text-purple-400"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Domain Mastery Radar */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
          <h3 className="text-lg font-bold text-white mb-4">Domain Mastery</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={masteryData}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Radar
                  name="Mastery"
                  dataKey="A"
                  stroke="#10b981"
                  strokeWidth={2}
                  fill="#10b981"
                  fillOpacity={0.3}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                  itemStyle={{ color: '#10b981' }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Domain List / Weak Areas */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 overflow-y-auto h-80">
          <h3 className="text-lg font-bold text-white mb-4">Domain Breakdown</h3>
          <div className="space-y-4">
            {Object.entries(DOMAIN_NAMES).map(([id, name]) => {
              const score = userState.domainMastery[parseInt(id)] || 0;
              let color = 'bg-red-500';
              if (score > 75) color = 'bg-emerald-500';
              else if (score > 40) color = 'bg-yellow-500';

              return (
                <div key={id} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-300">{name}</span>
                    <span className="text-slate-400">{score}%</span>
                  </div>
                  <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full ${color}`} style={{ width: `${score}%` }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;