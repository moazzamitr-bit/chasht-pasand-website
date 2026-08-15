import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import ScrambleText from './ScrambleText';
import SquashHamburger from './SquashHamburger';
import SynapseXLogo from './SynapseXLogo';

const PILL_SPRING = { type: 'spring' as const, stiffness: 350, damping: 28 };

interface NavLink {
  label: string;
  /** Resolved at click time so it tracks viewport resizes. */
  target: () => number;
}

const NAV_LINKS: NavLink[] = [
  { label: 'About', target: () => window.innerHeight },
  { label: 'Metrics', target: () => window.innerHeight * 2 },
];

interface NavbarProps {
  entranceComplete: boolean;
}

export default function Navbar({ entranceComplete }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hoveredLink, setHoveredLink] = useState<string | null>(null);
  const [downloadHovered, setDownloadHovered] = useState(false);

  const scrollTo = (y: number) => {
    window.scrollTo({ top: y, behavior: 'smooth' });
    setMenuOpen(false);
  };

  return (
    <motion.nav
      initial={{ opacity: 0 }}
      animate={{ opacity: entranceComplete ? 1 : 0 }}
      transition={{ duration: 0.8 }}
      className="fixed inset-x-0 top-0 z-50 h-20 w-full bg-transparent"
    >
      {/* ---------------- Desktop ---------------- */}
      <div className="mx-auto hidden h-full w-full items-center justify-between px-4 sm:flex sm:px-6 md:px-8">
        <div className="flex items-center gap-2">
          <motion.div
            whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.22)' }}
            whileTap={{ scale: 0.98 }}
            className={`${
              menuOpen ? 'hidden md:flex' : 'flex'
            } h-12 cursor-pointer items-center gap-2 rounded-[14px] bg-white/15 px-5 backdrop-blur-md`}
          >
            <SynapseXLogo size={18} className="text-white" />
            <span className="text-[16px] font-medium tracking-tight text-white">SynapseX</span>
          </motion.div>

          <motion.div
            animate={{ width: menuOpen ? 290 : 48 }}
            transition={PILL_SPRING}
            className="flex h-12 items-center overflow-hidden rounded-[14px] bg-white/15 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              className={`flex shrink-0 items-center justify-center transition-colors ${
                menuOpen
                  ? 'ml-1.5 h-9 w-9 rounded-[11px] bg-white/10 hover:bg-white/20'
                  : 'h-12 w-12 rounded-[14px]'
              }`}
            >
              <SquashHamburger isOpen={menuOpen} />
            </button>

            <AnimatePresence>
              {menuOpen && (
                <motion.div
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 15 }}
                  transition={{ duration: 0.25 }}
                  className="flex items-center gap-6 whitespace-nowrap pl-5"
                >
                  {NAV_LINKS.map((link) => (
                    <button
                      key={link.label}
                      type="button"
                      onClick={() => scrollTo(link.target())}
                      onMouseEnter={() => setHoveredLink(link.label)}
                      onMouseLeave={() => setHoveredLink(null)}
                      className="text-[16px] font-normal text-white/85 transition-colors hover:text-white"
                    >
                      <ScrambleText text={link.label} isHovered={hoveredLink === link.label} />
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.03, backgroundColor: '#e2e2e6' }}
          whileTap={{ scale: 0.97 }}
          onMouseEnter={() => setDownloadHovered(true)}
          onMouseLeave={() => setDownloadHovered(false)}
          className="flex h-12 items-center gap-2 rounded-full bg-white px-6 text-black"
        >
          <i className="bi bi-apple text-[16px]" aria-hidden="true" />
          <ScrambleText
            text="Download"
            isHovered={downloadHovered}
            className="text-[16px] font-medium tracking-tight"
          />
        </motion.button>
      </div>

      {/* ---------------- Mobile ---------------- */}
      <div className="flex h-full w-full items-center gap-2 px-4 sm:hidden">
        <motion.div
          animate={{ width: menuOpen ? 0 : 'auto' }}
          transition={PILL_SPRING}
          className="flex h-9 shrink-0 items-center gap-1.5 overflow-hidden rounded-[10px] bg-white/15 backdrop-blur-md"
          style={{ paddingInline: menuOpen ? 0 : 12 }}
        >
          <SynapseXLogo size={15} className="shrink-0 text-white" />
          <span className="whitespace-nowrap text-[13px] font-medium tracking-tight text-white">
            SynapseX
          </span>
        </motion.div>

        <motion.div
          animate={{ width: menuOpen ? '100%' : 36 }}
          transition={PILL_SPRING}
          className="flex h-9 items-center overflow-hidden rounded-[10px] bg-white/15 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className={`flex shrink-0 items-center justify-center transition-colors ${
              menuOpen
                ? 'ml-1.5 h-7 w-7 rounded-[8px] bg-white/10 hover:bg-white/20'
                : 'h-9 w-9 rounded-[10px]'
            }`}
          >
            <SquashHamburger isOpen={menuOpen} mobile />
          </button>

          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 15 }}
                transition={{ duration: 0.25 }}
                className="flex items-center gap-5 whitespace-nowrap pl-4"
              >
                {NAV_LINKS.map((link) => (
                  <button
                    key={link.label}
                    type="button"
                    onClick={() => scrollTo(link.target())}
                    className="text-[13px] font-normal text-white/85"
                  >
                    {link.label}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.97 }}
          className="ml-auto flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-white px-3.5 text-black"
        >
          <i className="bi bi-apple text-[13px]" aria-hidden="true" />
          <span className="text-[13px] font-medium tracking-tight">Download</span>
        </motion.button>
      </div>
    </motion.nav>
  );
}
