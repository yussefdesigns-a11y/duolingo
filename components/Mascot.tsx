import React from 'react';

interface MascotProps {
  emotion?: 'happy' | 'confused' | 'excited' | 'sad';
  size?: number;
}

export const Mascot: React.FC<MascotProps> = ({ emotion = 'happy', size = 100 }) => {
  // Simple Gecko-like character
  const getColor = () => {
    switch(emotion) {
      case 'sad': return '#94a3b8'; // slate
      case 'confused': return '#fbbf24'; // amber
      default: return '#4ade80'; // green
    }
  };

  return (
    <svg width={size} height={size} viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Body */}
      <path d="M100 180C144.183 180 180 144.183 180 100C180 55.8172 144.183 20 100 20C55.8172 20 20 55.8172 20 100C20 144.183 55.8172 180 100 180Z" fill={getColor()}/>
      
      {/* Eyes */}
      <circle cx="70" cy="80" r="15" fill="white"/>
      <circle cx="130" cy="80" r="15" fill="white"/>
      
      {/* Pupils */}
      <circle cx={emotion === 'confused' ? "75" : "70"} cy="80" r="5" fill="black"/>
      <circle cx={emotion === 'confused' ? "125" : "130"} cy="80" r="5" fill="black"/>

      {/* Mouth */}
      {emotion === 'happy' && <path d="M70 120C70 120 85 140 100 140C115 140 130 120 130 120" stroke="black" strokeWidth="8" strokeLinecap="round"/>}
      {emotion === 'excited' && <path d="M70 120C70 120 85 150 100 150C115 150 130 120 130 120" stroke="black" strokeWidth="8" strokeLinecap="round" fill="white"/>}
      {emotion === 'sad' && <path d="M70 140C70 140 85 120 100 120C115 120 130 140 130 140" stroke="black" strokeWidth="8" strokeLinecap="round"/>}
      {emotion === 'confused' && <circle cx="100" cy="130" r="10" fill="black"/>}

      {/* Highlights */}
      <circle cx="160" cy="50" r="10" fill="white" fillOpacity="0.5"/>
    </svg>
  );
};