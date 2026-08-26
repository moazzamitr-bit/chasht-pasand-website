import { useRef } from 'react';
import { motion, useMotionTemplate, useScroll, useSpring, useTransform } from 'framer-motion';
import BackgroundVideo from './BackgroundVideo';

const SECTION_VIDEO =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260622_092455_089c54f8-3b03-4966-9df1-e9746063d0ef.mp4';

export default function CinematicText() {
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 15,
    damping: 32,
    mass: 1.8,
  });

  const yScaleValue = useTransform(smoothProgress, [0, 1], [60, -120]);
  const opacity = useTransform(smoothProgress, [0.3, 0.5], [0, 1]);
  const transform = useMotionTemplate`rotateX(24deg) translateY(${yScaleValue}px) translateZ(15px)`;

  return (
    <section
      ref={sectionRef}
      className="relative w-full h-screen supports-[height:100dvh]:h-[100dvh] overflow-hidden"
    >
      <BackgroundVideo src={SECTION_VIDEO} />

      <div
        className="absolute top-0 left-0 right-0 z-10 pointer-events-none"
        style={{
          height: '180px',
          background: 'linear-gradient(to bottom, #010103, transparent)',
        }}
      />

      <div className="relative z-20 flex items-center justify-center w-full h-full">
        {/* Perspective lives on the direct parent so the paragraph's rotateX
            actually foreshortens instead of flattening into a scaleY. */}
        <div className="max-w-5xl" style={{ perspective: '400px' }}>
          <motion.p
            style={{ transform, opacity, transformStyle: 'preserve-3d' }}
            className="font-sans font-normal text-[22px] sm:text-[30px] md:text-[36px] lg:text-[42px] text-white leading-[1.35] tracking-[-0.02em] select-none px-6 sm:px-12 text-center"
          >
            A neural-AI interface built on the architecture of the human nervous system. SynapseX
            translates synaptic activity into computational intelligence. Every signal becomes
            measurable, structured, and visible. It continuously reconstructs internal state as a
            dynamic neural map. Biological noise is filtered into actionable cognitive patterns.
          </motion.p>
        </div>
      </div>
    </section>
  );
}
