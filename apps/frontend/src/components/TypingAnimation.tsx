'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';

interface TypingAnimationProps {
  text: string;
  speed?: number;
  delay?: number;
  onComplete?: () => void;
}

export default function TypingAnimation({ 
  text, 
  speed = 100, 
  delay = 0,
  onComplete 
}: TypingAnimationProps) {
  const [displayText, setDisplayText] = useState('');
  const [showCursor, setShowCursor] = useState(true);

  const startTyping = useCallback(() => {
    let currentIndex = 0;
    let timeoutId: NodeJS.Timeout;
    
    const typeNextChar = () => {
      if (currentIndex < text.length) {
        setDisplayText(text.substring(0, currentIndex + 1));
        currentIndex++;
        timeoutId = setTimeout(typeNextChar, speed);
      } else {
        // After typing is complete, stop cursor and call onComplete
        setTimeout(() => {
          setShowCursor(false);
          onComplete?.();
        }, 1000);
      }
    };
    
    typeNextChar();
    
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [text, speed, onComplete]);

  useEffect(() => {
    const startTimer = setTimeout(() => {
      const cleanup = startTyping();
      return cleanup;
    }, delay);

    return () => clearTimeout(startTimer);
  }, [startTyping, delay]);

  return (
    <span className="relative inline-block no-underline">
      <span className="no-underline">
        {displayText}
      </span>
      {showCursor && (
        <motion.span
          animate={{ opacity: [1, 0, 1] }}
          transition={{ 
            duration: 0.6, 
            repeat: Infinity, 
            repeatType: "reverse",
            ease: "easeInOut"
          }}
          className="inline-block w-0.5 h-8 bg-gray-700 ml-1 align-middle"
        />
      )}
    </span>
  );
}

