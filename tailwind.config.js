/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#F5F1E8',
        cream: '#EDE8DD',
        charcoal: '#30332E',
        sage: {
          DEFAULT: '#929B7B',
          dark: '#7A8364',
          soft: '#E7EAE0',
        },
        bordergrey: '#E3DED3',
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
