import React, { useState } from 'react';
import { Mascot } from '../components/Mascot';
import Button from '../components/Button';
import { Language, Difficulty, UserProgress } from '../types';
import { Globe, ArrowRight, BookOpen, Crown } from 'lucide-react';

interface OnboardingProps {
  onComplete: (prefs: Partial<UserProgress>) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [targetLang, setTargetLang] = useState<Language>(Language.FRENCH);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.BEGINNER);

  const handleFinish = () => {
    onComplete({
      targetLanguage: targetLang,
      level: difficulty,
      currentLanguage: targetLang === Language.FRENCH ? Language.ENGLISH : Language.FRENCH // Simple toggle for now
    });
  };

  return (
    <div className="h-full w-full flex flex-col items-center justify-center p-6 bg-white">
      <div className="flex-1 flex flex-col items-center justify-center w-full max-w-md space-y-8 animate-fade-in-up">
        <Mascot emotion="happy" size={150} />
        
        {step === 1 && (
          <>
            <div className="text-center space-y-2">
              <h1 className="text-2xl font-bold text-slate-800">What do you want to learn?</h1>
              <p className="text-slate-500">Choose a language to start your journey.</p>
            </div>
            
            <div className="w-full space-y-4">
              <button 
                onClick={() => setTargetLang(Language.FRENCH)}
                className={`w-full p-4 rounded-2xl border-2 flex items-center space-x-4 transition-all ${targetLang === Language.FRENCH ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-blue-300'}`}
              >
                <div className="text-4xl">🇫🇷</div>
                <div className="flex-1 text-left font-bold text-slate-700">French</div>
                {targetLang === Language.FRENCH && <div className="h-6 w-6 bg-blue-500 rounded-full border-4 border-white shadow-sm" />}
              </button>

              <button 
                onClick={() => setTargetLang(Language.ENGLISH)}
                className={`w-full p-4 rounded-2xl border-2 flex items-center space-x-4 transition-all ${targetLang === Language.ENGLISH ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-blue-300'}`}
              >
                <div className="text-4xl">🇬🇧</div>
                <div className="flex-1 text-left font-bold text-slate-700">English</div>
                {targetLang === Language.ENGLISH && <div className="h-6 w-6 bg-blue-500 rounded-full border-4 border-white shadow-sm" />}
              </button>
            </div>

            <Button fullWidth onClick={() => setStep(2)}>Continue</Button>
          </>
        )}

        {step === 2 && (
          <>
            <div className="text-center space-y-2">
              <h1 className="text-2xl font-bold text-slate-800">How much do you know?</h1>
              <p className="text-slate-500">We'll adjust the lessons for you.</p>
            </div>

            <div className="w-full space-y-4">
              <button 
                onClick={() => setDifficulty(Difficulty.BEGINNER)}
                className={`w-full p-4 rounded-2xl border-2 flex items-center space-x-4 transition-all ${difficulty === Difficulty.BEGINNER ? 'border-green-500 bg-green-50' : 'border-slate-200 hover:border-green-300'}`}
              >
                <BookOpen className={`w-8 h-8 ${difficulty === Difficulty.BEGINNER ? 'text-green-500' : 'text-slate-400'}`} />
                <div className="flex-1 text-left">
                  <div className="font-bold text-slate-700">Beginner</div>
                  <div className="text-xs text-slate-500">I'm just starting out</div>
                </div>
              </button>

              <button 
                onClick={() => setDifficulty(Difficulty.INTERMEDIATE)}
                className={`w-full p-4 rounded-2xl border-2 flex items-center space-x-4 transition-all ${difficulty === Difficulty.INTERMEDIATE ? 'border-yellow-500 bg-yellow-50' : 'border-slate-200 hover:border-yellow-300'}`}
              >
                <Globe className={`w-8 h-8 ${difficulty === Difficulty.INTERMEDIATE ? 'text-yellow-500' : 'text-slate-400'}`} />
                <div className="flex-1 text-left">
                  <div className="font-bold text-slate-700">Intermediate</div>
                  <div className="text-xs text-slate-500">I can have simple conversations</div>
                </div>
              </button>

               <button 
                onClick={() => setDifficulty(Difficulty.ADVANCED)}
                className={`w-full p-4 rounded-2xl border-2 flex items-center space-x-4 transition-all ${difficulty === Difficulty.ADVANCED ? 'border-purple-500 bg-purple-50' : 'border-slate-200 hover:border-purple-300'}`}
              >
                <Crown className={`w-8 h-8 ${difficulty === Difficulty.ADVANCED ? 'text-purple-500' : 'text-slate-400'}`} />
                <div className="flex-1 text-left">
                  <div className="font-bold text-slate-700">Advanced</div>
                  <div className="text-xs text-slate-500">I want to master nuances</div>
                </div>
              </button>
            </div>

            <Button fullWidth onClick={handleFinish}>Let's Go!</Button>
          </>
        )}
      </div>
    </div>
  );
};

export default Onboarding;
