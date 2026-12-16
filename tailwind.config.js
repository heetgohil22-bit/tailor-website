/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FAF7F2',
        cream: '#F2ECE4',
        charcoal: '#2B2B2B',
        maroon: {
          DEFAULT: '#8B2635',
          dark: '#6E1C28',
          light: '#B85D67',
        },
        rose: {
          dusty: '#B85D67',
        },
        gold: {
          DEFAULT: '#C59B5F',
          light: '#DFC394',
          dark: '#A47C42',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        boutique: '0 10px 35px -10px rgba(43, 43, 43, 0.08)',
        card: '0 4px 20px -4px rgba(139, 38, 53, 0.08)',
      },
    },
  },
  plugins: [],
};
