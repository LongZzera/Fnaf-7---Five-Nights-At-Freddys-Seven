import React, { useEffect, useState } from 'react';
import { Language } from '../types';

interface MainMenuProps {
  onStart: () => void;
  onContinue: () => void;
  language: Language;
  setLanguage: (lang: Language) => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ onStart, onContinue, language, setLanguage }) => {
  const [savedNight, setSavedNight] = useState<number>(1);

  useEffect(() => {
    const save = localStorage.getItem('fnaf7_save_data');
    if (save) {
      setSavedNight(parseInt(save, 10));
    }
  }, []);

  return (
    <div className="fixed inset-0 bg-black flex flex-col items-start justify-center text-white z-40 overflow-hidden pl-10 md:pl-32">
      {/* Background Atmosphere - FNAF 4 Style (Dark House/Outdoor) */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-gray-900 via-black to-black"></div>
      
      {/* Fog/Mist Animation */}
      <div className="absolute inset-0 z-0 opacity-30 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-0 w-[200%] h-full bg-gradient-to-r from-transparent via-gray-800 to-transparent animate-[drift_20s_linear_infinite] opacity-20 filter blur-3xl"></div>
      </div>

      {/* Floating Dust Particles */}
      <div className="absolute inset-0 pointer-events-none z-0">
        {[...Array(30)].map((_, i) => (
          <div
            key={i}
            className="absolute bg-gray-600 rounded-full opacity-40 animate-pulse"
            style={{
              width: Math.random() * 4 + 'px',
              height: Math.random() * 4 + 'px',
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDuration: `${3 + Math.random() * 5}s`,
              animationDelay: `${Math.random() * 2}s`
            }}
          />
        ))}
      </div>

      {/* Title with Glitch Effect */}
      <div className="z-10 mb-12 relative group">
        <h1 className="text-6xl md:text-9xl font-horror text-red-800 tracking-tighter transform group-hover:scale-105 transition-transform duration-700 drop-shadow-[0_5px_5px_rgba(0,0,0,1)]">
          Five Nights<br/>
          <span className="text-red-600">at Freddy's 7</span>
        </h1>
        {/* Glitch Overlay */}
        <h1 className="absolute top-0 left-0 text-6xl md:text-9xl font-horror text-red-500 tracking-tighter opacity-0 animate-[glitch_2s_infinite] pointer-events-none mix-blend-screen">
          Five Nights<br/>
          <span className="text-red-400">at Freddy's 7</span>
        </h1>
      </div>

      {/* Menu Options */}
      <div className="flex flex-col gap-6 z-10 w-full max-w-md">
        <button
          onClick={onStart}
          className="text-3xl md:text-4xl font-bold font-mono text-gray-400 hover:text-white hover:pl-4 transition-all duration-200 text-left relative group"
        >
          <span className="opacity-0 group-hover:opacity-100 absolute -left-6 text-red-600">&gt;</span>
          {language === 'EN' ? 'New Game' : 'Novo Jogo'}
        </button>
        
        <button
          onClick={onContinue}
          className="text-3xl md:text-4xl font-bold font-mono text-gray-400 hover:text-white hover:pl-4 transition-all duration-200 text-left relative group"
        >
           <span className="opacity-0 group-hover:opacity-100 absolute -left-6 text-red-600">&gt;</span>
           {language === 'EN' ? 'Continue' : 'Continuar'} <span className="text-sm text-gray-700 ml-2 block md:inline">{language === 'EN' ? 'Night' : 'Noite'} {savedNight}</span>
        </button>

        {/* Language Selector */}
        <div className="mt-8 flex gap-4">
             <button 
                onClick={() => setLanguage('EN')}
                className={`text-xl font-mono px-4 py-2 border ${language === 'EN' ? 'border-red-600 text-white bg-red-900/30' : 'border-gray-600 text-gray-500'}`}
             >
                 ENGLISH
             </button>
             <button 
                onClick={() => setLanguage('PT')}
                className={`text-xl font-mono px-4 py-2 border ${language === 'PT' ? 'border-green-600 text-white bg-green-900/30' : 'border-gray-600 text-gray-500'}`}
             >
                 PORTUGUÊS
             </button>
        </div>
      </div>

      {/* Copyright */}
      <div className="absolute bottom-4 right-4 text-xs text-gray-800 font-mono">
        &copy; 2025 Fazbear Entertainment
      </div>
      
      <style>{`
        @keyframes drift {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0%); }
        }
        @keyframes glitch {
          0% { opacity: 0; transform: translate(0); }
          2% { opacity: 0.8; transform: translate(-2px, 2px); }
          4% { opacity: 0; transform: translate(0); }
          6% { opacity: 0; transform: translate(0); }
          8% { opacity: 0.8; transform: translate(2px, -2px); }
          10% { opacity: 0; transform: translate(0); }
          100% { opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default MainMenu;