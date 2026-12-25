import { OFFICIAL_LOGO_PATH } from '../data/defaultData';

interface LogoMarkProps {
  src?: string;
  alt?: string;
  size?: 'sm' | 'md' | 'lg' | 'hero';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<LogoMarkProps['size']>, string> = {
  sm: 'h-10 w-10 rounded-md',
  md: 'h-14 w-14 rounded-lg',
  lg: 'h-24 w-24 rounded-xl',
  hero: 'h-64 w-64 rounded-2xl sm:h-72 sm:w-72 lg:h-80 lg:w-80',
};

/**
 * Displays the official GK Language Academy logo unaltered in its native
 * 1:1 proportions with a clean light backing frame matching the sky-blue
 * and gold emblem.
 */
export function LogoMark({
  src = OFFICIAL_LOGO_PATH,
  alt = 'GK Language Academy official logo',
  size = 'md',
  className = '',
}: LogoMarkProps) {
  const resolvedSrc =
    !src ||
    src.includes('image_d3e3616a.png') ||
    src.startsWith('/assets/aistudio/')
      ? OFFICIAL_LOGO_PATH
      : src;

  return (
    <div
      className={`shrink-0 overflow-hidden bg-white ring-1 ring-[#d4a017]/40 ${SIZE_CLASSES[size]} ${className}`}
    >
      <img
        src={resolvedSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover"
      />
    </div>
  );
}
