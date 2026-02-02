
import React from 'react';
import { motion } from 'framer-motion';

interface GhantiProps {
  isRinging: boolean;
  onRing: () => void;
}

const Ghanti: React.FC<GhantiProps> = ({ isRinging, onRing }) => {
  return (
    <div className="relative cursor-pointer group" onClick={onRing}>
      {/* Visual Glow Effect */}
      <motion.div
        animate={{ 
          opacity: isRinging ? [0, 0.5, 0] : 0,
          scale: isRinging ? [0.8, 1.2, 0.8] : 0.8
        }}
        className="absolute inset-0 bg-amber-400/20 blur-3xl rounded-full"
      />

      {/* Hanging Chain */}
      <div className="absolute top-[-200px] left-1/2 -translate-x-1/2 w-1.5 h-[210px] bg-gradient-to-b from-stone-900 via-amber-900/40 to-amber-700/80 rounded-full" />
      
      {/* The Bell Container */}
      <motion.div
        animate={{ 
          rotate: isRinging ? [-15, 12, -8, 5, 0] : 0,
          y: isRinging ? [0, -5, 0] : 0
        }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 origin-top"
      >
        <svg
          width="180"
          height="220"
          viewBox="0 0 180 220"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-2xl filter drop-shadow-[0_20px_40px_rgba(0,0,0,0.8)]"
        >
          {/* Top Hook */}
          <circle cx="90" cy="20" r="10" stroke="#78350f" strokeWidth="4" />
          
          {/* Main Bell Body */}
          <defs>
            <linearGradient id="bellGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#92400e" />
              <stop offset="30%" stopColor="#d97706" />
              <stop offset="50%" stopColor="#fbbf24" />
              <stop offset="70%" stopColor="#d97706" />
              <stop offset="100%" stopColor="#92400e" />
            </linearGradient>
            <filter id="innerShadow">
              <feOffset dx="0" dy="4" />
              <feGaussianBlur stdDeviation="4" result="offset-blur" />
              <feComposite operator="out" in="SourceGraphic" in2="offset-blur" result="inverse" />
              <feFlood floodColor="black" floodOpacity="0.5" result="color" />
              <feComposite operator="in" in="color" in2="inverse" result="shadow" />
              <feComposite operator="over" in="shadow" in2="SourceGraphic" />
            </filter>
          </defs>

          {/* Body */}
          <path
            d="M90 40C50 40 40 80 40 120C40 150 20 180 20 180H160C160 180 140 150 140 120C140 80 130 40 90 40Z"
            fill="url(#bellGradient)"
            stroke="#451a03"
            strokeWidth="1"
            filter="url(#innerShadow)"
          />
          
          {/* Lip of the bell */}
          <rect x="15" y="180" width="150" height="15" rx="7.5" fill="url(#bellGradient)" stroke="#451a03" strokeWidth="1" />
          
          {/* Ringer / Clapper */}
          <motion.circle
            cx="90"
            cy="195"
            r="12"
            fill="#451a03"
            animate={{ 
              x: isRinging ? [-20, 15, -10, 5, 0] : 0,
            }}
            transition={{ duration: 0.5 }}
          />

          {/* Decorative Rings */}
          <path d="M48 90C48 90 70 85 90 85C110 85 132 90 132 90" stroke="#451a03" strokeOpacity="0.2" strokeWidth="2" strokeLinecap="round" />
          <path d="M42 130C42 130 70 125 90 125C110 125 138 130 138 130" stroke="#451a03" strokeOpacity="0.2" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </motion.div>
    </div>
  );
};

export default Ghanti;
