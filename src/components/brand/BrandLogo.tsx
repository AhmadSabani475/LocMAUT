interface BrandLogoProps {
  showText?: boolean;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function BrandLogo({
  showText = true,
  subtitle = 'Purwakarta UMKM',
  size = 'md',
}: BrandLogoProps) {
  const boxSize =
    size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const titleSize =
    size === 'sm' ? 'text-sm' : size === 'lg' ? 'text-xl' : 'text-base';

  return (
    <span className="inline-flex items-center gap-2.5 min-w-0">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className={`${boxSize} shrink-0`}
      >
        <rect width="64" height="64" rx="16" fill="#4F46E5" />
        <path
          d="M32 11C22.059 11 14 19.059 14 29C14 41.2 28.6 52.3 31.1 54.1C31.64 54.48 32.36 54.48 32.9 54.1C35.4 52.3 50 41.2 50 29C50 19.059 41.941 11 32 11Z"
          fill="#FFFFFF"
          fillOpacity="0.16"
        />
        <path
          d="M32 13C23.163 13 16 20.163 16 29C16 39.8 29.4 49.9 31.5 51.4C31.8 51.62 32.2 51.62 32.5 51.4C34.6 49.9 48 39.8 48 29C48 20.163 40.837 13 32 13Z"
          stroke="#FFFFFF"
          strokeWidth="2.75"
          strokeLinejoin="round"
        />
        <rect x="23" y="31" width="4.5" height="8" rx="2.25" fill="#C7D2FE" />
        <rect x="29.75" y="26.5" width="4.5" height="12.5" rx="2.25" fill="#FFFFFF" />
        <rect x="36.5" y="21.5" width="4.5" height="17.5" rx="2.25" fill="#34D399" />
      </svg>

      {showText && (
        <span className="flex flex-col min-w-0 text-left">
          <span
            className={`${titleSize} font-bold text-navy-deep leading-tight truncate`}
          >
            LocMAUT
          </span>
          {subtitle && (
            <span className="text-[11px] text-ink-muted leading-tight truncate">
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );
}
