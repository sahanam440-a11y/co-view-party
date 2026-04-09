// Blocked name patterns - these names cannot be used to create or join rooms
const BLOCKED_PATTERNS = [/jhon/i, /john/i];

export const isNameBlocked = (name: string): boolean => {
  const trimmed = name.trim();
  return BLOCKED_PATTERNS.some((pattern) => pattern.test(trimmed));
};

export const BLOCKED_NAME_MESSAGE = 'This name is not allowed. Please use a different name.';
