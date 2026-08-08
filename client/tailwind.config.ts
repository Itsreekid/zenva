import type { Config } from 'tailwindcss'

export default {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        nyvara: {
          gold: '#C5A059',
          charcoal: '#1A1A1A',
          error: '#d32f2f',
          success: '#22c55e',
        },
        zenva: {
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
      }
    },
  },
  plugins: [],
} satisfies Config
