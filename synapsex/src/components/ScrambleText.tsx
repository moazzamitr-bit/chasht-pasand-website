import { useEffect, useState } from 'react';

const SCRAMBLE_CHARS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+~|}{[]:;?><';

/** Frames spent scrambling before each character locks in. */
const FRAMES_PER_CHAR = 4;
const FRAME_MS = 25;

const randomChar = () =>
  SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)];

interface ScrambleTextProps {
  text: string;
  isHovered: boolean;
  className?: string;
}

export default function ScrambleText({ text, isHovered, className }: ScrambleTextProps) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (!isHovered) {
      setDisplay(text);
      return;
    }

    let frame = 0;

    const interval = setInterval(() => {
      const cursor = Math.floor(frame / FRAMES_PER_CHAR);

      if (cursor >= text.length) {
        setDisplay(text);
        clearInterval(interval);
        return;
      }

      let next = '';
      for (let i = 0; i < text.length; i++) {
        if (text[i] === ' ') {
          next += ' ';
        } else if (i < cursor) {
          next += text[i];
        } else {
          next += randomChar();
        }
      }

      setDisplay(next);
      frame++;
    }, FRAME_MS);

    return () => clearInterval(interval);
  }, [isHovered, text]);

  return <span className={className}>{display}</span>;
}
