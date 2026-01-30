/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#0A60FF',
        success: '#22C55E',
        error: '#DE350B',
        warning: '#FFAB00',
        background: '#F4F5F7',
        surface: '#FFFFFF',
        'text-main': '#172B4D',
        'text-secondary': '#42526E',
        border: '#DFE1E6',
        // Hover states
        'primary-hover': '#0850D6',
        'primary-light': '#E3EEFF',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      fontWeight: {
        regular: '400',
        semibold: '600',
        bold: '700',
      },
      borderRadius: {
        DEFAULT: '8px',
        'button': '8px',
        'card': '8px',
        'input': '8px',
      },
      boxShadow: {
        'card': '0px 4px 12px rgba(23, 43, 77, 0.08)',
        'card-hover': '0px 6px 16px rgba(23, 43, 77, 0.12)',
      },
      spacing: {
        // Escala de 8px (múltiplos de 8)
        '0': '0',
        '1': '8px',
        '2': '16px',
        '3': '24px',
        '4': '32px',
        '5': '40px',
        '6': '48px',
        '8': '64px',
        '10': '80px',
      },
      transitionDuration: {
        DEFAULT: '200ms',
      },
    },
  },
  plugins: [],
}
