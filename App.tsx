import React, { useState } from 'react';
import { ViewState, UserProgress, Lesson, Language, Difficulty } from './types';
import Onboarding from './views/Onboarding';
import Dashboard from './views/Dashboard';
import LessonView from './views/Lesson';
import { Home, Award, User, Book } from 'lucide-react';

// Initial Mock Data
const INITIAL_LESSONS: Lesson[] = [
  { id: '1', title: 'Basics 1', description: 'Intro', xpReward: 10, questions: [], completed: false, locked: false, color: 'green', icon: 'star' },
  { id: '2', title: 'Greetings', description: 'Say hello', xpReward: 15, questions: [], completed: false, locked: true, color: 'blue', icon: 'message-circle' },
  { id: '3', title: 'Food', description: 'Yummy', xpReward: 20, questions: [], completed: false, locked: true, color: 'purple', icon: 'coffee' },
  { id: '4', title: 'Travel', description: 'Go places', xpReward: 20, questions: [], completed: false, locked: true, color: 'orange', icon: 'plane' },
  { id: '5', title: 'Family', description: 'Kin', xpReward: 25, questions: [], completed: false, locked: true, color: 'pink', icon: 'users' },
];

const INITIAL_USER: UserProgress = {
  xp: 0,
  streak: 0,
  hearts: 5,
  gems: 100,
  currentLanguage: Language.ENGLISH,
  targetLanguage: Language.FRENCH,
  level: Difficulty.BEGINNER,
  completedLessons: [],
  name: 'Learner'
};

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>(ViewState.ONBOARDING);
  const [user, setUser] = useState<UserProgress>(INITIAL_USER);
  const [lessons, setLessons] = useState<Lesson[]>(INITIAL_LESSONS);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);

  const handleOnboardingComplete = (prefs: Partial<UserProgress>) => {
    setUser({ ...user, ...prefs });
    setView(ViewState.DASHBOARD);
  };

  const startLesson = (lesson: Lesson) => {
    if (user.hearts <= 0) {
      alert("You are out of hearts! Practice to regain them.");
      return;
    }
    setCurrentLesson(lesson);
    setView(ViewState.LESSON);
  };

  const handleLessonComplete = (earnedXp: number) => {
    // Unlock next lesson
    const currentIdx = lessons.findIndex(l => l.id === currentLesson?.id);
    const newLessons = [...lessons];
    
    // Mark current complete
    if (currentIdx !== -1) {
      newLessons[currentIdx].completed = true;
    }
    // Unlock next
    if (currentIdx < newLessons.length - 1) {
      newLessons[currentIdx + 1].locked = false;
    }

    setLessons(newLessons);
    setUser(u => ({
      ...u,
      xp: u.xp + earnedXp,
      streak: u.streak === 0 ? 1 : u.streak, // Simple logic
      completedLessons: [...u.completedLessons, currentLesson!.id]
    }));
    setView(ViewState.DASHBOARD);
    setCurrentLesson(null);
  };

  const handleLessonExit = () => {
    if (confirm("Are you sure you want to quit? You will lose progress.")) {
      setView(ViewState.DASHBOARD);
      setCurrentLesson(null);
    }
  };

  const updateHearts = (hearts: number) => {
     setUser(prev => ({...prev, hearts}));
     if(hearts <= 0) {
       alert("Oh no! You ran out of hearts. Lesson failed.");
       setView(ViewState.DASHBOARD);
       setCurrentLesson(null);
       setUser(prev => ({...prev, hearts: 5})); // Reset for demo purposes
     }
  };

  // Main Render
  return (
    <div className="h-screen w-full bg-slate-100 flex justify-center">
      {/* Mobile Container Limit */}
      <div className="w-full max-w-md bg-white h-full shadow-2xl overflow-hidden flex flex-col relative">
        
        {view === ViewState.ONBOARDING && (
          <Onboarding onComplete={handleOnboardingComplete} />
        )}

        {view === ViewState.LESSON && currentLesson && (
          <LessonView 
            lesson={currentLesson} 
            user={user} 
            onComplete={handleLessonComplete}
            onExit={handleLessonExit}
            onUpdateHearts={updateHearts}
          />
        )}

        {view === ViewState.DASHBOARD && (
          <>
            <Dashboard user={user} lessons={lessons} onStartLesson={startLesson} />
            
            {/* Bottom Nav */}
            <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-slate-200 h-20 flex items-center justify-around px-2 z-20">
              <button onClick={() => setView(ViewState.DASHBOARD)} className="flex flex-col items-center space-y-1 p-2 text-blue-500">
                <Home className="w-7 h-7" strokeWidth={2.5} />
                <span className="text-[10px] font-bold uppercase">Learn</span>
              </button>
              <button onClick={() => alert("Leaderboard coming soon!")} className="flex flex-col items-center space-y-1 p-2 text-slate-400 hover:text-blue-500">
                <Award className="w-7 h-7" strokeWidth={2.5} />
                <span className="text-[10px] font-bold uppercase">Rank</span>
              </button>
               <button onClick={() => alert("Profile coming soon!")} className="flex flex-col items-center space-y-1 p-2 text-slate-400 hover:text-blue-500">
                <User className="w-7 h-7" strokeWidth={2.5} />
                <span className="text-[10px] font-bold uppercase">Profile</span>
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  );
};

export default App;
