import { motion } from 'framer-motion';

interface SquashHamburgerProps {
  isOpen: boolean;
  mobile?: boolean;
}

const SPRING = { type: 'spring' as const, stiffness: 300, damping: 20 };

export default function SquashHamburger({ isOpen, mobile = false }: SquashHamburgerProps) {
  const width = mobile ? 15 : 18;
  const height = mobile ? 10 : 12;
  const barHeight = mobile ? 1.2 : 1.5;
  const center = height / 2 - barHeight / 2;

  const bar = {
    position: 'absolute' as const,
    left: 0,
    width,
    height: barHeight,
    backgroundColor: '#fff',
    borderRadius: 999,
  };

  return (
    <div style={{ position: 'relative', width, height }}>
      <motion.span
        style={{ ...bar, top: 0 }}
        animate={isOpen ? { y: center, rotate: 45 } : { y: 0, rotate: 0 }}
        transition={SPRING}
      />
      <motion.span
        style={{ ...bar, top: center }}
        animate={isOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
        transition={SPRING}
      />
      <motion.span
        style={{ ...bar, top: height - barHeight }}
        animate={isOpen ? { y: -center, rotate: -45 } : { y: 0, rotate: 0 }}
        transition={SPRING}
      />
    </div>
  );
}
