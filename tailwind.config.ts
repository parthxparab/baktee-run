import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        blush: '#ff4f81',
        rose: '#ff7aa2',
        berry: '#7a1f48',
      },
      boxShadow: {
        glow: '0 20px 45px rgba(122,31,72,0.28)',
      },
      keyframes: {
        floaty: {
          '0%,100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
      },
      animation: {
        floaty: 'floaty 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
} satisfies Config;
