import React, { useState, useEffect } from 'react';
import IntroSequence from './components/IntroSequence';
import MainMenu from './components/MainMenu';
import GameLoop from './components/GameLoop';
import NightTransition from './components/NightTransition';
import { AppState, Language } from './types';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.INTRO);
  const [deathCause, setDeathCause] = useState<string>('');
  const [currentNight, setCurrentNight] = useState<number>(1);
  const [language, setLanguage] = useState<Language>('EN');

  useEffect(() => {
    // Global keyboard listener for Mask (Spacebar) if in game
    const handleKeyDown = (e: KeyboardEvent) => {
        if (e.code === 'Space' && appState === AppState.GAME) {
            e.preventDefault();
        }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [appState]);

  const handleIntroComplete = () => {
    setAppState(AppState.MENU);
  };

  const handleStartGame = () => {
    setCurrentNight(1); 
    setAppState(AppState.GAME);
  };

  const handleContinue = () => {
    const save = localStorage.getItem('fnaf7_save_data');
    if (save) {
        setCurrentNight(parseInt(save, 10));
    }
    setAppState(AppState.GAME);
  };

  const handleGameOver = (killer: string) => {
    setDeathCause(killer);
    setAppState(AppState.GAMEOVER);
  };

  const handleVictory = () => {
      // 6 AM reached
      setAppState(AppState.VICTORY);

      // Play chime then go to transition
      setTimeout(() => {
          setAppState(AppState.TRANSITION);
      }, 4000);
  };

  const handleTransitionComplete = () => {
      const nextNight = currentNight + 1;
      const saveNight = Math.min(7, nextNight);
      localStorage.setItem('fnaf7_save_data', saveNight.toString());
      
      if (nextNight > 7) {
          // Game Completed Loop
          setAppState(AppState.MENU);
          setCurrentNight(1);
      } else {
          setCurrentNight(nextNight);
          setAppState(AppState.GAME);
      }
  };

  const handleRetry = () => {
    setAppState(AppState.MENU);
  };

  return (
    <div className="w-screen h-screen bg-black overflow-hidden relative">
      {appState === AppState.INTRO && (
        <IntroSequence onComplete={handleIntroComplete} />
      )}

      {appState === AppState.MENU && (
        <MainMenu 
            onStart={handleStartGame} 
            onContinue={handleContinue} 
            language={language}
            setLanguage={setLanguage}
        />
      )}

      {appState === AppState.GAME && (
        <GameLoop 
            night={currentNight} 
            language={language}
            onGameOver={handleGameOver} 
            onVictory={handleVictory} 
        />
      )}

      {appState === AppState.TRANSITION && (
          <NightTransition completedNight={currentNight} onComplete={handleTransitionComplete} />
      )}

      {appState === AppState.GAMEOVER && (
        <div className="absolute inset-0 bg-red-950 flex flex-col items-center justify-center text-center z-50">
            <h1 className="text-9xl font-horror text-black animate-bounce mb-4">GAME OVER</h1>
            <div className="w-full h-64 bg-black flex items-center justify-center mb-8 overflow-hidden relative">
                 {/* Static Noise Effect */}
                 <div className="absolute inset-0 opacity-30 bg-white mix-blend-overlay animate-pulse"></div>
                 <p className="text-red-600 text-4xl font-mono">{deathCause} got you.</p>
            </div>
            <button 
                onClick={handleRetry}
                className="px-8 py-4 bg-gray-800 text-white font-bold text-2xl hover:bg-white hover:text-black transition-colors"
            >
                TRY AGAIN
            </button>
        </div>
      )}

      {appState === AppState.VICTORY && (
          <div className="absolute inset-0 bg-black flex items-center justify-center z-50">
              <div className="text-center">
                  <h1 className="text-9xl font-horror text-white animate-pulse">6 AM</h1>
                  <p className="text-2xl text-gray-400 mt-4 font-mono">Surviving Night {currentNight}...</p>
                  <div className="text-yellow-500 text-6xl mt-8">🎉</div>
              </div>
          </div>
      )}
    </div>
  );
};

export default App;