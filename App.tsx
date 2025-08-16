import React, { useState, useCallback, useEffect } from 'react';
import type { Riddle } from './types';
import { generateRiddle } from './services/geminiService';
import Header from './components/Header';
import RiddleCard from './components/RiddleCard';
import Spinner from './components/Spinner';
import Confetti from './components/Confetti';
import ThemeSwitcher from './components/ThemeSwitcher';

// Helper function to shuffle an array
const shuffleArray = <T,>(array: T[]): T[] => {
  return [...array].sort(() => Math.random() - 0.5);
};

const TOTAL_RIDDLES = 10;

const categories = [
  { name: 'Funny', urduName: 'مزاحیہ', color: 'bg-green-600 hover:bg-green-500 focus:ring-green-400' },
  { name: 'Mysterious', urduName: 'پراسرار', color: 'bg-purple-600 hover:bg-purple-500 focus:ring-purple-400' },
  { name: 'Horror', urduName: 'خوفناک', color: 'bg-red-700 hover:bg-red-600 focus:ring-red-500' },
  { name: 'Thriller', urduName: 'سنسنی خیز', color: 'bg-blue-600 hover:bg-blue-500 focus:ring-blue-400' },
  { name: 'Random', urduName: 'مخلوط', color: 'bg-gray-600 hover:bg-gray-500 focus:ring-gray-400' }
];

