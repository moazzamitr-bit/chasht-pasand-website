import { useEffect, useState } from 'react';

const CHARS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+~|}{[]:;?><';

const TICK_MS = 25;
const FRAMES_PER_CHAR = 4;

const randomChar = () => CHARS[Math.floor(Math.random() * CHARS.length)];

interface ScrambleTextProps {
  text: string;
  isHovered: boolean;
  className?: string;
}

/**
 * Hover scramble: every character flips to noise, then resolves left-to-right.
 * Leaving the element snaps straight back to the original text.
 */
export default function ScrambleText({ text, isHovered, className }: ScrambleTextProps) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (!isHovered) {
      setDisplay(text);
      return;
    }

    let frame = 0;
    const interval = window.setInterval(() => {
      frame++;
      const revealed = Math.floor(frame / FRAMES_PER_CHAR);

      if (revealed >= text.length) {
        setDisplay(text);
        window.clearInterval(interval);
        return;
      }

      let out = '';
      for (let i = 0; i < text.length; i++) {
        if (text[i] === ' ') {
          out += ' ';
        } else if (i < revealed) {
          out += text[i];
        } else {
          out += randomChar();
        }
      }
      setDisplay(out);
    }, TICK_MS);

    return () => window.clearInterval(interval);
  }, [isHovered, text]);

  return <span className={className}>{display}</span>;
}
