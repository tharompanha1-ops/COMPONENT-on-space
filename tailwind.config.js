/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        accent: 'var(--accent)',
        accent2: 'var(--accent-2)',
        accent3: 'var(--accent-3)',
        ink: 'var(--text)',
        dim: 'var(--text-dim)',
        good: 'var(--good)',
        bad: 'var(--bad)',
      },
      fontFamily: {
        sans: ['Kantumruy Pro', 'Inter', 'Noto Sans Khmer', 'Battambang', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        khmer: ['Kantumruy Pro', 'Noto Sans Khmer', 'Battambang', 'Inter', 'sans-serif'],
        display: ['Noto Serif Khmer', 'Hanuman', 'Battambang', 'Kantumruy Pro', 'Inter', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1.1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        acry: 'var(--shadow-1)',
        acryLg: 'var(--shadow-2)',
        glow: '0 0 0 1px var(--border), 0 8px 40px rgba(59,130,246,0.18)',
      },
      spacing: {
        'safe-b': 'env(safe-area-inset-bottom)',
      },
    },
  },
  plugins: [],
}
