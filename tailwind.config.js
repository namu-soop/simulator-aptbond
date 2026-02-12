/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './pages/**/*.{js,ts,jsx,tsx,mdx}',
        './components/**/*.{js,ts,jsx,tsx,mdx}',
        './app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Pretendard', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'Roboto', 'Helvetica Neue', 'Segoe UI', 'Apple SD Gothic Neo', 'Noto Sans KR', 'Malgun Gothic', 'sans-serif'],
            },
            colors: {
                primary: {
                    DEFAULT: '#053C3C', // Deep Green
                    hover: '#0A5858',
                    light: '#EAF4EC',   // Soft Mint (Proposal Background)
                    card: '#FFFFFF',
                },
                secondary: {
                    DEFAULT: '#EAF4EC', // Soft Mint
                    dark: '#cfe0da',
                },
                accent: {
                    DEFAULT: '#14B8A6', // Teal (harmonizes with primary)
                    hover: '#0D9488',
                },
                gray: {
                    light: '#F8F9FA',
                    medium: '#9CA3AF',
                    dark: '#1F2937',
                    text: '#2a2a2a',
                },
            },
        },
    },
    plugins: [],
}
