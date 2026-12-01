interface LevelUpLogoProps {
  collapsed?: boolean;
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const LEVELUP_BRAND = {
  name: 'LevelUp Bro',
  tagline: 'Become better. Every single day.',
};

export function LevelUpLogo({
  collapsed = false,
  showTagline = false,
  size = 'md',
}: LevelUpLogoProps) {
  const iconBoxSize =
    size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-11 w-11' : 'h-9 w-9';
  const textSize =
    size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-lg' : 'text-[15px]';

  return (
    <div className="group flex items-center gap-3 select-none">
      <div className="relative shrink-0">
        {/* Soft animated aura */}
        <div
          aria-hidden="true"
          className="animate-pulse-glow absolute -inset-1 rounded-xl bg-gradient-to-tr from-[#34D399]/35 via-[#60A5FA]/30 to-[#A78BFA]/35 blur-sm transition-opacity group-hover:opacity-100"
        />
        <div
          className={`${iconBoxSize} relative flex items-center justify-center overflow-hidden rounded-xl border border-[#34D399]/35 bg-gradient-to-br from-[#0f172a] via-[#131d35] to-[#0b1325] shadow-inner transition-transform duration-300 group-hover:scale-105`}
        >
          {/* Subtle rotating orbital highlight */}
          <span
            aria-hidden="true"
            className="animate-orbit-slow pointer-events-none absolute -inset-2 rounded-full border border-dashed border-[#34D399]/25"
          />
          <svg
            viewBox="0 0 24 24"
            className="relative z-10 h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="luLogoGrad" x1="4" y1="19" x2="20" y2="5" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#60A5FA" />
                <stop offset="55%" stopColor="#34D399" />
                <stop offset="100%" stopColor="#A78BFA" />
              </linearGradient>
            </defs>
            <path
              d="M5 18V13.5"
              stroke="#60A5FA"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M10.5 18V9.5"
              stroke="#34D399"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M16 18V5.5"
              stroke="url(#luLogoGrad)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <path
              d="M12.5 8.5L16 5L19.5 8.5"
              stroke="#34D399"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>

      {!collapsed && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5 whitespace-nowrap">
            <span
              className={`${textSize} bg-gradient-to-r from-[var(--text-primary)] via-[var(--text-primary)] to-[#34D399] bg-clip-text font-bold tracking-tight text-transparent`}
            >
              {LEVELUP_BRAND.name}
            </span>
            <span className="rounded-full border border-[#34D399]/30 bg-[#34D399]/10 px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-[#34D399] uppercase">
              OS
            </span>
          </div>
          {showTagline && (
            <span className="mt-1 text-[11px] text-[var(--text-muted)]">
              {LEVELUP_BRAND.tagline}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
