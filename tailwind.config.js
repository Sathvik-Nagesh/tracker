/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        border: 'var(--border)',
        green: {
          neon: 'var(--neon-green)',
        },
        magenta: {
          neon: 'var(--neon-magenta)',
        },
        amber: 'var(--amber)',
        text: 'var(--text)'
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Archivo Black', 'sans-serif'],
        mono: ['JetBrains Mono', 'Space Mono', 'monospace']
      }
    },
  },
  plugins: [],
}
