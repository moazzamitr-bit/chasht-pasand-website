interface BackgroundVideoProps {
  src: string;
  className?: string;
}

/** Full-bleed autoplaying video used as a section backdrop. */
export default function BackgroundVideo({ src, className = '' }: BackgroundVideoProps) {
  return (
    <video
      src={src}
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      className={`absolute inset-0 w-full h-full object-cover ${className}`}
    />
  );
}
