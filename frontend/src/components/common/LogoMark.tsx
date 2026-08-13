import type { CSSProperties } from 'react';

interface LogoMarkProps {
  size?: number;
  className?: string;
  variant?: 'light' | 'dark' | 'green';
}

export function LogoMark({ size = 32, className = '', variant = 'light' }: LogoMarkProps) {
  const isDark = variant === 'dark';
  const inlineStyle: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: `${size}px`,
    height: `${size}px`,
    borderRadius: '50%',
    background: isDark ? 'rgba(255, 255, 255, 0.95)' : '#eef6f1',
    border: `1px solid ${isDark ? '#a7f3d0' : '#d2e4da'}`,
    flexShrink: 0,
    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
  };

  const svgSize = Math.round(size * 0.68);

  return (
    <span className={`logo-mark ${className}`} aria-hidden="true" style={inlineStyle}>
      <svg
        width={svgSize}
        height={svgSize}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M12 2C6.48 2 2 6.48 2 12c0 3.66 1.98 6.86 4.93 8.58C6.38 18.57 6 16.35 6 14c0-4.42 3.58-8 8-8 2.35 0 4.57.38 6.58.93C18.86 3.98 15.66 2 12 2z"
          fill="#1e3a2b"
        />
        <path
          d="M14 8c-3.31 0-6 2.69-6 6 0 1.77.38 3.44 1.05 4.95C10.56 19.62 12.23 20 14 20c4.42 0 8-3.58 8-8 0-1.77-.38-3.44-1.05-4.95C19.44 8.38 17.77 8 10 8z"
          fill="#4f7d6a"
        />
      </svg>
    </span>
  );
}
