/**
 * "Obsidian Glass" — high-contrast dark obsidian surfaces with specular top
 * edges, electric cyan & indigo primary sheen, and emerald/gold highlights.
 */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        base: '#060913',
        surface: '#0C1324',
        raised: '#131E36',
        line: '#233554',
        'line-soft': '#18253E',
        text: '#F8FAFC',
        muted: '#9FB1CE',
        brass: '#FBBF24',
        'brass-deep': '#F59E0B',
        azure: '#38BDF8',
        jade: '#34D399',
        violet: '#818CF8',
        rose: '#FB7185',
      },
      fontFamily: {
        display: ['Archivo', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['"IBM Plex Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      fontSize: {
        // 1.333 scale, fluid between the mobile and desktop ends.
        'step--1': ['clamp(0.81rem, 0.78rem + 0.14vw, 0.875rem)', { lineHeight: '1.5' }],
        'step-0': ['clamp(0.97rem, 0.94rem + 0.18vw, 1.06rem)', { lineHeight: '1.65' }],
        'step-1': ['clamp(1.29rem, 1.2rem + 0.42vw, 1.5rem)', { lineHeight: '1.4' }],
        'step-2': ['clamp(1.72rem, 1.55rem + 0.85vw, 2.12rem)', { lineHeight: '1.22' }],
        'step-3': ['clamp(2.29rem, 1.97rem + 1.6vw, 3rem)', { lineHeight: '1.1' }],
        'step-4': ['clamp(3.05rem, 2.46rem + 2.95vw, 4.24rem)', { lineHeight: '1.02' }],
        'step-5': ['clamp(4rem, 2.8rem + 6vw, 7.5rem)', { lineHeight: '0.92' }],
        'step-6': ['clamp(3.8rem, 2.2rem + 8.5vw, 9rem)', { lineHeight: '0.88' }],
      },
      letterSpacing: { tightest: '-0.045em' },
      boxShadow: {
        // Specular top edge + glossy depth + subtle electric cyan ambient bloom.
        panel:
          '0 1px 0 0 rgba(255,255,255,0.1) inset, 0 18px 40px -18px rgba(2,6,23,0.92), 0 0 28px -16px rgba(56,189,248,0.2)',
        lift:
          '0 1px 0 0 rgba(255,255,255,0.18) inset, 0 24px 52px -16px rgba(2,6,23,0.95), 0 0 40px -12px rgba(56,189,248,0.34)',
      },
      transitionTimingFunction: { snap: 'cubic-bezier(0.16, 1, 0.3, 1)' },
      keyframes: {
        'rise-in': { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'none' } },
        sweep: { from: { transform: 'scaleX(0)' }, to: { transform: 'scaleX(1)' } },
      },
      animation: {
        'rise-in': 'rise-in 0.6s cubic-bezier(0.16,1,0.3,1) both',
        sweep: 'sweep 0.45s cubic-bezier(0.16,1,0.3,1) both',
      },
    },
  },
  plugins: [],
};
