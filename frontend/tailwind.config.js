/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#2D6A4F',
        dark: '#1B4332',
        secondary: '#52B788',
        mist: '#95D5B2',
        light: '#D8F3DC',
        background: '#F9FBFA',
        smoke: '#F1F5F3',
        earth: '#6B4F3A',
        gold: '#E9C46A',
        clay: '#F4A261',
        stone: '#264653',
        error: '#E63946',
        warning: '#E9C46A',
      },
      fontFamily: {
        display: ['Playfair Display', 'serif'],
        sans: ['DM Sans', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
      },
      boxShadow: {
        'card': '0 2px 12px rgba(27,67,50,0.06)',
        'card-hover': '0 8px 30px rgba(27,67,50,0.12)',
        'nav': '0 1px 20px rgba(27,67,50,0.06)',
      },
      borderRadius: {
        'xl': '16px',
        '2xl': '20px',
      }
    },
  },
  plugins: [],
}

