import { Box, Typography, useTheme } from '@mui/material';

interface LogoProps {
  /** Height of the mark in pixels. */
  size?: number;
  /** Show the word "Vouchline" next to the mark. */
  wordmark?: boolean;
  /** `onBrand` is for sitting on the brand-colored surface: white mark, secondary dot. */
  tone?: 'default' | 'onBrand';
}

/**
 * Direction A, "Trace": a check mark whose long stroke runs on as a line and ends
 * in a point. Hand-written SVG; the colors come from the theme's primary and
 * secondary colors, so they follow light and dark mode and any brand change.
 */
export function Logo({ size = 32, wordmark = true, tone = 'default' }: LogoProps) {
  const { palette } = useTheme();
  const stroke = tone === 'onBrand' ? palette.common.white : palette.primary.main;
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: `${Math.round(size * 0.28)}px`, lineHeight: 1 }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        role="img"
        aria-label={wordmark ? undefined : 'Vouchline'}
        aria-hidden={wordmark ? true : undefined}
        style={{ flex: 'none' }}
      >
        <path d="M5 27 L15 37 L30 13 H37" stroke={stroke} strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="41.5" cy="13" r="4.5" fill={palette.secondary.main} />
      </svg>
      {wordmark ? (
        <Typography
          component="span"
          sx={{
            fontSize: size * 0.62,
            fontWeight: 600,
            letterSpacing: '-0.02em',
            color: tone === 'onBrand' ? 'common.white' : 'text.primary',
          }}
        >
          Vouchline
        </Typography>
      ) : null}
    </Box>
  );
}
