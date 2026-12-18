import { useEffect, useRef } from 'react';

/**
 * Invokes a callback when the Escape key is pressed while active.
 * Uses a ref for the latest callback to avoid re-subscribing listeners on render,
 * and cleans up the listener automatically on unmount or deactivation.
 * @param {boolean} isActive
 * @param {() => void} onEscape
 */
export function useEscapeKey(isActive, onEscape) {
  const onEscapeRef = useRef(onEscape);

  useEffect(() => {
    onEscapeRef.current = onEscape;
  }, [onEscape]);

  useEffect(() => {
    if (!isActive) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onEscapeRef.current();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive]);
}
