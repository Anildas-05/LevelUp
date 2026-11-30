interface LevelUpLogoProps {
  collapsed?: boolean;
  showTagline?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const LEVELUP_BRAND = {
  name: 'LevelUp',
  tagline: 'Become better. Every single day.',
};

export function LevelUpLogo({
  collapsed = false,
  showTagline = false,
  size = 'md',
}: LevelUpLogoProps) {
  const iconBoxSize =
    size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-9 w-9' : 'h-8 w-8';
  const textSize =
    size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-lg' : 'text-[15px]';

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${iconBoxSize} flex shrink-0 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)]`}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Minimalist ascending progression bars + geometric upward vector */}
          <path
            d="M5 18V14"
            stroke="var(--text-secondary)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M10.5 18V10.5"
            stroke="var(--accent-blue)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M16 18V6"
            stroke="var(--accent-emerald)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M13 8.5L16 5.5L19 8.5"
            stroke="var(--accent-emerald)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      {!collapsed && (
        <div className="flex flex-col leading-none">
          <span
            className={`${textSize} font-semibold tracking-tight text-[var(--text-primary)]`}
          >
            {LEVELUP_BRAND.name}
          </span>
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
