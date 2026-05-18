import { useId } from 'react';

export default function Logo({
  className = 'h-24 w-24',
  ariaLabel = 'Sistem KRS',
  tone = 'dark',
}) {
  const reactId = useId();
  const goldId = `krs-logo-gold-${reactId}`;
  const mainColor = tone === 'light' ? '#F7F5F0' : '#1F2933';
  const mainColorSoft = tone === 'light' ? '#D4CFC4' : '#374151';

  return (
    <svg
      viewBox="0 0 120 124"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={ariaLabel}
    >
      <defs>
        <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F3E8C9" />
          <stop offset="50%" stopColor="#BFA46F" />
          <stop offset="100%" stopColor="#9A741F" />
        </linearGradient>
      </defs>

      <path
        d="M 40 28 L 40 44 Q 40 50 60 50 Q 80 50 80 44 L 80 28 Z"
        fill={mainColor}
      />

      <path
        d="M 60 8 L 108 26 L 60 44 L 12 26 Z"
        fill={mainColor}
      />
      <path
        d="M 60 8 L 108 26 L 60 30 L 12 26 Z"
        fill={mainColorSoft}
        opacity="0.55"
      />

      <circle cx="60" cy="26" r="1.8" fill={`url(#${goldId})`} />

      <path
        d="M 60 26 Q 86 30 96 42"
        stroke={`url(#${goldId})`}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cx="96" cy="46" rx="2.8" ry="4.2" fill={`url(#${goldId})`} />

      <text
        x="60"
        y="86"
        textAnchor="middle"
        fontFamily="'Inter', system-ui, sans-serif"
        fontWeight="900"
        fontSize="30"
        fill={mainColor}
        letterSpacing="-0.5"
      >
        KRS
      </text>

      <path
        d="M 32 86 L 40 56 L 44 56 L 36 86 Z"
        fill={`url(#${goldId})`}
        opacity="0.9"
      />

      <g>
        <path
          d="M 6 96 Q 32 88 60 92 L 60 116 Q 32 112 6 116 Z"
          fill={mainColor}
        />
        <path
          d="M 114 96 Q 88 88 60 92 L 60 116 Q 88 112 114 116 Z"
          fill={mainColor}
        />
        <path
          d="M 10 104 Q 32 97 56 99 L 56 103 Q 32 100 10 107 Z"
          fill={`url(#${goldId})`}
        />
        <path
          d="M 110 104 Q 88 97 64 99 L 64 103 Q 88 100 110 107 Z"
          fill={`url(#${goldId})`}
        />
      </g>
    </svg>
  );
}

export function LogoMark({
  className = 'h-10 w-10',
  ariaLabel = 'Sistem KRS',
}) {
  const reactId = useId();
  const goldId = `krs-mark-gold-${reactId}`;

  return (
    <svg
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={ariaLabel}
    >
      <defs>
        <linearGradient id={goldId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F3E8C9" />
          <stop offset="50%" stopColor="#BFA46F" />
          <stop offset="100%" stopColor="#9A741F" />
        </linearGradient>
      </defs>

      <rect width="64" height="64" rx="14" fill="#1C1C1E" />

      <path
        d="M 22 22 L 22 32 Q 22 35 32 35 Q 42 35 42 32 L 42 22 Z"
        fill={`url(#${goldId})`}
      />

      <path
        d="M 32 10 L 55 20 L 32 30 L 9 20 Z"
        fill={`url(#${goldId})`}
      />
      <path
        d="M 32 10 L 55 20 L 32 22 L 9 20 Z"
        fill="#1C1C1E"
        opacity="0.18"
      />

      <circle cx="32" cy="20" r="1.4" fill="#1C1C1E" />

      <path
        d="M 32 20 Q 46 23 50 31"
        stroke={`url(#${goldId})`}
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cx="50" cy="33" rx="1.7" ry="2.2" fill={`url(#${goldId})`} />

      <g fill={`url(#${goldId})`}>
        <path d="M 7 44 Q 19 41 32 43 L 32 55 Q 19 52 7 55 Z" />
        <path d="M 57 44 Q 45 41 32 43 L 32 55 Q 45 52 57 55 Z" />
      </g>
      <path
        d="M 9 50 Q 20 47 31 49 L 31 51 Q 20 48 9 52 Z"
        fill="#1C1C1E"
        opacity="0.35"
      />
      <path
        d="M 55 50 Q 44 47 33 49 L 33 51 Q 44 48 55 52 Z"
        fill="#1C1C1E"
        opacity="0.35"
      />
    </svg>
  );
}
