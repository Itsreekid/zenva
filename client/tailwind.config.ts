import type { Config } from 'tailwindcss'

export default {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        zenva: {
          charcoal: '#1e1035',
          gold: '#c1a57b',
          stone: '#e0d8d0',
          error: '#d32f2f',
          success: '#22c55e',
          bg: '#F4F0FF',
          dark: '#1E0A3C',
          purple: '#5C17E5',
          lilac: '#8B5CF6',
          light: '#EBE4FF',
          border: '#D4C6FF'
        }
      },
      fontFamily: {
        sans: ['var(--font-outfit)', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 10px 40px -10px rgba(92, 23, 229, 0.1)',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-100%)' },
        }
      },
      animation: {
        marquee: 'marquee 30s linear infinite',
      }
    },
  },
  plugins: [],
} satisfies Config
