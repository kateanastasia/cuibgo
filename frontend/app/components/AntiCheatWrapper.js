"use client";

import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';

export default function AntiCheatWrapper({ children, sessionId, sessionType, studentId }) {
  const socketRef = useRef();

  useEffect(() => {
    socketRef.current = io('http://localhost:5000');

    // Notify joining
    socketRef.current.emit('join_session', {
      sessionId,
      studentId,
      sessionType
    });

    const handleVisibilityChange = () => {
      if (document.hidden) {
        socketRef.current.emit('student_activity_flag', {
          sessionId,
          studentId,
          sessionType,
          eventType: 'tab_switched'
        });
      }
    };

    const handleBlur = () => {
      socketRef.current.emit('student_activity_flag', {
        sessionId,
        studentId,
        sessionType,
        eventType: 'minimized'
      });
    };

    let idleTimeout;
    const resetIdleTimer = () => {
      clearTimeout(idleTimeout);
      idleTimeout = setTimeout(() => {
        socketRef.current.emit('student_activity_flag', {
          sessionId,
          studentId,
          sessionType,
          eventType: 'idle'
        });
      }, 60000); // 1 minute idle triggers flag
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('mousemove', resetIdleTimer);
    window.addEventListener('keydown', resetIdleTimer);

    resetIdleTimer();

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('mousemove', resetIdleTimer);
      window.removeEventListener('keydown', resetIdleTimer);
      clearTimeout(idleTimeout);
      
      socketRef.current.disconnect();
    };
  }, [sessionId, sessionType, studentId]);

  return <>{children}</>;
}
