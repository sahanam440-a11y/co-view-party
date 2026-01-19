import { useEffect, useState } from 'react';

const generateSessionId = () => {
  return (
    'session_' +
    Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15)
  );
};

const generateColor = () => {
  const colors = [
    '#ef4444',
    '#f97316',
    '#eab308',
    '#22c55e',
    '#14b8a6',
    '#06b6d4',
    '#3b82f6',
    '#6366f1',
    '#8b5cf6',
    '#a855f7',
    '#ec4899',
    '#f43f5e',
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

const safeStorage = {
  get(key: string) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Ignore storage write failures (e.g. restricted browser modes)
    }
  },
};

export const useSession = () => {
  // Read stored values synchronously to avoid a "blank" first render (important for mobile)
  const [sessionId, setSessionId] = useState<string>(() => safeStorage.get('session_id') || '');
  const [userName, setUserName] = useState<string>(() => safeStorage.get('user_name') || '');
  const [userColor, setUserColor] = useState<string>(() => safeStorage.get('user_color') || '');

  useEffect(() => {
    let storedSessionId = safeStorage.get('session_id');
    const storedUserName = safeStorage.get('user_name');
    let storedUserColor = safeStorage.get('user_color');

    if (!storedSessionId) {
      storedSessionId = generateSessionId();
      safeStorage.set('session_id', storedSessionId);
    }

    if (!storedUserColor) {
      storedUserColor = generateColor();
      safeStorage.set('user_color', storedUserColor);
    }

    setSessionId(storedSessionId);
    setUserName(storedUserName || '');
    setUserColor(storedUserColor);
  }, []);

  const updateUserName = (name: string) => {
    safeStorage.set('user_name', name);
    setUserName(name);
  };

  return { sessionId, userName, userColor, updateUserName };
};