const App: React.FC = () => {
  // Core riddle state
  const [riddle, setRiddle] = useState<Riddle | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // MCQ logic state
  const [answered, setAnswered] = useState<boolean>(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [shuffledOptions, setShuffledOptions] = useState<string[]>([]);
  const [isShaking, setIsShaking] = useState<boolean>(false);

  // Game state management
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'finished'>('idle');
  const [score, setScore] = useState<number>(0);
  const [riddleCount, setRiddleCount] = useState<number>(0);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  
  // Theme state
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      return savedTheme;
    }
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  });

  useEffect(() => {
    if (theme === 'light') {
      document.documentElement.classList.add('light');
    } else {
      document.documentElement.classList.remove('light');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const fetchNextRiddle = useCallback(async () => {
    if (!selectedCategory) {
        setError("Category not selected.");
        return;
    }
    setIsLoading(true);
    setError(null);
    setRiddle(null);
    setAnswered(false);
    setIsCorrect(null);
    setSelectedOption(null);
    setShuffledOptions([]);

    try {
      const newRiddle = await generateRiddle(selectedCategory);
      setRiddle(newRiddle);
      const allOptions = shuffleArray([...newRiddle.options, newRiddle.answer]);
      setShuffledOptions(allOptions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      setGameState('finished'); // End game on error
    } finally {
      setIsLoading(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    // Fetches the very first riddle when the game starts.
    if (gameState === 'playing' && riddleCount === 1 && !riddle && !isLoading) {
      fetchNextRiddle();
    }
  }, [gameState, riddleCount, riddle, isLoading, fetchNextRiddle]);


  const handleStartGame = (category: string) => {
    setSelectedCategory(category);
    setScore(0);
    setRiddleCount(1);
    setGameState('playing');
  };

  const handlePlayAgain = () => {
    setGameState('idle');
    setScore(0);
    setRiddleCount(0);
    setRiddle(null);
    setError(null);
    setSelectedCategory(null);
    setAnswered(false);
    setIsCorrect(null);
    setSelectedOption(null);
    setShuffledOptions([]);
  };
  
  const handleAnswerSelect = (option: string) => {
    if (answered || !riddle) return;

    setAnswered(true);
    setSelectedOption(option);
    
    let wasCorrect = false;
    if (option === riddle.answer) {
      setIsCorrect(true);
      setScore(prev => prev + 1);
      wasCorrect = true;
    } else {
      setIsCorrect(false);
      if(navigator.vibrate) {
        navigator.vibrate(200);
      }
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
    }

    // Move to next state after a delay
    setTimeout(() => {
        if (riddleCount < TOTAL_RIDDLES) {
            setRiddleCount(prev => prev + 1);
            fetchNextRiddle();
        } else {
            setGameState('finished');
        }
    }, wasCorrect ? 2500 : 1500); // Longer delay to enjoy confetti
  };
  
  const renderGameState = () => {
    switch(gameState) {
        case 'playing':
            return (
                <>
                    <div className="w-full max-w-2xl mx-auto mb-4 px-2 flex justify-between items-center animate-fade-in">
                        <div className="text-lg font-bold urdu-font" style={{color: 'var(--accent-text)'}} dir="rtl">سکور: <span className="text-xl font-sans" style={{color: 'var(--text-color)'}}>{score}</span></div>
                        <div className="text-lg font-bold urdu-font" style={{color: 'var(--accent-text-muted)'}} dir="rtl">پہیلی: <span className="text-xl font-sans" style={{color: 'var(--text-color)'}}>{riddleCount} / {TOTAL_RIDDLES}</span></div>
                    </div>
                    <div className="w-full min-h-[350px] flex items-center justify-center">
                        {isLoading && <Spinner />}
                        {error && <p className="text-red-400 bg-red-900/50 p-4 rounded-lg">{error}</p>}
                        {riddle && (
                            <RiddleCard
                                riddle={riddle.riddle}
                                answer={riddle.answer}
                                options={shuffledOptions}
                                answered={answered}
                                selectedOption={selectedOption}
                                onAnswerSelect={handleAnswerSelect}
                            />
                        )}
                    </div>
                </>
            );
        case 'finished':
             return (
                 <div className="text-center p-8 rounded-xl shadow-2xl animate-fade-in border" dir="rtl" style={{backgroundColor: 'var(--card-bg)', borderColor: 'var(--border-color)', backdropFilter: 'blur(10px)'}}>
                    <h2 className="text-4xl urdu-font font-bold mb-4" style={{color: 'var(--accent-text)'}}>کھیل ختم!</h2>
                    <p className="text-2xl mb-2 urdu-font" style={{color: 'var(--text-color)'}}>آپ کا فائنل سکور</p>
                    <p className="text-6xl font-bold mb-8 font-sans" style={{color: 'var(--accent-text-muted)'}}>{score} <span className="text-3xl" style={{color: 'var(--text-color-muted)'}}>/ {TOTAL_RIDDLES}</span></p>
                    {error && <p className="text-red-400 bg-red-900/50 p-4 rounded-lg mb-6">{error}</p>}
                    <button
                        onClick={handlePlayAgain}
                        className="px-8 py-4 bg-teal-600 text-white font-bold rounded-lg shadow-lg hover:bg-teal-500 transition-all duration-300 transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-4 focus:ring-teal-400 focus:ring-opacity-50 urdu-font text-2xl"
                    >
                        دوبارہ کھیلیں
                    </button>
                </div>
            )
        case 'idle':
        default:
            return (
                <div className="text-center p-8 animate-fade-in" dir="rtl">
                    <h2 className="text-5xl urdu-font mb-4" style={{ color: 'var(--accent-text-muted)' }}>ایک قسم منتخب کریں</h2>
                    <p className="mb-8 max-w-md mx-auto urdu-font text-xl" style={{ color: 'var(--text-color-muted)' }}>آپ کس قسم کی پہیلیاں حل کرنا چاہتے ہیں؟</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-2xl mx-auto">
                      {categories.map(cat => (
                         <button
                            key={cat.name}
                            onClick={() => handleStartGame(cat.name)}
                            className={`w-full px-6 py-4 text-white font-bold rounded-lg shadow-lg transition-all duration-300 transform hover:scale-105 active:scale-95 focus:outline-none focus:ring-4 focus:ring-opacity-50 urdu-font text-2xl ${cat.color}`}
                         >
                           {cat.urduName}
                         </button>
                      ))}
                    </div>
                </div>
            )
    }
  }


  return (
    <div className={`min-h-screen flex flex-col items-center justify-center p-4 selection:bg-teal-500 ${isShaking ? 'shake' : ''}`}>
      {isCorrect && <Confetti />}
       <ThemeSwitcher theme={theme} setTheme={setTheme} />
      <div className="w-full max-w-2xl mx-auto flex flex-col items-center">
        <Header />
        <main className="mt-8 text-center w-full flex-grow flex flex-col justify-center">
          {renderGameState()}
        </main>
      </div>
    </div>
  );
};

export default App;