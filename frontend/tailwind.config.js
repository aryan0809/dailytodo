/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter var', 'Inter', 'system-ui', 'sans-serif'] },
      animation: {
        'pop':    'pop 0.2s cubic-bezier(0.34,1.56,0.64,1)',
        'slide-up': 'slideUp 0.3s cubic-bezier(0.34,1.2,0.64,1)',
        'fade-in':  'fadeIn 0.2s ease',
      },
      keyframes: {
        pop:     { '0%': { transform: 'scale(0.8)', opacity: 0 }, '100%': { transform: 'scale(1)', opacity: 1 } },
        slideUp: { '0%': { transform: 'translateY(20px)', opacity: 0 }, '100%': { transform: 'translateY(0)', opacity: 1 } },
        fadeIn:  { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
      },
    },
  },
  plugins: [],
}
