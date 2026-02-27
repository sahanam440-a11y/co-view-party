import { useEffect, useState } from 'react';

// Cryptographically secure session ID generation using Web Crypto API
const generateSessionId = (): string => {
  try {
    const array = new Uint8Array(16);
    crypto.getRandomValues(array);
    const hex = Array.from(array, (byte) => byte.toString(16).padStart(2, '0')).join('');
    return `session_${hex}`;
  } catch {
    // Fallback for older devices without crypto API
    const hex = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    return `session_${hex}`;
  }
};

// Use crypto for color selection as well
const generateColor = (): string => {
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
  const array = new Uint8Array(1);
  crypto.getRandomValues(array);
  return colors[array[0] % colors.length];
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
    // Sanitize and limit username length
    const sanitized = name.trim().slice(0, 50);
    safeStorage.set('user_name', sanitized);
    setUserName(sanitized);
  };

  return { sessionId, userName, userColor, updateUserName };
};
