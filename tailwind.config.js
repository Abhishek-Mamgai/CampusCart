/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        uniBlue: '#1d4ed8',
        skyMist: '#eff6ff',
      },
    },
  },
  plugins: [],
};
