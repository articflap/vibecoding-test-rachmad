import { useEffect } from 'react';

/**
 * Invokes a callback when the Escape key is pressed while active.
 * Cleans up the listener automatically on unmount or deactivation.
 * @param {boolean} isActive
 * @param {() => void} onEscape
 */
export function useEscapeKey(isActive, onEscape) {
  useEffect(() => {
    if (!isActive) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onEscape();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive, onEscape]);
}
