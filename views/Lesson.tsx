import React, { useState, useEffect, useRef } from 'react';
import { Lesson, Question, QuestionType, UserProgress } from '../types';
import { generateLessonContent, checkPronunciationWithAI } from '../services/geminiService';
import Button from '../components/Button';
import { X, Mic, Volume2, CheckCircle, AlertCircle } from 'lucide-react';
import { Mascot } from '../components/Mascot';

interface LessonViewProps {
  lesson: Lesson;
  user: UserProgress;
  onComplete: (score: number) => void;
  onExit: () => void;
  onUpdateHearts: (hearts: number) => void;
}

const LessonView: React.FC<LessonViewProps> = ({ lesson, user, onComplete, onExit, onUpdateHearts }) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [textInput, setTextInput] = useState('');
  const [status, setStatus] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [feedback, setFeedback] = useState<string>('');
  const [isRecording, setIsRecording] = useState(false);
  
  // Refs
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // Load Content
  useEffect(() => {
    const load = async () => {
      const qs = await generateLessonContent(lesson.title, user.targetLanguage, user.currentLanguage, user.level);
      setQuestions(qs);
      setLoading(false);
    };
    load();
  }, [lesson, user]);

  const currentQuestion = questions[currentIndex];

  const handleCheck = async () => {
    if (loading || status !== 'idle') return;

    let isCorrect = false;
    let feedbackMsg = '';

    if (currentQuestion.type === QuestionType.MULTIPLE_CHOICE) {
      isCorrect = selectedOption === currentQuestion.correctAnswer;
      feedbackMsg = isCorrect ? 'Great job!' : `Correct answer: ${currentQuestion.correctAnswer}`;
    } else if (currentQuestion.type === QuestionType.TRANSLATE_TO_TARGET || currentQuestion.type === QuestionType.TRANSLATE_TO_SOURCE) {
      const normalizedInput = textInput.trim().toLowerCase();
      const normalizedAns = currentQuestion.correctAnswer.trim().toLowerCase();
      // Simple check, in a real app use fuzzy matching or AI to check equivalence
      isCorrect = normalizedInput === normalizedAns;
      feedbackMsg = isCorrect ? 'Perfect translation!' : `Correct answer: ${currentQuestion.correctAnswer}`;
    } else if (currentQuestion.type === QuestionType.SPEAKING) {
        // Handled separately via AI
        return; 
    }

    if (isCorrect) {
      setStatus('correct');
      setFeedback(feedbackMsg);
      // Play ding
    } else {
      setStatus('incorrect');
      setFeedback(feedbackMsg);
      onUpdateHearts(user.hearts - 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setStatus('idle');
      setSelectedOption(null);
      setTextInput('');
      setFeedback('');
    } else {
      onComplete(questions.length * 10);
    }
  };
  
  // Microphone Logic
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' }); // Chrome default
        setLoading(true);
        const result = await checkPronunciationWithAI(audioBlob, currentQuestion.correctAnswer);
        setLoading(false);
        
        if (result.score > 70) {
           setStatus('correct');
           setFeedback(result.feedback);
        } else {
           setStatus('incorrect');
           setFeedback(result.feedback);
           onUpdateHearts(user.hearts - 1);
        }
      };

      recorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Mic error:", err);
      alert("Microphone access denied or not available.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  if (loading && questions.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-white space-y-6">
        <Mascot emotion="confused" size={120} />
        <div className="animate-pulse text-slate-500 font-bold text-lg">Thinking of questions...</div>
      </div>
    );
  }

  // Progress calculation
  const progress = ((currentIndex) / questions.length) * 100;

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <button onClick={onExit}><X className="text-slate-400" /></button>
        <div className="flex-1 mx-4 h-4 bg-slate-100 rounded-full overflow-hidden">
          <div 
            className="h-full bg-green-500 transition-all duration-500 ease-out rounded-full" 
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex items-center text-rose-500 font-bold">
           <span className="mr-1">❤️</span> {user.hearts}
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1 flex flex-col items-center justify-center p-6 max-w-lg mx-auto w-full">
        {loading && <div className="absolute inset-0 bg-white/50 z-50 flex items-center justify-center"><div className="animate-spin h-8 w-8 border-4 border-blue-500 rounded-full border-t-transparent"></div></div>}
        
        <div className="w-full mb-8">
          <h2 className="text-slate-900 font-bold text-2xl mb-6 text-center">
            {currentQuestion.type === QuestionType.TRANSLATE_TO_TARGET && `Translate this to ${user.targetLanguage}`}
            {currentQuestion.type === QuestionType.TRANSLATE_TO_SOURCE && `Translate this to ${user.currentLanguage}`}
            {currentQuestion.type === QuestionType.MULTIPLE_CHOICE && "Select the correct meaning"}
            {currentQuestion.type === QuestionType.SPEAKING && "Speak this sentence"}
          </h2>
          
          <div className="flex items-start space-x-4 mb-8">
            <Mascot emotion={status === 'incorrect' ? 'sad' : status === 'correct' ? 'excited' : 'happy'} size={80} />
            <div className="bg-white border-2 border-slate-200 rounded-2xl p-4 relative bubble-tail">
               <p className="text-lg text-slate-700 font-medium">{currentQuestion.prompt}</p>
               <button className="mt-2 text-blue-500" onClick={() => {
                 const u = new SpeechSynthesisUtterance(currentQuestion.prompt);
                 u.lang = currentQuestion.type === QuestionType.TRANSLATE_TO_SOURCE ? 'fr-FR' : 'en-US'; // Simplified
                 window.speechSynthesis.speak(u);
               }}>
                 <Volume2 className="w-6 h-6" />
               </button>
            </div>
          </div>
        </div>

        {/* Question Interactions */}
        <div className="w-full space-y-4">
          
          {currentQuestion.type === QuestionType.MULTIPLE_CHOICE && (
            <div className="grid grid-cols-1 gap-3">
              {currentQuestion.options?.map((opt, i) => (
                <button
                  key={i}
                  disabled={status !== 'idle'}
                  onClick={() => setSelectedOption(opt)}
                  className={`p-4 rounded-xl border-2 border-b-4 text-left font-bold transition-all
                    ${selectedOption === opt 
                      ? 'border-blue-500 bg-blue-50 text-blue-600 border-b-blue-500' 
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }
                  `}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}

          {(currentQuestion.type === QuestionType.TRANSLATE_TO_TARGET || currentQuestion.type === QuestionType.TRANSLATE_TO_SOURCE) && (
            <textarea
              className="w-full p-4 rounded-xl border-2 border-slate-200 bg-slate-50 focus:outline-none focus:border-blue-400 focus:bg-white resize-none text-lg text-slate-800"
              placeholder="Type here..."
              rows={3}
              disabled={status !== 'idle'}
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
            />
          )}

          {currentQuestion.type === QuestionType.SPEAKING && (
             <div className="flex flex-col items-center space-y-4">
               <p className="text-slate-400 font-bold text-center">Tap to record</p>
               <button 
                className={`w-24 h-24 rounded-full flex items-center justify-center transition-all ${isRecording ? 'bg-red-500 animate-pulse' : 'bg-blue-500'}`}
                onClick={isRecording ? stopRecording : startRecording}
                disabled={status !== 'idle'}
               >
                 <Mic className="w-10 h-10 text-white" />
               </button>
             </div>
          )}

        </div>
      </div>

      {/* Footer / Feedback Action Sheet */}
      <div className={`
        border-t-2 p-4 pb-8 transition-colors duration-300
        ${status === 'correct' ? 'bg-green-100 border-green-200' : status === 'incorrect' ? 'bg-rose-100 border-rose-200' : 'bg-white border-slate-100'}
      `}>
        <div className="max-w-lg mx-auto flex items-center justify-between">
           {status === 'idle' ? (
             <Button 
                fullWidth 
                size="lg" 
                variant={currentQuestion.type === QuestionType.SPEAKING ? "secondary" : "primary"}
                onClick={handleCheck}
                disabled={!selectedOption && !textInput && currentQuestion.type !== QuestionType.SPEAKING}
                className={currentQuestion.type === QuestionType.SPEAKING ? 'hidden' : ''} // Hide check for speaking as it auto-checks
             >
               CHECK
             </Button>
           ) : (
             <div className="w-full flex items-center justify-between">
               <div className="flex items-center space-x-3">
                 {status === 'correct' ? <CheckCircle className="w-10 h-10 text-green-600" /> : <AlertCircle className="w-10 h-10 text-rose-600" />}
                 <div>
                   <h3 className={`font-bold text-xl ${status === 'correct' ? 'text-green-800' : 'text-rose-800'}`}>
                     {status === 'correct' ? 'Nice!' : 'Incorrect'}
                   </h3>
                   <p className={`${status === 'correct' ? 'text-green-700' : 'text-rose-700'}`}>{feedback}</p>
                 </div>
               </div>
               <Button onClick={handleNext} variant={status === 'correct' ? 'success' : 'danger'}>CONTINUE</Button>
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

export default LessonView;
