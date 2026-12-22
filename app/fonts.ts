import localFont from 'next/font/local';

export const inter = localFont({
  src: './fonts/inter-latin.woff2',
  weight: '100 900',
  display: 'swap',
  variable: '--font-inter',
  fallback: ['system-ui', 'sans-serif'],
});

export const season = localFont({
  src: './fonts/season-mix.woff2',
  weight: '400',
  display: 'swap',
  variable: '--font-season',
  adjustFontFallback: 'Times New Roman',
  fallback: ['Georgia', 'serif'],
});
