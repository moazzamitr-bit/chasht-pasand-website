import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import ScrambleIn from './ScrambleIn';
import { HERO_VIDEO } from '../videos';

/** Fraction of the clip traversed by dragging the mouse across the full viewport. */
const SCRUB_SENSITIVITY = 0.8;
const SEEK_EPSILON = 0.001;

interface HeroProps {
  entranceComplete: boolean;
}

export default function Hero({ entranceComplete }: HeroProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const targetTimeRef = useRef(0);
  const isSeekingRef = useRef(false);
  const lastPointerXRef = useRef<number | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // The hero clip never plays on its own — it sits at frame 0 until scrubbed.
    const handleLoadedMetadata = () => {
      video.pause();
      video.currentTime = 0;
      targetTimeRef.current = 0;
    };

    // Only one seek may be in flight at a time. Issuing a new `currentTime`
    // while the decoder is still working drops frames, so we hold the latest
    // target and chain the next seek off the `seeked` event instead.
    const seekToTarget = () => {
      if (isSeekingRef.current) return;
      if (Math.abs(video.currentTime - targetTimeRef.current) < SEEK_EPSILON) return;
      isSeekingRef.current = true;
      video.currentTime = targetTimeRef.current;
    };

    const handleSeeked = () => {
      isSeekingRef.current = false;
      // The pointer may have moved on while that seek was resolving.
      if (Math.abs(video.currentTime - targetTimeRef.current) >= SEEK_EPSILON) {
        seekToTarget();
      }
    };

    const handleMouseMove = (event: MouseEvent) => {
      const { duration } = video;
      if (!duration || !Number.isFinite(duration)) return;

      // Delta-based, not absolute: the pointer's travel since the last frame
      // decides how far the timeline moves, in either direction.
      if (lastPointerXRef.current === null) {
        lastPointerXRef.current = event.clientX;
        return;
      }

      const deltaX = event.clientX - lastPointerXRef.current;
      lastPointerXRef.current = event.clientX;

      const deltaTime = (deltaX / window.innerWidth) * duration * SCRUB_SENSITIVITY;
      const next = targetTimeRef.current + deltaTime;

      targetTimeRef.current = Math.min(Math.max(next, 0), duration - 0.01);
      seekToTarget();
    };

    const handleMouseLeave = () => {
      lastPointerXRef.current = null;
    };

    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    video.addEventListener('seeked', handleSeeked);
    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    if (video.readyState >= 1) handleLoadedMetadata();

    return () => {
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
      video.removeEventListener('seeked', handleSeeked);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <section className="relative h-screen h-[100dvh] w-full overflow-hidden">
      <video
        ref={videoRef}
        src={HERO_VIDEO}
        muted
        playsInline
        preload="auto"
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* Dot grid */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          opacity: 0.05,
        }}
      />

      {/* Background watermark */}
      <div
        className="pointer-events-none absolute inset-0 flex select-none items-center justify-center"
        style={{ transform: 'translateY(50px)' }}
      >
        <span
          style={{
            fontFamily: '"Anton SC", sans-serif',
            fontSize: 'clamp(120px, 30vw, 521px)',
            textTransform: 'uppercase',
            letterSpacing: '-4px',
            lineHeight: 1,
            whiteSpace: 'nowrap',
            opacity: 0.1,
            backgroundImage:
              'radial-gradient(circle, rgba(142,127,148,0) 0%, #8E7F94 70%)',
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            color: 'transparent',
            WebkitTextFillColor: 'transparent',
          }}
        >
          Transcendence
        </span>
      </div>

      {/* Content */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: entranceComplete ? 1 : 0 }}
        transition={{ duration: 1 }}
        className="relative z-10 flex h-full flex-col px-4 pb-8 pt-20 sm:px-6 sm:pb-12 sm:pt-24 md:px-8"
      >
        <div className="flex-1" />

        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-4">
            <h1 className="text-[clamp(40px,10vw,100px)] font-light leading-[0.95] tracking-[-0.03em] text-white">
              <ScrambleIn text="Brain" delay={200} triggered={entranceComplete} />
              <br />
              <ScrambleIn text="And Body" delay={500} triggered={entranceComplete} />
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 25 }}
              animate={entranceComplete ? { opacity: 1, y: 0 } : { opacity: 0, y: 25 }}
              transition={{
                duration: 0.9,
                ease: [0.215, 0.61, 0.355, 1.0],
                delay: 0.2,
              }}
              className="max-w-sm text-[13px] leading-relaxed text-white/60 sm:text-[15px]"
            >
              Built at the intersection of neuroscience and artificial intelligence.
              SynapseX continuously maps neural pathways, cognitive load, and
              physiological states into a single adaptive intelligence layer.
            </motion.p>
          </div>

          <h1 className="text-left text-[clamp(40px,10vw,100px)] font-light leading-[0.95] tracking-[-0.03em] text-white md:text-right">
            <ScrambleIn text="One" delay={700} triggered={entranceComplete} />
            <br />
            <ScrambleIn text="Network" delay={1000} triggered={entranceComplete} />
          </h1>
        </div>
      </motion.div>
    </section>
  );
}
