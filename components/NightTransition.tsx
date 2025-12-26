import React, { useEffect, useState } from 'react';

interface NightTransitionProps {
  completedNight: number;
  onComplete: () => void;
}

const NightTransition: React.FC<NightTransitionProps> = ({ completedNight, onComplete }) => {
  const [step, setStep] = useState<number>(0);
  const nextNight = completedNight + 1;

  useEffect(() => {
    // Timeline similar to Intro
    // 0: Start (Black)
    // 1: Show "Night X"
    // 2: Glitch/Transform to "Night X+1"
    // 3: Fade out
    // 4: Complete

    const t1 = setTimeout(() => setStep(1), 500); 
    const t2 = setTimeout(() => setStep(2), 3000); 
    const t3 = setTimeout(() => setStep(3), 5000); 
    const t4 = setTimeout(() => {
        onComplete();
    }, 7000); 

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-black flex items-center justify-center z-50 select-none cursor-none">
      <div className="relative font-horror text-white text-6xl md:text-8xl flex items-center gap-4">
        
        {/* "NIGHT" Text */}
        <span className={`transition-opacity duration-1000 ${step >= 1 && step < 3 ? 'opacity-100' : 'opacity-0'}`}>
          NIGHT
        </span>

        <div className="relative w-32 h-32 flex items-center justify-center">
            {/* The Old Number */}
            <span
            className={`absolute transition-all duration-500 transform font-bold ${
                step === 1 ? 'opacity-100 scale-100 translate-x-0' : 
                step >= 2 ? 'opacity-0 translate-y-12 rotate-12' : 'opacity-0'
            }`}
            >
            {completedNight}
            </span>

            {/* The New Number */}
            <span
            className={`absolute transition-all duration-200 transform font-bold text-red-600 ${
                step >= 2 && step < 3 ? 'opacity-100 scale-125 animate-pulse' : 'opacity-0 scale-50'
            }`}
            >
            {nextNight}
            </span>
        </div>
      </div>
      
      {/* Static Noise Overlay during transition */}
      {step === 2 && (
          <div className="absolute inset-0 bg-white opacity-10 mix-blend-overlay animate-pulse pointer-events-none"></div>
      )}
    </div>
  );
};

export default NightTransition;