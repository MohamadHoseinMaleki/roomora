// Transient feedback message for workspace modals (auto-dismiss).
import { useEffect, useRef, useState } from 'react';

export interface FlashMessage {
  kind: 'success' | 'error';
  text: string;
}

export function useFlash() {
  const [flash, setFlash] = useState<FlashMessage | null>(null);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const showFlash = (kind: FlashMessage['kind'], text: string) => {
    setFlash({ kind, text });
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setFlash(null), 4000);
  };

  return { flash, showFlash };
}
