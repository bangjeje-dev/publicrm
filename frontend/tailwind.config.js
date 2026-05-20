/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
          950: '#2e1065',
        },
        primary: {
          50: '#eff4fb',
          100: '#dbe7f9',
          200: '#bed5f4',
          300: '#93b9ed',
          400: '#6c80f6',
          500: '#3C50E0',
          600: '#3C50E0',
          700: '#2b3db5',
          800: '#1c2885',
          900: '#111854',
          950: '#080b2d',
        },
        success: {
          50: '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
        },
        dark: {
          50: '#f8fafc',
          100: '#f1f5f9',
          200: '#e2e8f0',
          300: '#cbd5e1',
          400: '#94a3b8',
          500: '#64748b',
          600: '#475569',
          700: '#334155',
          750: '#222f43',
          800: '#1e293b',
          850: '#131f37',
          900: '#0f172a',
          950: '#030712',
        },
        slate: {
          150: '#eef2f6',
          250: '#d0d7de',
          450: '#6a737d',
          650: '#444d56',
        },
        emerald: {
          250: '#a7f3d0',
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      borderRadius: {
        '3xl': '0.75rem',    // 12px (previously 24px)
        '2xl': '0.625rem',   // 10px (previously 16px)
        'xl': '0.5rem',      // 8px (previously 12px)
        'lg': '0.375rem',    // 6px (previously 8px)
        'md': '0.25rem',     // 4px (previously 6px)
        'sm': '0.125rem',    // 2px (previously 4px)
      }
    },
  },
  plugins: [],
}
