import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './index.html',
    './src/**/*.{ts,tsx,js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Deep space dark palette
        space: {
          950: '#030308',
          900: '#07070f',
          800: '#0d0d1a',
          700: '#121224',
          600: '#1a1a2e',
          500: '#22223b',
        },
        // Neon accents
        neon: {
          cyan:    '#00f5ff',
          purple:  '#bf5fff',
          emerald: '#00ff88',
          rose:    '#ff4d6d',
          amber:   '#ffb700',
          blue:    '#4361ee',
        },
        // Base color (DNA base pairs)
        base: {
          A: '#00ff88',  // emerald
          T: '#ff4d6d',  // rose
          C: '#4361ee',  // blue
          G: '#ffb700',  // amber
        },
      },
      fontFamily: {
        mono:    ['JetBrains Mono', 'Fira Code', 'monospace'],
        display: ['Orbitron', 'monospace'],
        body:    ['Sora', 'sans-serif'],
      },
      boxShadow: {
        'neon-cyan':    '0 0 20px rgba(0,245,255,0.4), 0 0 40px rgba(0,245,255,0.2)',
        'neon-purple':  '0 0 20px rgba(191,95,255,0.4), 0 0 40px rgba(191,95,255,0.2)',
        'neon-emerald': '0 0 20px rgba(0,255,136,0.4), 0 0 40px rgba(0,255,136,0.2)',
        'neon-rose':    '0 0 20px rgba(255,77,109,0.4), 0 0 40px rgba(255,77,109,0.2)',
        'neon-amber':   '0 0 20px rgba(255,183,0,0.4), 0 0 40px rgba(255,183,0,0.2)',
      },
      animation: {
        'pulse-slow':   'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'spin-slow':    'spin 8s linear infinite',
        'float':        'float 6s ease-in-out infinite',
        'glow-pulse':   'glowPulse 2s ease-in-out infinite',
        'dna-twist':    'dnaTwist 2s linear infinite',
        'shimmer':      'shimmer 2s linear infinite',
        'slide-in-left':'slideInLeft 0.4s ease-out',
        'slide-in-right':'slideInRight 0.4s ease-out',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':       { transform: 'translateY(-10px)' },
        },
        glowPulse: {
          '0%, 100%': { opacity: '1', filter: 'brightness(1)' },
          '50%':       { opacity: '0.7', filter: 'brightness(1.5)' },
        },
        dnaTwist: {
          '0%':   { transform: 'rotate(0deg) scaleY(1)' },
          '25%':  { transform: 'rotate(90deg) scaleY(0.5)' },
          '50%':  { transform: 'rotate(180deg) scaleY(1)' },
          '75%':  { transform: 'rotate(270deg) scaleY(0.5)' },
          '100%': { transform: 'rotate(360deg) scaleY(1)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        slideInLeft: {
          from: { opacity: '0', transform: 'translateX(-20px)' },
          to:   { opacity: '1', transform: 'translateX(0)' },
        },
        slideInRight: {
          from: { opacity: '0', transform: 'translateX(20px)' },
          to:   { opacity: '1', transform: 'translateX(0)' },
        },
      },
      backgroundImage: {
        'space-gradient':   'radial-gradient(ellipse at top, #0d0d2b 0%, #030308 70%)',
        'card-gradient':    'linear-gradient(135deg, rgba(255,255,255,0.05) 0%, rgba(255,255,255,0.02) 100%)',
        'neon-shimmer':     'linear-gradient(90deg, transparent 0%, rgba(0,245,255,0.1) 50%, transparent 100%)',
      },
    },
  },
  plugins: [],
}

export default config
