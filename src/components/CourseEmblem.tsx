import type { CourseLevelKey } from '../types/academy';

interface CourseEmblemProps {
  levelKey: CourseLevelKey;
  className?: string;
}

/**
 * Minimal architectural bridge motif progression inspired by the academy motto
 * "Your Bridge to the World." Used instead of stock photos when official
 * classroom photography has not yet been uploaded.
 */
export function CourseEmblem({ levelKey, className = '' }: CourseEmblemProps) {
  return (
    <div
      className={`flex aspect-[16/9] w-full items-center justify-center bg-[#071a2e] p-6 ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 240 110"
        fill="none"
        className="h-full w-full max-w-[220px]"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Subtle water / horizon baseline */}
        <line
          x1="12"
          y1="88"
          x2="228"
          y2="88"
          stroke="#ffffff"
          strokeOpacity="0.18"
          strokeWidth="1"
        />

        {levelKey === 'beginner' && (
          <>
            <path
              d="M28 88 C68 62, 172 62, 212 88"
              stroke="#d4a017"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="68" cy="75" r="3" fill="#d4a017" />
            <circle cx="172" cy="75" r="3" fill="#d4a017" opacity="0.45" />
            <line x1="28" y1="88" x2="212" y2="88" stroke="#d4a017" strokeWidth="1" strokeOpacity="0.4" />
            <text x="120" y="34" textAnchor="middle" fill="#ffffff" fillOpacity="0.6" fontSize="11" letterSpacing="3">
              LEVEL I
            </text>
          </>
        )}

        {levelKey === 'intermediate' && (
          <>
            <path
              d="M24 84 C60 44, 180 44, 216 84"
              stroke="#d4a017"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <line x1="78" y1="88" x2="78" y2="54" stroke="#d4a017" strokeWidth="2.5" />
            <line x1="162" y1="88" x2="162" y2="54" stroke="#d4a017" strokeWidth="2.5" />
            <line x1="24" y1="84" x2="216" y2="84" stroke="#d4a017" strokeWidth="1" strokeOpacity="0.5" />
            <text x="120" y="28" textAnchor="middle" fill="#ffffff" fillOpacity="0.6" fontSize="11" letterSpacing="3">
              LEVEL II
            </text>
          </>
        )}

        {levelKey === 'lower-senior' && (
          <>
            <line x1="72" y1="88" x2="72" y2="34" stroke="#d4a017" strokeWidth="3" />
            <line x1="168" y1="88" x2="168" y2="34" stroke="#d4a017" strokeWidth="3" />
            <path d="M22 76 Q47 68 72 34" stroke="#d4a017" strokeWidth="2" />
            <path d="M72 34 Q120 66 168 34" stroke="#d4a017" strokeWidth="2" />
            <path d="M168 34 Q193 68 218 76" stroke="#d4a017" strokeWidth="2" />
            <line x1="100" y1="50" x2="100" y2="88" stroke="#d4a017" strokeOpacity="0.6" strokeWidth="1.2" />
            <line x1="120" y1="52" x2="120" y2="88" stroke="#d4a017" strokeOpacity="0.6" strokeWidth="1.2" />
            <line x1="140" y1="50" x2="140" y2="88" stroke="#d4a017" strokeOpacity="0.6" strokeWidth="1.2" />
            <text x="120" y="22" textAnchor="middle" fill="#ffffff" fillOpacity="0.6" fontSize="11" letterSpacing="3">
              LEVEL III
            </text>
          </>
        )}

        {levelKey === 'upper-senior' && (
          <>
            <circle cx="120" cy="54" r="34" stroke="#ffffff" strokeOpacity="0.16" strokeWidth="1.2" />
            <ellipse cx="120" cy="54" rx="16" ry="34" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="1" />
            <line x1="86" y1="54" x2="154" y2="54" stroke="#ffffff" strokeOpacity="0.12" strokeWidth="1" />
            <rect x="64" y="34" width="6" height="54" fill="#d4a017" />
            <rect x="170" y="34" width="6" height="54" fill="#d4a017" />
            <path d="M16 80 Q40 68 67 34" stroke="#d4a017" strokeWidth="2.2" />
            <path d="M67 34 Q120 72 173 34" stroke="#d4a017" strokeWidth="2.2" />
            <path d="M173 34 Q200 68 224 80" stroke="#d4a017" strokeWidth="2.2" />
            <line x1="92" y1="50" x2="92" y2="88" stroke="#d4a017" strokeOpacity="0.7" strokeWidth="1.2" />
            <line x1="106" y1="54" x2="106" y2="88" stroke="#d4a017" strokeOpacity="0.7" strokeWidth="1.2" />
            <line x1="120" y1="56" x2="120" y2="88" stroke="#d4a017" strokeOpacity="0.7" strokeWidth="1.2" />
            <line x1="134" y1="54" x2="134" y2="88" stroke="#d4a017" strokeOpacity="0.7" strokeWidth="1.2" />
            <line x1="148" y1="50" x2="148" y2="88" stroke="#d4a017" strokeOpacity="0.7" strokeWidth="1.2" />
            <text x="120" y="14" textAnchor="middle" fill="#e7be4d" fontSize="10" letterSpacing="3">
              LEVEL IV
            </text>
          </>
        )}
      </svg>
    </div>
  );
}
