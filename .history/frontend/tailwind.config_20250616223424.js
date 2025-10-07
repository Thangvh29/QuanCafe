/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./src/assets/style/**/*.css", // Include your custom CSS files
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};