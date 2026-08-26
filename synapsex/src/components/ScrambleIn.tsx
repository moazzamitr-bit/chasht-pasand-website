import { useEffect, useRef, useState } from 'react';

const SCRAMBLE_CHARS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+~|}{[]:;?><';

/** Characters ahead of the reveal cursor that still render as noise. */
const NOISE_WINDOW = 3;
/** Characters revealed per animation frame. */
const REVEAL_RATE = 0.5;
const FRAME_MS = 25;

const randomChar = () =>
  SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];

interface ScrambleInProps {
  text: string;
  delay: number;
  triggered: boolean;
}

export default function ScrambleIn({ text, delay, triggered }: ScrambleInProps) {
  const [display, setDisplay] = useState('');
  const [started, setStarted] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!triggered) {
      setStarted(false);
      setDisplay('');
      return;
    }

    const timeout = setTimeout(() => {
      setStarted(true);

      let revealed = 0;

      intervalRef.current = setInterval(() => {
        revealed += REVEAL_RATE;

        if (revealed >= text.length) {
          setDisplay(text);
          if (intervalRef.current) clearInterval(intervalRef.current);
          intervalRef.current = null;
          return;
        }

        const cursor = Math.floor(revealed);
        let next = '';

        for (let i = 0; i < text.length; i++) {
          if (text[i] === ' ') {
            next += ' ';
          } else if (i < cursor) {
            next += text[i];
          } else if (i < cursor + NOISE_WINDOW) {
            next += randomChar();
          }
          // Characters beyond the noise window stay empty.
        }

        setDisplay(next);
      }, FRAME_MS);
    }, delay);

    return () => {
      clearTimeout(timeout);
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = null;
    };
  }, [triggered, text, delay]);

  if (!triggered || !started) {
    // Non-breaking space holds the line box open before the reveal starts.
    return <span>{'\u00A0'}</span>;
  }

  return <span>{display}</span>;
}
