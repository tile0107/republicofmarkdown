tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        ghBg: '#0d1117',
        ghSurface: '#161b22',
        ghPanel: '#21262d',
        ghBorder: '#30363d',
        ghText: '#e6edf3',
        ghMuted: '#8b949e',
        ghAccent: '#58a6ff',
        ghGreen: '#238636',
        ghGreenHover: '#2ea043',
        ghBlue: '#1f6feb',
        ghBlueHover: '#388bfd',
        rogRed: '#ff003c',
      }
    }
  }
};