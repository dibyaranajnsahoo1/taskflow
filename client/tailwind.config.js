/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans:    ['"DM Sans"', 'system-ui', 'sans-serif'],
        display: ['"Syne"', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace']
      },
      colors: {
        brand: {
          50: '#eef5ff', 100: '#d9e8ff', 200: '#bcd5ff', 300: '#8eb8ff',
          400: '#598eff', 500: '#3b6ef5', 600: '#2550ea', 700: '#1d3fd6',
          800: '#1e35ae', 900: '#1e318a', 950: '#162054'
        },
        surface: { 0: '#ffffff', 50: '#f8f9fc', 100: '#f1f3f8', 200: '#e4e8f0', 300: '#d0d6e4' }
      },
      boxShadow: {
        card:       '0 1px 3px 0 rgb(0 0 0/.06), 0 1px 2px -1px rgb(0 0 0/.06)',
        'card-hover': '0 4px 16px 0 rgb(0 0 0/.10)',
        modal:      '0 20px 60px -10px rgb(0 0 0/.18)'
      },
      borderRadius: { xl2: '1rem', xl3: '1.25rem' },
      animation: {
        'fade-in':  'fadeIn .2s ease-out',
        'slide-up': 'slideUp .3s cubic-bezier(.16,1,.3,1)',
        'scale-in': 'scaleIn .2s cubic-bezier(.16,1,.3,1)'
      },
      keyframes: {
        fadeIn:  { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        scaleIn: { from: { opacity: 0, transform: 'scale(.96)' }, to: { opacity: 1, transform: 'scale(1)' } }
      }
    }
  },
  plugins: []
};
