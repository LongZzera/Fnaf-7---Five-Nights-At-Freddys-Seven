import React, { useEffect, useState } from 'react';

interface IntroSequenceProps {
  onComplete: () => void;
}

const IntroSequence: React.FC<IntroSequenceProps> = ({ onComplete }) => {
  const [step, setStep] = useState<number>(0);

  useEffect(() => {
    // Timeline
    // 0: Start (Black)
    // 1: Show "6" (2s)
    // 2: Slide "6", Show "7" -> "67"
    // 3: Fade out "6" -> "7" (3s)
    // 4: Complete

    const t1 = setTimeout(() => setStep(1), 500); // Initial delay
    const t2 = setTimeout(() => setStep(2), 2500); // After 2s of showing 6
    const t3 = setTimeout(() => setStep(3), 4000); // Brief moment of 67, then fade 6
    const t4 = setTimeout(() => {
        onComplete();
    }, 7000); // 3s of seeing just 7

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [onComplete]);

  return (
    <div className="fixed inset-0 bg-black flex items-center justify-center z-50">
      <div className="relative font-horror text-white text-9xl flex items-center">
        {/* The Number 6 */}
        <span
          className={`transition-all duration-1000 transform ${
            step >= 2 ? '-translate-x-12' : 'translate-x-0'
          } ${step >= 3 ? 'opacity-0' : 'opacity-100'} ${step < 1 ? 'opacity-0' : ''}`}
        >
          6
        </span>

        {/* The Number 7 */}
        <span
          className={`transition-opacity duration-1000 absolute left-1/2 ml-4 ${
            step >= 2 ? 'opacity-100' : 'opacity-0'
          }`}
        >
          7
        </span>
      </div>
    </div>
  );
};

export default IntroSequence;