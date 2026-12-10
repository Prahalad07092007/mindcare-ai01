/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef7ff',
          100: '#d9edff',
          200: '#bce0ff',
          300: '#8ecdff',
          400: '#59b0ff',
          500: '#2d8cf0',
          600: '#1a6fd6',
          700: '#1659b0',
          800: '#184b8e',
          900: '#194075',
        },
        tealcare: {
          50: '#effcfb',
          100: '#d7f7f4',
          200: '#b3efe9',
          300: '#7ee2d9',
          400: '#42cbc1',
          500: '#24afa6',
          600: '#1b8d87',
          700: '#19706d',
          800: '#195a58',
          900: '#194b49',
        },
        lavender: {
          50: '#f6f5ff',
          100: '#eeecfe',
          200: '#dfdcfd',
          300: '#c7bffb',
          400: '#a99bf7',
          500: '#8b74f1',
          600: '#7756e6',
          700: '#6543d0',
          800: '#5438ad',
          900: '#46308d',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px -6px rgba(25, 64, 117, 0.08)',
        card: '0 4px 20px -2px rgba(27, 141, 135, 0.08)',
      },
    },
  },
  plugins: [],
};
