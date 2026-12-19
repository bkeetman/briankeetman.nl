/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './posts/**/*.{md,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          pink: '#d5147b',
          dark: '#1a1919',
          'dark-light': '#2a2a2a',
          light: '#fdf2ff',
        },
      },
      fontFamily: {
        // Local fonts from src/app/layout.tsx (next/font), same as the homepage.
        display: ['var(--font-bebas-neue)', '"Bebas Neue"', 'system-ui', 'sans-serif'],
        sans: ['var(--font-inter)', '"Inter"', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        tightest: '-0.06em',
        blog: '0.08em',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};
