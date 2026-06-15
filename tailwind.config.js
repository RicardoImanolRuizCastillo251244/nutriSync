/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#3D4943',
        'primary-dark': '#2F3A35',
        'primary-light': '#E8EDE9',
      },
    },
  },
  plugins: [],
};
