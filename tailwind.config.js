/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        obsidian: '#0B0C0E',
        charcoal: '#121417',
        elevated: '#181B20',
        surface: '#1F232A',
        hairline: '#282D36',
        gold: {
          DEFAULT: '#D4A853',
          soft: '#E3BE73',
          dim: '#8F6E2E',
        },
        ivory: '#F2EFE9',
        muted: '#8D95A5',
        emeraldBrand: '#36B37E',
        crimsonBrand: '#DC5353',
        amberBrand: '#E09F3E',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
