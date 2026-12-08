import type { Config } from 'tailwindcss';
import tailwindcssAnimate from 'tailwindcss-animate';

const config: Config = {
  darkMode: ['class'],
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-jakarta)', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['var(--font-jetbrains)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        brand: {
          primary: '#1E3A8A',
          'primary-hover': '#1E40AF',
          'primary-soft': '#EFF6FF',
          accent: '#F59E0B',
          'accent-hover': '#D97706',
          'accent-soft': '#FEF3C7',
        },
        surface: {
          canvas: '#F8FAFC',
          card: '#FFFFFF',
          border: '#E2E8F0',
        },
        semantic: {
          success: '#16A34A',
          'success-bg': '#DCFCE7',
          warning: '#D97706',
          'warning-bg': '#FEF3C7',
          danger: '#DC2626',
          'danger-bg': '#FEE2E2',
          info: '#0284C7',
          'info-bg': '#E0F2FE',
          royal: '#6D28D9',
          'royal-bg': '#EDE9FE',
        },
      },
      borderRadius: {
        card: '12px',
        control: '8px',
      },
      boxShadow: {
        card: '0 1px 2px 0 rgb(15 23 42 / 0.05), 0 1px 3px 0 rgb(15 23 42 / 0.04)',
        'card-hover': '0 10px 25px -5px rgb(30 58 138 / 0.08), 0 4px 10px -6px rgb(15 23 42 / 0.06)',
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
