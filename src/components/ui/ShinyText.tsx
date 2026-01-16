'use client';
import React from 'react';

interface ShinyTextProps {
  text: string;
  disabled?: boolean;
  speed?: number;
  className?: string;
}

const ShinyText: React.FC<ShinyTextProps> = ({ text, disabled = false, speed = 5, className = '' }) => {
  const animationDuration = `${speed}s`;

  return (
    <>
      {/* 1. We inject the keyframes directly here so it ALWAYS works */}
      <style jsx>{`
        @keyframes shiny-text-anim {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>

      <div
        className={`inline-block ${className}`}
        style={{
          // 2. Force text transparency so the background shows through
          color: 'transparent',
          
          // 3. Define the gradient (Grey -> White -> Grey)
          backgroundImage: 'linear-gradient(120deg, #b5b5b5a4 40%, #ffffff 50%, #b5b5b5a4 60%)',
          backgroundSize: '200% 100%',
          
          // 4. Standard properties for clipping background to text
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          
          // 5. Apply the animation directly in the style tag
          // If disabled is true, we set animation to 'none'
          animation: disabled ? 'none' : `shiny-text-anim ${animationDuration} linear infinite`
        }}
      >
        {text}
      </div>
    </>
  );
};

export default ShinyText;

// tailwind.config.js
// module.exports = {
//   theme: {
//     extend: {
//       keyframes: {
//         shine: {
//           '0%': { 'background-position': '100%' },
//           '100%': { 'background-position': '-100%' },
//         },
//       },
//       animation: {
//         shine: 'shine 5s linear infinite',
//       },
//     },
//   },
//   plugins: [],
// };
