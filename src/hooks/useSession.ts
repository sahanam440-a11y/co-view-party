import { useState, useEffect } from 'react';

const generateSessionId = () => {
  return 'session_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

const generateColor = () => {
  const colors = [
    '#ef4444', '#f97316', '#eab308', '#22c55e', '#14b8a6',
    '#06b6d4', '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7',
    '#ec4899', '#f43f5e'
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

export const useSession = () => {
  const [sessionId, setSessionId] = useState<string>('');
  const [userName, setUserName] = useState<string>('');
  const [userColor, setUserColor] = useState<string>('');

  useEffect(() => {
    let storedSessionId = localStorage.getItem('session_id');
    let storedUserName = localStorage.getItem('user_name');
    let storedUserColor = localStorage.getItem('user_color');

    if (!storedSessionId) {
      storedSessionId = generateSessionId();
      localStorage.setItem('session_id', storedSessionId);
    }

    if (!storedUserColor) {
      storedUserColor = generateColor();
      localStorage.setItem('user_color', storedUserColor);
    }

    setSessionId(storedSessionId);
    setUserName(storedUserName || '');
    setUserColor(storedUserColor);
  }, []);

  const updateUserName = (name: string) => {
    localStorage.setItem('user_name', name);
    setUserName(name);
  };

  return { sessionId, userName, userColor, updateUserName };
};
