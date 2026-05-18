/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
      colors: {
        // Academic gold palette (also aliased as `brand` for backward compatibility)
        brand: {
          50: '#FBF6E4',
          100: '#F3E8C9',
          200: '#E8D6A4',
          300: '#D9C079',
          400: '#BFA46F',
          500: '#AC8A47',
          600: '#9A741F',
          700: '#7A5C1E',
          800: '#5C4416',
          900: '#3E2D0E',
        },
        parchment: {
          50: '#FFFEFA',
          100: '#F7F5F0',
          200: '#E6E1D8',
          300: '#D4CFC4',
        },
        ink: {
          50: '#F9FAFB',
          100: '#F3F4F6',
          200: '#E5E7EB',
          300: '#D1D5DB',
          400: '#9CA3AF',
          500: '#6B7280',
          600: '#4B5563',
          700: '#374151',
          800: '#1F2933',
          900: '#1C1C1E',
        },
        sidebar: {
          DEFAULT: '#1C1C1E',
          active: '#2C2C2E',
        },
        success: {
          50: '#E8F1ED',
          600: '#2F6F5E',
          700: '#23574A',
        },
      },
    },
  },
  plugins: [],
};
