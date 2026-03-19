/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{svelte,js,ts}'],
  theme: {
    extend: {
      colors: {
        // Brutalist-minimal monochrome — matching SwissKeyboard main site
        sk: {
          bg: '#fafafa',
          surface: '#ffffff',
          'surface-hover': '#f0f0f0',
          'surface-alt': '#f5f5f5',
          border: '#e0e0e0',
          'text-primary': '#0a0a0a',
          'text-body': '#555555',
          'text-muted': '#888888',
          'text-faint': '#bbbbbb',
          // Functional — minimal, used sparingly
          correct: '#2a2a2a',
          wrong: '#999999',
          accent: '#0a0a0a'
        }
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Helvetica', 'Arial', 'sans-serif'],
        mono: ['"SF Mono"', '"Fira Code"', '"Fira Mono"', '"Roboto Mono"', 'monospace']
      },
      borderRadius: {
        sm: '6px',
        md: '10px',
        lg: '14px'
      },
      maxWidth: {
        content: '52rem',
        wide: '64rem'
      },
      animation: {
        'slide-up': 'slide-up 0.25s ease-out',
        'fade-in': 'fade-in 0.25s ease-out',
        'scale-in': 'scale-in 0.2s ease-out'
      },
      keyframes: {
        'slide-up': {
          '0%': { transform: 'translateY(12px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' }
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' }
        },
        'scale-in': {
          '0%': { transform: 'scale(0.95)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' }
        }
      }
    }
  },
  plugins: []
};
