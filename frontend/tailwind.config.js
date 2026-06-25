/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'],
      },
      colors: {
        // Modern Blue Palette (macOS style)
        primary: {
          50: '#f0f7ff',
          100: '#e0efff',
          200: '#bae0ff',
          300: '#7cc5ff',
          400: '#36a3ff',
          500: '#0080ff',
          600: '#0066dd',
          700: '#0052b3',
          800: '#003d99',
          900: '#002966',
        },
        secondary: {
          50: '#f5f8ff',
          100: '#ebf1ff',
          200: '#d7e3ff',
          300: '#adc5ff',
          400: '#809dff',
          500: '#5b7dff',
          600: '#4560ff',
          700: '#3847d9',
          800: '#2d38b3',
          900: '#1f2666',
        },
        surface: {
          light: '#ffffff',
          dark: '#1a1a1a',
          secondary: '#f5f5f5',
          tertiary: '#efefef',
        },
      },
      backgroundColor: {
        glass: 'rgba(255, 255, 255, 0.7)',
        'glass-dark': 'rgba(30, 30, 30, 0.6)',
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        // Soft shadows like macOS
        sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        base: '0 1px 3px 0 rgba(0, 0, 0, 0.08), 0 1px 2px -1px rgba(0, 0, 0, 0.04)',
        md: '0 4px 6px -1px rgba(0, 0, 0, 0.08), 0 2px 4px -2px rgba(0, 0, 0, 0.04)',
        lg: '0 10px 15px -3px rgba(0, 0, 0, 0.08), 0 4px 6px -4px rgba(0, 0, 0, 0.04)',
        xl: '0 20px 25px -5px rgba(0, 0, 0, 0.08), 0 8px 10px -6px rgba(0, 0, 0, 0.04)',
        glow: '0 0 20px rgba(0, 128, 255, 0.3)',
        'glow-lg': '0 0 40px rgba(0, 128, 255, 0.2)',
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '24px',
      },
      transitionProperty: {
        DEFAULT: 'color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, filter, backdrop-filter',
      },
      transitionDuration: {
        250: '250ms',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(2px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}