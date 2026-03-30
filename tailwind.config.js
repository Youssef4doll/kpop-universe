/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // This scans all your component files for Tailwind classes
  ],
  theme: {
    extend: {
      // THE FIX: Define our custom theme colors here
      colors: {
        // This creates classes like `bg-background`, `border-background`
        background: 'var(--color-background)', 
        
        // This creates `text-text-dark`, `bg-text-dark`, etc.
        'text-dark': 'var(--color-text-dark)', 
        'text-light': 'var(--color-text-light)',

        // For direct use like `bg-primary` or `text-primary`
        primary: 'var(--color-primary)', 
      },
      // Keep the brand-specific font family for easy use
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Poppins', 'sans-serif'], // Renamed from 'font-display-wide' for simplicity
      },
    },
  },
  plugins: [],
}