import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import SynapseXLogo from './SynapseXLogo';
import SquashHamburger from './SquashHamburger';
import ScrambleText from './ScrambleText';

const PILL_SPRING = { type: 'spring' as const, stiffness: 350, damping: 28 };

interface NavLinkDef {
  label: string;
  target: () => number;
}

const NAV_LINKS: NavLinkDef[] = [
  { label: 'About', target: () => window.innerHeight },
  { label: 'Metrics', target: () => window.innerHeight * 2 },
];

function NavLink({
  link,
  fontSize,
  onNavigate,
}: {
  link: NavLinkDef;
  fontSize: string;
  onNavigate: () => void;
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <button
      type="button"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => {
        window.scrollTo({ top: link.target(), behavior: 'smooth' });
        onNavigate();
      }}
      className="font-normal text-white/85 hover:text-white transition-colors whitespace-nowrap"
      style={{ fontSize }}
    >
      <ScrambleText text={link.label} isHovered={hovered} />
    </button>
  );
}

function DownloadButton({ mobile = false }: { mobile?: boolean }) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.button
      type="button"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      whileHover={{ scale: 1.03, backgroundColor: '#e2e2e6' }}
      whileTap={{ scale: 0.97 }}
      className={`flex items-center justify-center gap-2 shrink-0 bg-white text-black rounded-full ${
        mobile ? 'h-9 px-3.5 text-[13px]' : 'h-12 px-6 text-[15px]'
      }`}
    >
      <i className="bi bi-apple" style={{ fontSize: mobile ? 13 : 15 }} aria-hidden="true" />
      <ScrambleText text="Download" isHovered={hovered} className="whitespace-nowrap" />
    </motion.button>
  );
}

interface NavbarProps {
  entranceComplete: boolean;
}

export default function Navbar({ entranceComplete }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const mobileLogoRef = useRef<HTMLDivElement>(null);
  const [mobileLogoWidth, setMobileLogoWidth] = useState(0);

  // The mobile logo pill collapses to zero width, so its natural width has to be
  // measured (and re-measured once the webfont swaps in).
  useEffect(() => {
    const el = mobileLogoRef.current;
    if (!el) return;

    const measure = () => setMobileLogoWidth(el.offsetWidth);
    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <motion.nav
      initial={{ opacity: 0 }}
      animate={{ opacity: entranceComplete ? 1 : 0 }}
      transition={{ duration: 0.8 }}
      className="fixed top-0 left-0 right-0 z-50 h-20 w-full bg-transparent"
    >
      {/* ---------- Desktop ---------- */}
      <div className="hidden sm:flex items-center justify-between h-full px-4 sm:px-6 md:px-8">
        <div className="flex items-center gap-2">
          <motion.div
            whileHover={{ scale: 1.02, backgroundColor: 'rgba(255,255,255,0.22)' }}
            whileTap={{ scale: 0.98 }}
            className={`${
              menuOpen ? 'hidden md:flex' : 'flex'
            } items-center gap-2.5 h-12 px-5 bg-white/15 backdrop-blur-md rounded-[14px] cursor-pointer select-none`}
          >
            <SynapseXLogo size={18} className="text-white shrink-0" />
            <span className="text-[16px] font-medium tracking-tight text-white whitespace-nowrap">
              SynapseX
            </span>
          </motion.div>

          <motion.div
            animate={{ width: menuOpen ? 290 : 48 }}
            transition={PILL_SPRING}
            className="h-12 rounded-[14px] bg-white/15 backdrop-blur-md flex items-center overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              className={`shrink-0 flex items-center justify-center transition-colors ${
                menuOpen
                  ? 'w-9 h-9 rounded-[11px] bg-white/10 hover:bg-white/20 ml-1.5'
                  : 'w-12 h-12 rounded-[14px]'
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
                  className="flex items-center gap-6 pl-5 pr-6"
                >
                  {NAV_LINKS.map((link) => (
                    <NavLink
                      key={link.label}
                      link={link}
                      fontSize="16px"
                      onNavigate={closeMenu}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        <DownloadButton />
      </div>

      {/* ---------- Mobile ---------- */}
      <div className="flex sm:hidden items-center justify-between h-full px-4 gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <motion.div
            initial={false}
            animate={{ width: menuOpen ? 0 : mobileLogoWidth || 'auto' }}
            transition={PILL_SPRING}
            className="overflow-hidden shrink-0"
          >
            <div
              ref={mobileLogoRef}
              className="inline-flex items-center gap-2 h-9 px-3 bg-white/15 backdrop-blur-md rounded-[10px] select-none"
            >
              <SynapseXLogo size={15} className="text-white shrink-0" />
              <span className="text-[13px] font-medium tracking-tight text-white whitespace-nowrap">
                SynapseX
              </span>
            </div>
          </motion.div>

          <motion.div
            animate={{ width: menuOpen ? '100%' : 36 }}
            transition={PILL_SPRING}
            className="h-9 rounded-[10px] bg-white/15 backdrop-blur-md flex items-center overflow-hidden"
          >
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              className={`shrink-0 flex items-center justify-center transition-colors ${
                menuOpen
                  ? 'w-7 h-7 rounded-[8px] bg-white/10 hover:bg-white/20 ml-1'
                  : 'w-9 h-9 rounded-[10px]'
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
                  className="flex items-center gap-4 pl-3.5 pr-4"
                >
                  {NAV_LINKS.map((link) => (
                    <NavLink
                      key={link.label}
                      link={link}
                      fontSize="13px"
                      onNavigate={closeMenu}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        <DownloadButton mobile />
      </div>
    </motion.nav>
  );
}
