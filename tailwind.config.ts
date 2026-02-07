import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#0b0b0f',
        night: '#0f1115',
        mist: '#8b90a3',
        coin: '#f4c44d',
        teal: '#3dd9b5',
        rose: '#ff6b6b',
      },
      boxShadow: {
        glow: '0 10px 40px rgba(61, 217, 181, 0.2)',
      },
    },
  },
  plugins: [],
};

export default config;
