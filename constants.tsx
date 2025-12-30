
import React from 'react';

export const COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', 
  '#F7DC6F', '#BB8FCE', '#82E0AA', '#F1948A', '#AED6F1'
];

export const TUK_FRANCIS_PARTS = {
  Suit: () => (
    <g>
      <path d="M20 80 Q50 100 80 80 L85 110 L15 110 Z" fill="#1a365d" />
      <path d="M45 80 L55 80 L50 105 Z" fill="#e53e3e" /> {/* Red Tie */}
      <path d="M40 80 L50 90 L60 80" fill="none" stroke="#fff" strokeWidth="2" /> {/* Collar */}
    </g>
  ),
  Face: ({ isWailing }: { isWailing?: boolean }) => (
    <g>
      <circle cx="50" cy="50" r="35" fill="#fbd38d" stroke="#2d3748" strokeWidth="2" />
      {!isWailing ? (
        <>
          {/* Stern Boss Eyes */}
          <path d="M35 40 L45 45" stroke="#000" strokeWidth="3" />
          <path d="M55 45 L65 40" stroke="#000" strokeWidth="3" />
          <circle cx="40" cy="50" r="3" fill="#000" />
          <circle cx="60" cy="50" r="3" fill="#000" />
          {/* Stern Mouth */}
          <path d="M40 70 Q50 65 60 70" fill="none" stroke="#000" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : (
        <>
          {/* Wailing Eyes */}
          <path d="M35 45 L45 55 M45 45 L35 55" stroke="#c53030" strokeWidth="3" />
          <path d="M55 45 L65 55 M65 45 L55 55" stroke="#c53030" strokeWidth="3" />
          {/* Wide Wailing Mouth */}
          <circle cx="50" cy="70" r="10" fill="#742a2a" />
          {/* Tears */}
          <circle cx="40" cy="60" r="4" fill="#63b3ed" />
          <circle cx="60" cy="60" r="4" fill="#63b3ed" />
        </>
      )}
    </g>
  ),
  Hair: () => (
     <g>
       {/* Receding Hairline / Boss style */}
       <path d="M20 40 Q50 15 80 40" fill="none" stroke="#4a5568" strokeWidth="4" strokeLinecap="round" />
       <path d="M15 50 L20 40" stroke="#4a5568" strokeWidth="4" />
       <path d="M85 50 L80 40" stroke="#4a5568" strokeWidth="4" />
     </g>
  )
};

export const DECOY_PARTS = {
  Body: ({ color }: { color: string }) => <circle cx="50" cy="50" r="30" fill={color} stroke="#333" strokeWidth="1" />,
  Eyes: () => (
    <g>
      <circle cx="40" cy="45" r="4" fill="#000" />
      <circle cx="60" cy="45" r="4" fill="#000" />
    </g>
  ),
  Smile: () => <path d="M40 60 Q50 70 60 60" fill="none" stroke="#000" strokeWidth="2" strokeLinecap="round" />
};
