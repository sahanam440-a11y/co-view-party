import { useEffect } from 'react';

/**
 * Web-based screenshot deterrents.
 * NOTE: These do NOT fully prevent screenshots in browsers — that's technically impossible.
 * For true screenshot blocking, use FLAG_SECURE on Android native (see MainActivity.java).
 */
export const useScreenshotProtection = () => {
  useEffect(() => {
    // 1. Disable right-click context menu
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    // 2. Disable common screenshot/copy shortcuts
    const handleKeyDown = (e: KeyboardEvent) => {
      // PrintScreen
      if (e.key === 'PrintScreen') {
        e.preventDefault();
      }
      // Ctrl+Shift+S (Windows screenshot), Cmd+Shift+3/4/5 (Mac screenshots)
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && ['s', 'S', '3', '4', '5'].includes(e.key)) {
        e.preventDefault();
      }
      // Ctrl+P (print)
      if ((e.ctrlKey || e.metaKey) && e.key === 'p') {
        e.preventDefault();
      }
    };

    // 3. Blur content when tab loses focus (deters screen recording/alt-tab screenshots)
    const handleVisibilityChange = () => {
      const root = document.getElementById('root');
      if (!root) return;
      if (document.hidden) {
        root.style.filter = 'blur(30px)';
        root.style.transition = 'filter 0.1s';
      } else {
        root.style.filter = 'none';
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // 4. Add CSS to prevent text/image selection (makes casual copying harder)
    const style = document.createElement('style');
    style.id = 'screenshot-protection';
    style.textContent = `
      body {
        -webkit-user-select: none !important;
        -moz-user-select: none !important;
        -ms-user-select: none !important;
        user-select: none !important;
      }
      input, textarea, [contenteditable="true"] {
        -webkit-user-select: text !important;
        -moz-user-select: text !important;
        -ms-user-select: text !important;
        user-select: text !important;
      }
      @media print {
        body { display: none !important; }
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      const el = document.getElementById('screenshot-protection');
      if (el) el.remove();
    };
  }, []);
};
