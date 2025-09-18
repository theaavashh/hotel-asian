/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    "../../apps/**/src/**/*.{js,ts,jsx,tsx,mdx}",
    "../../packages/**/src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        'bricolage': ['var(--font-bricolage-grotesque)', 'sans-serif'],
      },
    },
  },
  plugins: [],
}




