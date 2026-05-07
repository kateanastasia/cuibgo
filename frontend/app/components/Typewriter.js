"use client";

import { useState, useEffect } from 'react';

export default function Typewriter({ words, period = 2000, color = 'var(--primary-color)' }) {
  const [text, setText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [loopNum, setLoopNum] = useState(0);
  const [typingSpeed, setTypingSpeed] = useState(150);

  useEffect(() => {
    let timer = setTimeout(() => {
      handleType();
    }, typingSpeed);
    return () => clearTimeout(timer);
  }, [text, isDeleting, loopNum, typingSpeed]);

  const handleType = () => {
    const i = loopNum % words.length;
    const fullText = words[i];

    setText(isDeleting ? fullText.substring(0, text.length - 1) : fullText.substring(0, text.length + 1));

    let newSpeed = 150 - Math.random() * 50;

    if (isDeleting) {
      newSpeed /= 2; // type faster when deleting
    }

    if (!isDeleting && text === fullText) {
      setIsDeleting(true);
      newSpeed = period; // Pause at the end before deleting
    } else if (isDeleting && text === '') {
      setIsDeleting(false);
      setLoopNum(loopNum + 1);
      newSpeed = 500; // Pause before typing the next word
    }

    setTypingSpeed(newSpeed);
  };

  return (
    <span style={{ color: color }}>
      {text}
      <span style={{ borderRight: `0.08em solid ${color}`, animation: 'blink-cursor 1s step-end infinite' }}></span>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes blink-cursor {
          0%, 100% { border-color: transparent; }
          50% { border-color: ${color}; }
        }
      `}} />
    </span>
  );
}
