import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: { '2xl': '1400px' },
    },
    extend: {
      colors: {
        /* Shadcn/ui semantic tokens */
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },

        /* Artistic palette: Violet/Purple spectrum */
        violet: {
          50:  '#f5f0ff',
          100: '#ede5ff',
          200: '#d9ccff',
          300: '#bca3ff',
          400: '#9c70ff',
          500: '#7c3aed',
          600: '#6d28d9',
          700: '#5b21b6',
          800: '#4c1d95',
          900: '#3b1278',
          950: '#250b52',
        },

        /* Warm gold/amber accent */
        gold: {
          50:  '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
        },

        /* Midnight dark mode backgrounds */
        midnight: {
          50:  '#f0eeff',
          100: '#e0dbff',
          200: '#c4baff',
          300: '#9d8eff',
          400: '#7b5cf5',
          500: '#5e35d4',
          600: '#4a27ae',
          700: '#3a1f89',
          800: '#2d1870',
          900: '#1a0f4a',
          950: '#0c0b1a',
        },
      },

      fontFamily: {
        sans:    ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-syne)', 'var(--font-inter)', 'system-ui', 'sans-serif'],
        mono:    ['var(--font-mono)', 'monospace'],
      },

      borderRadius: {
        lg:   'var(--radius)',
        md:   'calc(var(--radius) - 2px)',
        sm:   'calc(var(--radius) - 4px)',
        xl:   'calc(var(--radius) + 4px)',
        '2xl':'calc(var(--radius) + 8px)',
        '3xl':'calc(var(--radius) + 16px)',
      },

      backgroundImage: {
        'gradient-artistic': 'linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(292 72% 52%) 50%, hsl(var(--accent)) 100%)',
        'gradient-violet':   'linear-gradient(135deg, #7c3aed 0%, #9c70ff 100%)',
        'gradient-warm':     'linear-gradient(135deg, hsl(var(--accent)) 0%, hsl(4 80% 58%) 100%)',
        'gradient-card':     'linear-gradient(145deg, hsl(var(--card)) 0%, hsl(var(--secondary)) 100%)',
        'noise':             "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")",
      },

      boxShadow: {
        'artistic':    '0 4px 24px -4px hsl(var(--primary) / 0.2), 0 1px 4px hsl(var(--primary) / 0.05)',
        'artistic-lg': '0 8px 40px -8px hsl(var(--primary) / 0.3), 0 2px 8px hsl(var(--primary) / 0.08)',
        'gold':        '0 4px 24px -4px hsl(var(--accent) / 0.3)',
        'glow':        '0 0 30px hsl(var(--primary) / 0.3), 0 0 60px hsl(var(--primary) / 0.1)',
        'card-hover':  '0 12px 40px -8px hsl(var(--primary) / 0.15), 0 4px 12px -2px rgba(0,0,0,0.08)',
      },

      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to:   { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to:   { height: '0' },
        },
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(10px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in-scale': {
          from: { opacity: '0', transform: 'scale(0.96) translateY(8px)' },
          to:   { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        'slide-in-left': {
          from: { opacity: '0', transform: 'translateX(-16px)' },
          to:   { opacity: '1', transform: 'translateX(0)' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-12px)' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 20px hsl(var(--primary) / 0.3)' },
          '50%':      { boxShadow: '0 0 40px hsl(var(--primary) / 0.6)' },
        },
        'shimmer': {
          from: { backgroundPosition: '-200% center' },
          to:   { backgroundPosition: '200% center' },
        },
        'spin-slow': {
          from: { transform: 'rotate(0deg)' },
          to:   { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'accordion-down':  'accordion-down 0.2s ease-out',
        'accordion-up':    'accordion-up 0.2s ease-out',
        'fade-in':         'fade-in 0.35s ease-out',
        'fade-in-scale':   'fade-in-scale 0.4s ease-out',
        'slide-in-left':   'slide-in-left 0.35s ease-out',
        'float':           'float 4s ease-in-out infinite',
        'pulse-glow':      'pulse-glow 2.5s ease-in-out infinite',
        'shimmer':         'shimmer 2.5s linear infinite',
        'spin-slow':       'spin-slow 8s linear infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};

export default config;
