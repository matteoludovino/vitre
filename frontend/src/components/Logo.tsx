/**
 * The Vitré symbol, "V Accent": a V with a thick and a thin stroke, as in editorial type, and the
 * acute accent of "vitré" in blue. Variants: "auto" follows the theme through the colour tokens,
 * "color" is for light backgrounds, "light" for dark ones that stay dark in either theme (the
 * sign-in panel), "mono" takes the text colour. The same paths are in public/favicon.svg and
 * docs/brand/.
 */
type Variant = 'auto' | 'color' | 'light' | 'mono';

export const V_PATH = 'M2.5 8.5H9L16 21.6L22.6 8.5H25.8L16 28.5Z';
export const ACCENT_PATH = 'M21.4 6.6H24.6L29.5 1.4H26.3Z';

const FILLS: Record<Variant, { v: string; accent: string }> = {
  auto: { v: 'var(--foreground)', accent: 'var(--accent)' },
  color: { v: '#101B32', accent: '#315BE8' },
  light: { v: '#F1F5F9', accent: '#648CFF' },
  mono: { v: 'currentColor', accent: 'currentColor' },
};

export function LogoSymbol({ variant = 'auto', className, title }: { variant?: Variant; className?: string; title?: string }) {
  const fill = FILLS[variant];
  return (
    <svg viewBox="0 0 32 32" className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      <path d={V_PATH} fill={fill.v} />
      <path d={ACCENT_PATH} fill={fill.accent} />
    </svg>
  );
}

/** Symbol + wordmark "vitré." in Manrope 800. Without "auto", the wordmark takes the caller's colour. */
export function Logo({ variant = 'auto', size = 'md', className }: { variant?: Variant; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const symbol = { sm: 'size-6', md: 'size-8', lg: 'size-11' }[size];
  const text = { sm: 'text-lg', md: 'text-[1.4rem]', lg: 'text-[2rem]' }[size];
  return (
    <span className={`inline-flex items-center gap-2 ${variant === 'auto' ? 'text-foreground' : ''} ${className ?? ''}`} aria-label="Vitré" role="img">
      <LogoSymbol variant={variant} className={`${symbol} shrink-0`} />
      <span className={`${text} font-display leading-none font-extrabold tracking-[-0.03em]`} aria-hidden>
        vitré.
      </span>
    </span>
  );
}
