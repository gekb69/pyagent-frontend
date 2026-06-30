export default {
  content: ['./index.html','./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        dark: { 900:'#020408', 800:'#080f1a', 700:'#0d1825', 600:'#132030' },
        neon: { green:'#00ff88', blue:'#0088ff', purple:'#8800ff', cyan:'#00ccff' },
        g: { 400:'#34d399', 500:'#10b981', 600:'#059669' },
        b: { 400:'#818cf8', 500:'#6366f1', 600:'#4f46e5' },
        p: { 400:'#c084fc', 500:'#a855f7', 600:'#9333ea' }
      },
      fontFamily: { mono: ["'JetBrains Mono'", 'Consolas', 'monospace'] },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.25s ease-out',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'blink': 'blink 1s step-end infinite',
        'spin-slow': 'spin 3s linear infinite',
        'glow-pulse': 'glowPulse 2s ease-in-out infinite'
      },
      keyframes: {
        fadeIn:    { from:{ opacity:0 }, to:{ opacity:1 } },
        slideUp:   { from:{ opacity:0, transform:'translateY(12px)' }, to:{ opacity:1, transform:'translateY(0)' } },
        blink:     { '0%,100%':{ opacity:1 }, '50%':{ opacity:0 } },
        glowPulse: { '0%,100%':{ boxShadow:'0 0 8px #00ff8840' }, '50%':{ boxShadow:'0 0 24px #00ff8880, 0 0 48px #00ff8830' } }
      }
    }
  },
  plugins: []
}
