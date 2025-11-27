/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./theme/**/*.{js,jsx,ts,tsx}", "./theme/**/*.html"],
  theme: {
    extend: {
      fontFamily: {
        tenorsans: ["Tenor Sans"],
      },
    },
  },
  plugins: [],
};
