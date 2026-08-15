import { useEffect, useRef, useState } from 'react';

const CHARS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+~|}{[]:;?><';

const TICK_MS = 25;
const CHARS_PER_FRAME = 0.5;
/** How many characters ahead of the reveal cursor still show scramble noise. */
const NOISE_LEAD = 3;

const randomChar = () => CHARS[Math.floor(Math.random() * CHARS.length)];

interface ScrambleInProps {
  text: string;
  delay: number;
  triggered: boolean;
}

/**
 * Entrance reveal: after `delay` ms the text resolves left-to-right out of a
 * field of random characters. Renders a non-breaking space until triggered so
 * the line keeps its height and nothing reflows when the animation starts.
 */
export default function ScrambleIn({ text, delay, triggered }: ScrambleInProps) {
  const [display, setDisplay] = useState('');
  const [started, setStarted] = useState(false);
  const intervalRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!triggered) {
      setStarted(false);
      setDisplay('');
      return;
    }

    const timeout = window.setTimeout(() => {
      setStarted(true);
      let cursor = 0;

      intervalRef.current = window.setInterval(() => {
        cursor += CHARS_PER_FRAME;
        const revealed = Math.floor(cursor);

        if (revealed >= text.length) {
          setDisplay(text);
          window.clearInterval(intervalRef.current);
          intervalRef.current = undefined;
          return;
        }

        let out = '';
        for (let i = 0; i < text.length; i++) {
          if (text[i] === ' ') {
            out += ' ';
          } else if (i < revealed) {
            out += text[i];
          } else if (i < revealed + NOISE_LEAD) {
            out += randomChar();
          }
          // Beyond the noise lead the character is simply omitted.
        }
        setDisplay(out);
      }, TICK_MS);
    }, delay);

    return () => {
      window.clearTimeout(timeout);
      if (intervalRef.current !== undefined) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = undefined;
      }
    };
  }, [triggered, text, delay]);

  if (!triggered || !started) {
    // \u00A0 (&nbsp;) holds the line's height before the reveal starts.
    return <span>{'\u00A0'}</span>;
  }

  return <span>{display}</span>;
}
