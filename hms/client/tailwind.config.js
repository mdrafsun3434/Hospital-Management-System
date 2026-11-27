module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: { extend: {
    colors: { ink: '#1f2340', teal: { DEFAULT: '#6a5bd8', soft: '#eeebfc' }, pulse: '#e5484d', paper: '#f6f6fb' },
    fontFamily: { sans: ['var(--font-inter)', 'system-ui', 'sans-serif'] } } },
};