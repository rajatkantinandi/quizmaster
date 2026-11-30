const dialogHidden = {
  opacity: '0',
  transform: 'translate(var(--tw-translate-x, 0), var(--tw-translate-y, 0)) scale(0.92)',
};

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./src/**/*.{js,jsx,ts,tsx}', './public/index.html'],
  theme: {
    extend: {
      colors: {
        border: 'var(--border)',
        input: 'var(--input)',
        ring: 'var(--ring)',
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        primary: {
          DEFAULT: 'rgb(var(--qm-primary-rgb) / <alpha-value>)',
          action: 'var(--primary-button-bg)',
          hover: 'var(--primary-button-bg-hover)',
          foreground: 'var(--primary-foreground)',
        },
        secondary: {
          DEFAULT: 'var(--secondary-card-bg)',
          foreground: 'var(--qm-primary)',
        },
        destructive: {
          DEFAULT: 'var(--destructive)',
          hover: 'var(--destructive-hover)',
          foreground: 'var(--on-solid)',
          text: 'var(--destructive-text)',
          muted: 'var(--destructive-muted)',
        },
        success: {
          DEFAULT: 'var(--success)',
          hover: 'var(--success-hover)',
          text: 'var(--success-text)',
          muted: 'var(--correct-answer-bg)',
        },
        warning: {
          DEFAULT: 'var(--warning)',
          foreground: 'var(--warning-foreground)',
        },
        info: {
          DEFAULT: 'var(--info)',
          hover: 'var(--info-hover)',
        },
        'neutral-action': {
          DEFAULT: 'var(--neutral-action)',
          hover: 'var(--neutral-action-hover)',
        },
        'preview-action': {
          DEFAULT: 'var(--preview-action)',
          hover: 'var(--preview-action-hover)',
          text: 'var(--preview-action-text)',
          muted: 'var(--preview-action-muted)',
        },
        'import-action': {
          DEFAULT: 'var(--import-action)',
          hover: 'var(--import-action-hover)',
        },
        'on-solid': 'rgb(var(--on-solid-rgb) / <alpha-value>)',
        'on-light': 'var(--on-light)',
        scrim: 'rgb(var(--scrim-rgb) / <alpha-value>)',
        'demo-play': 'var(--demo-play-bg)',
        'demo-caption': 'var(--demo-caption-bg)',
        'timer-track': 'var(--timer-track)',
        muted: {
          DEFAULT: 'var(--muted)',
          foreground: 'var(--muted-foreground)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          foreground: 'var(--accent-foreground)',
        },
        popover: {
          DEFAULT: 'var(--popover)',
          foreground: 'var(--popover-foreground)',
        },
        card: {
          DEFAULT: 'var(--qm-card-bg)',
          foreground: 'var(--qm-primary)',
        },
        'input-bg': 'var(--input-bg)',
        'checkbox-bg': 'var(--checkbox-bg)',
        'default-button': {
          DEFAULT: 'var(--default-button-bg)',
          hover: 'var(--default-button-bg-hover)',
        },
        'qm-card': {
          DEFAULT: 'var(--qm-card-bg)',
          border: 'var(--qm-card-border)',
        },
        'correct-color': 'var(--correct-color)',
        'incorrect-color': 'var(--incorrect-color)',
      },
      backgroundImage: {
        'game-start': 'var(--game-start-gradient)',
      },
      fontFamily: {
        display: ['Comfortaa', 'cursive'],
        body: ['Ubuntu', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '0',
        'quiz-card': '10px',
      },
      keyframes: {
        slidedown: {
          to: { transform: 'scaleY(1)', opacity: '1' },
        },
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' },
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' },
        },
        'dialog-in': {
          from: dialogHidden,
        },
        'dialog-out': {
          to: dialogHidden,
        },
        'border-roll': {
          '50%': {
            background: 'repeating-linear-gradient(45deg, var(--correct-color) 2%, var(--qm-primary) 4%)',
          },
          '100%': {
            background: 'repeating-linear-gradient(45deg, var(--correct-color) 3%, var(--qm-primary) 5%)',
          },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'dialog-in': 'dialog-in 300ms ease-out',
        'dialog-out': 'dialog-out 150ms ease-in',
        'border-roll': 'border-roll 0.5s linear infinite',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
