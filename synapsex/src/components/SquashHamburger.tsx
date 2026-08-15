import { motion } from 'framer-motion';

const SPRING = { type: 'spring' as const, stiffness: 300, damping: 20 };

interface SquashHamburgerProps {
  isOpen: boolean;
  /** Mobile uses a slightly smaller 15x10 container with 1.2px bars. */
  mobile?: boolean;
}

/**
 * Three bars that squash into an X: the outer two rotate onto the center line,
 * the middle one scales away.
 */
export default function SquashHamburger({ isOpen, mobile = false }: SquashHamburgerProps) {
  const width = mobile ? 15 : 18;
  const height = mobile ? 10 : 12;
  const barHeight = mobile ? 1.2 : 1.5;

  // Distance each outer bar travels to land on the container's center line.
  const center = (height - barHeight) / 2;

  const barStyle = {
    height: barHeight,
    borderRadius: barHeight,
  };

  return (
    <span className="relative block" style={{ width, height }}>
      <motion.span
        className="absolute left-0 w-full bg-white"
        style={{ ...barStyle, top: 0 }}
        animate={{ y: isOpen ? center : 0, rotate: isOpen ? 45 : 0 }}
        transition={SPRING}
      />
      <motion.span
        className="absolute left-0 w-full bg-white"
        style={{ ...barStyle, top: center }}
        animate={{ opacity: isOpen ? 0 : 1, scaleX: isOpen ? 0 : 1 }}
        transition={SPRING}
      />
      <motion.span
        className="absolute left-0 w-full bg-white"
        style={{ ...barStyle, top: height - barHeight }}
        animate={{ y: isOpen ? -center : 0, rotate: isOpen ? -45 : 0 }}
        transition={SPRING}
      />
    </span>
  );
}
