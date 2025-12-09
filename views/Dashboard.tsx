import React from 'react';
import { UserProgress, Lesson } from '../types';
import { Star, Lock, Check, Zap } from 'lucide-react';
import { Mascot } from '../components/Mascot';

interface DashboardProps {
  user: UserProgress;
  lessons: Lesson[];
  onStartLesson: (lesson: Lesson) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, lessons, onStartLesson }) => {
  return (
    <div className="flex-1 overflow-y-auto no-scrollbar relative bg-slate-50 pb-24">
      {/* Top Bar */}
      <div className="sticky top-0 z-10 bg-slate-50/95 backdrop-blur-sm border-b border-slate-200 p-4 flex justify-between items-center shadow-sm">
        <div className="flex items-center space-x-2">
           <div className="w-8 h-6 bg-slate-200 rounded overflow-hidden relative border border-slate-300">
             {user.targetLanguage === 'French' ? (
                <div className="absolute inset-0 bg-blue-600 flex">
                    <div className="w-1/3 h-full bg-blue-700"></div>
                    <div className="w-1/3 h-full bg-white"></div>
                    <div className="w-1/3 h-full bg-red-600"></div>
                </div>
             ) : (
                <div className="absolute inset-0 bg-blue-900 flex items-center justify-center">
                   <div className="text-[10px] text-white">🇬🇧</div>
                </div>
             )}
           </div>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1 text-orange-500 font-bold">
            <Zap className="w-5 h-5 fill-current" />
            <span>{user.streak}</span>
          </div>
          <div className="flex items-center space-x-1 text-blue-500 font-bold">
            <div className="w-5 h-5 rounded-full border-2 border-blue-500 flex items-center justify-center text-[10px]">XP</div>
            <span>{user.xp}</span>
          </div>
          <div className="flex items-center space-x-1 text-rose-500 font-bold">
            <div className="w-5 h-5 relative">
                <span className="absolute animate-pulse">❤️</span>
            </div>
            <span>{user.hearts}</span>
          </div>
        </div>
      </div>

      {/* Path */}
      <div className="flex flex-col items-center pt-8 space-y-8 px-4">
        {lessons.map((lesson, index) => {
          // Calculate Zigzag positions
          const offset = Math.sin(index) * 60; // -60 to 60px horizontal shift
          
          const isLocked = lesson.locked;
          const isCompleted = lesson.completed;
          const isCurrent = !isLocked && !isCompleted;
          
          // Colors
          let bgColor = 'bg-slate-200';
          let borderColor = 'border-slate-300';
          let iconColor = 'text-slate-400';
          
          if (isCompleted) {
            bgColor = 'bg-yellow-400';
            borderColor = 'border-yellow-600';
            iconColor = 'text-yellow-700';
          } else if (isCurrent) {
            bgColor = `bg-${lesson.color}-500`; // e.g., bg-green-500
            borderColor = `border-${lesson.color}-700`;
            iconColor = 'text-white';
          }

          // Force explicit colors for dynamic classes to work if not safelisted, 
          // or use style. We will use style for safety here for the 'green' dynamic part.
          const style = isCurrent ? { backgroundColor: '#22c55e', borderColor: '#15803d' } : {};

          return (
            <div 
              key={lesson.id} 
              className="relative flex justify-center w-full"
              style={{ transform: `translateX(${offset}px)` }}
            >
              <button
                disabled={isLocked}
                onClick={() => onStartLesson(lesson)}
                style={style}
                className={`
                  w-20 h-20 rounded-full border-b-[6px] flex items-center justify-center
                  transition-transform active:translate-y-1 active:border-b-0
                  ${isCompleted ? 'bg-yellow-400 border-yellow-600' : isLocked ? 'bg-slate-200 border-slate-300' : ''}
                  ${isCurrent ? 'animate-bounce-slow shadow-xl' : ''}
                `}
              >
                 {isCompleted ? (
                   <Check className="w-10 h-10 text-yellow-800" strokeWidth={4} />
                 ) : isLocked ? (
                   <Lock className="w-8 h-8 text-slate-400" />
                 ) : (
                   <Star className="w-10 h-10 text-white fill-current" />
                 )}
              </button>
              
              {/* Tooltip for current lesson */}
              {isCurrent && (
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-white px-3 py-1 rounded-xl shadow-md border-2 border-slate-100 whitespace-nowrap z-20">
                  <p className="font-bold text-slate-700 uppercase text-xs">{lesson.title}</p>
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-b-2 border-r-2 border-slate-100 rotate-45"></div>
                </div>
              )}
              
               {/* Mascot nearby current lesson */}
               {isCurrent && (
                <div className="absolute top-4 -right-24 rotate-12">
                   <Mascot emotion="excited" size={80} />
                </div>
               )}

            </div>
          );
        })}
      </div>
      
      <div className="h-20" /> {/* Spacer */}
    </div>
  );
};

export default Dashboard;
