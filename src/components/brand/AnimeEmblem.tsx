export type EmblemVariant = 'rank' | 'dsa' | 'fitness' | 'projects' | 'skills' | 'streak';

interface AnimeEmblemProps {
  variant: EmblemVariant;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const ACCENTS: Record<EmblemVariant, { ring: string; glow: string; primary: string; secondary: string }> = {
  rank: {
    ring: 'border-[#34D399]/35',
    glow: 'from-[#34D399]/30 via-[#60A5FA]/20 to-[#A78BFA]/30',
    primary: '#34D399',
    secondary: '#60A5FA',
  },
  dsa: {
    ring: 'border-[#60A5FA]/35',
    glow: 'from-[#60A5FA]/30 via-[#38BDF8]/20 to-[#818CF8]/30',
    primary: '#60A5FA',
    secondary: '#38BDF8',
  },
  fitness: {
    ring: 'border-[#FB7185]/35',
    glow: 'from-[#FB7185]/30 via-[#F97316]/20 to-[#FBBF24]/30',
    primary: '#FB7185',
    secondary: '#FBBF24',
  },
  projects: {
    ring: 'border-[#FBBF24]/35',
    glow: 'from-[#FBBF24]/30 via-[#F59E0B]/20 to-[#34D399]/25',
    primary: '#FBBF24',
    secondary: '#FB923C',
  },
  skills: {
    ring: 'border-[#A78BFA]/35',
    glow: 'from-[#A78BFA]/30 via-[#C084FC]/20 to-[#60A5FA]/30',
    primary: '#A78BFA',
    secondary: '#C084FC',
  },
  streak: {
    ring: 'border-[#34D399]/35',
    glow: 'from-[#34D399]/30 via-[#FBBF24]/25 to-[#FB7185]/25',
    primary: '#34D399',
    secondary: '#FBBF24',
  },
};

export function AnimeEmblem({ variant, size = 'md', className = '' }: AnimeEmblemProps) {
  const accent = ACCENTS[variant];
  const dims =
    size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-14 w-14' : 'h-11 w-11';
  const svgDims =
    size === 'sm' ? 'h-5 w-5' : size === 'lg' ? 'h-7 w-7' : 'h-6 w-6';

  return (
    <div className={`relative inline-flex shrink-0 items-center justify-center ${dims} ${className}`}>
      <div
        aria-hidden="true"
        className={`animate-pulse-glow absolute -inset-1 rounded-2xl bg-gradient-to-br ${accent.glow} blur-md`}
      />
      <div
        className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded-xl border ${accent.ring} bg-gradient-to-br from-[#0f172a] via-[#152038] to-[#0b1222] shadow-inner`}
      >
        <span
          aria-hidden="true"
          className="animate-orbit-slow pointer-events-none absolute -inset-1.5 rounded-full border border-dashed border-white/15"
        />
        <svg
          viewBox="0 0 24 24"
          className={`relative z-10 ${svgDims}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {variant === 'rank' && (
            <>
              <path
                d="M12 2.5L19.5 7.5V16.5L12 21.5L4.5 16.5V7.5L12 2.5Z"
                stroke={accent.primary}
                strokeWidth="1.8"
                fill={accent.primary}
                fillOpacity="0.12"
              />
              <path
                d="M12 6.5L14.2 10.5L18 12L14.2 13.5L12 17.5L9.8 13.5L6 12L9.8 10.5L12 6.5Z"
                fill={accent.secondary}
              />
            </>
          )}
          {variant === 'dsa' && (
            <>
              <path
                d="M8.5 7L3.5 12L8.5 17"
                stroke={accent.primary}
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M15.5 7L20.5 12L15.5 17"
                stroke={accent.secondary}
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M13.5 5.5L10.5 18.5"
                stroke="#34D399"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
            </>
          )}
          {variant === 'fitness' && (
            <>
              <path
                d="M13 3L6 13.5H12L11 21L18 10.5H12L13 3Z"
                stroke={accent.primary}
                strokeWidth="1.9"
                strokeLinejoin="round"
                fill={accent.secondary}
                fillOpacity="0.22"
              />
            </>
          )}
          {variant === 'projects' && (
            <>
              <path
                d="M12 3.5L18.5 7.2V14.8L12 18.5L5.5 14.8V7.2L12 3.5Z"
                stroke={accent.primary}
                strokeWidth="1.8"
                fill={accent.primary}
                fillOpacity="0.14"
              />
              <path d="M12 3.5V18.5M5.5 7.2L12 11L18.5 7.2" stroke={accent.secondary} strokeWidth="1.6" />
              <circle cx="12" cy="11" r="1.8" fill="#FFFBEB" />
            </>
          )}
          {variant === 'skills' && (
            <>
              <path
                d="M12 3L17.5 12L12 21L6.5 12L12 3Z"
                stroke={accent.primary}
                strokeWidth="1.8"
                fill={accent.primary}
                fillOpacity="0.18"
              />
              <path d="M6.5 12H17.5" stroke={accent.secondary} strokeWidth="1.5" />
              <circle cx="12" cy="12" r="2" fill="#F5F3FF" />
            </>
          )}
          {variant === 'streak' && (
            <>
              <path
                d="M12.5 3C13.5 6.8 17 8.4 17 13C17 16.3 14.6 19.5 12 19.5C9.4 19.5 7 16.8 7 13.5C7 10.7 8.6 8.6 9.8 7.5C10 9.5 11.2 10.4 12 10.5C11.4 8 11.7 5.4 12.5 3Z"
                stroke={accent.secondary}
                strokeWidth="1.8"
                fill={accent.primary}
                fillOpacity="0.22"
                strokeLinejoin="round"
              />
            </>
          )}
        </svg>
      </div>
    </div>
  );
}
