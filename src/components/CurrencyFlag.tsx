import { useState } from 'react';
import { CURRENCY_MAP } from '../data/currencies';

interface CurrencyFlagProps {
  code: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<NonNullable<CurrencyFlagProps['size']>, string> = {
  sm: 'h-6 w-6 text-[10px]',
  md: 'h-7 w-7 text-[11px]',
  lg: 'h-9 w-9 text-xs',
};

/**
 * Renders a crisp circular country flag SVG with an automatic code-monogram
 * fallback if the image fails to load offline.
 */
export function CurrencyFlag({ code, size = 'md' }: CurrencyFlagProps) {
  const [failed, setFailed] = useState(false);
  const meta = CURRENCY_MAP[code];
  const flagCode = meta?.flagCode ?? code.slice(0, 2).toLowerCase();

  if (failed) {
    return (
      <span
        className={`${SIZE_CLASSES[size]} inline-flex shrink-0 items-center justify-center rounded-full font-semibold tracking-tight`}
        style={{
          backgroundColor: 'var(--accent-soft)',
          color: 'var(--accent)',
          border: '1px solid var(--accent-border)',
        }}
        aria-hidden="true"
      >
        {code.slice(0, 2)}
      </span>
    );
  }

  return (
    <img
      src={`https://flagcdn.com/w80/${flagCode}.png`}
      alt={`${code} flag`}
      onError={() => setFailed(true)}
      className={`${SIZE_CLASSES[size]} shrink-0 rounded-full object-cover ring-1 ring-black/10 dark:ring-white/15`}
      loading="lazy"
    />
  );
}
