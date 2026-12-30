/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        slate: {
          850: '#151c2e',
        },
        racing: {
          bg: '#05070d',
          card: '#0c101c',
          cardBorder: '#1e293b',
          surface: '#111827',
          cyan: '#00f0ff',
          red: '#ff1801',
          gold: '#ffd000',
          green: '#00ff88',
          purple: '#bf5af2',
        },
      },
      fontFamily: {
        mono: ['SF Mono', 'ui-monospace', 'Menlo', 'Monaco', 'Cascadia Mono', 'Courier New', 'monospace'],
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
      boxShadow: {
        'glow-cyan': '0 0 15px -3px rgba(0, 240, 255, 0.45)',
        'glow-red': '0 0 15px -3px rgba(255, 24, 1, 0.45)',
        'glow-gold': '0 0 15px -3px rgba(255, 208, 0, 0.45)',
        'glow-green': '0 0 15px -3px rgba(0, 255, 136, 0.45)',
      },
      padding: {
        'safe-top': 'env(safe-area-inset-top, 0px)',
        'safe-bottom': 'env(safe-area-inset-bottom, 0px)',
        'safe-left': 'env(safe-area-inset-left, 0px)',
        'safe-right': 'env(safe-area-inset-right, 0px)',
      },
      margin: {
        'safe-top': 'env(safe-area-inset-top, 0px)',
        'safe-bottom': 'env(safe-area-inset-bottom, 0px)',
      },
    },
  },
  plugins: [],
}
