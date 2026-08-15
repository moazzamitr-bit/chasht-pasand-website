const QUADRANT_PATH =
  'M 1.5,23 L 1.5,33 C 1.5,38.5 6,43 11.5,43 L 16.5,43 C 22,43 26.5,38.5 26.5,33 Q 28,28 33,26.5 C 38.5,26.5 43,22 43,16.5 L 43,11.5 C 43,6 38.5,1.5 33,1.5 L 23,1.5 Q 12,12 1.5,23 Z';

const ROTATIONS = [0, 90, 180, 270];

interface SynapseXLogoProps {
  size?: number;
  className?: string;
}

/**
 * Four-fold rotationally symmetric mark: the same quadrant path stamped at
 * 0/90/180/270 degrees. Fills with `currentColor` so it inherits text color.
 */
export default function SynapseXLogo({ size = 18, className }: SynapseXLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="-50 -50 100 100"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {ROTATIONS.map((deg) => (
        <path key={deg} d={QUADRANT_PATH} transform={`rotate(${deg})`} fill="currentColor" />
      ))}
    </svg>
  );
}
