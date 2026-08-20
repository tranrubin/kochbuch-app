/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        mint: { 50: '#f4fae3', 100: '#e9f6c4', 200: '#dcf19d', 300: '#cbe870', 400: '#b8dd45', 600: '#5a7a12' },
        lavender: { 50: '#f6f1fb', 100: '#ece2f7', 200: '#dccbf0', 300: '#c7ade6' },
        peach: { 50: '#fdf0ea', 100: '#fbdfd1', 200: '#f8c6ad', 300: '#f4a67f' },
        sky: { 50: '#eef5fd', 100: '#d8e9fb', 200: '#bad8f7', 300: '#93c1f1' },
        blush: { 50: '#fdeef6', 100: '#fbdcec', 200: '#f7c0dc', 300: '#f199c5' },
        ink: { DEFAULT: '#17181a', soft: '#5b6066', muted: '#8b9198' },
      },
      fontFamily: {
        sans: ['Nunito', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
      },
      borderRadius: { card: '1.75rem', pill: '999px' },
      boxShadow: {
        card: '0 8px 24px -12px rgb(23 24 26 / 0.18)',
        float: '0 12px 32px -8px rgb(23 24 26 / 0.28)',
      },
      keyframes: {
        'fade-up': { '0%': { opacity: '0', transform: 'translateY(12px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'scale-in': { '0%': { opacity: '0', transform: 'scale(0.94)' }, '100%': { opacity: '1', transform: 'scale(1)' } },
        'slide-up': { '0%': { transform: 'translateY(100%)' }, '100%': { transform: 'translateY(0)' } },
      },
      animation: {
        'fade-up': 'fade-up 0.4s cubic-bezier(0.22,1,0.36,1) both',
        'scale-in': 'scale-in 0.25s cubic-bezier(0.22,1,0.36,1) both',
        'slide-up': 'slide-up 0.3s cubic-bezier(0.22,1,0.36,1) both',
      },
    },
  },
  plugins: [],
}
