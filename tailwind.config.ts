import type { Config } from 'tailwindcss'

const config: Config = {
    content: [
        './pages/**/*.{js,ts,jsx,tsx,mdx}',
        './components/**/*.{js,ts,jsx,tsx,mdx}',
        './app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                // Paleta corporativa Elgueta
                primary: {
                    50: '#e8ecf5',
                    100: '#c2cee6',
                    200: '#99aed6',
                    300: '#708ec6',
                    400: '#5276ba',
                    500: '#345eae',
                    600: '#2d56a7',
                    700: '#244c9d',
                    800: '#1c4294',
                    900: '#0D2560', // Azul marino Elgueta
                },
                // Elgueta Brand Colors
                navy: {
                    DEFAULT: '#1B2B4B',
                    50: '#E8EBF0',
                    100: '#D1D7E1',
                    200: '#A3AFC3',
                    300: '#7587A5',
                    400: '#485E87',
                    500: '#1B2B4B',
                    600: '#182643',
                    700: '#14203A',
                    800: '#111A31',
                    900: '#0A1628',
                    950: '#060D1A',
                },
                elgueta: {
                    orange: '#E8461E',
                    'orange-dark': '#D63D18',
                    'orange-light': '#F05A34',
                },
                secondary: {
                    50: '#fef5f1',
                    100: '#fde5dc',
                    200: '#fbc4b5',
                    300: '#f9a38e',
                    400: '#f78870',
                    500: '#f56d52',
                    600: '#f3654b',
                    700: '#f15a41',
                    800: '#ef5038',
                    900: '#EF3800', // Naranja Elgueta
                },
                success: {
                    50: '#f0fdf4',
                    100: '#dcfce7',
                    200: '#bbf7d0',
                    300: '#86efac',
                    400: '#4ade80',
                    500: '#22c55e',
                    600: '#16a34a',
                    700: '#15803d',
                    800: '#166534',
                    900: '#14532d',
                },
                warning: {
                    50: '#fffbeb',
                    100: '#fef3c7',
                    200: '#fde68a',
                    300: '#fcd34d',
                    400: '#fbbf24',
                    500: '#f59e0b',
                    600: '#d97706',
                    700: '#b45309',
                    800: '#92400e',
                    900: '#78350f',
                },
                danger: {
                    50: '#fef2f2',
                    100: '#fee2e2',
                    200: '#fecaca',
                    300: '#fca5a5',
                    400: '#f87171',
                    500: '#ef4444',
                    600: '#dc2626',
                    700: '#b91c1c',
                    800: '#991b1b',
                    900: '#7f1d1d',
                },
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
                display: ['Outfit', 'Inter', 'sans-serif'],
            },
            boxShadow: {
                'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.15)',
                'glass-lg': '0 12px 48px 0 rgba(31, 38, 135, 0.2)',
            },
            backdropBlur: {
                xs: '2px',
            },
            animation: {
                'fade-in': 'fadeIn 0.5s ease-in-out',
                'slide-up': 'slideUp 0.4s ease-out',
                'slide-down': 'slideDown 0.4s ease-out',
                'scale-in': 'scaleIn 0.3s ease-out',
            },
            keyframes: {
                fadeIn: {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
                slideUp: {
                    '0%': { transform: 'translateY(20px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                slideDown: {
                    '0%': { transform: 'translateY(-20px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                scaleIn: {
                    '0%': { transform: 'scale(0.95)', opacity: '0' },
                    '100%': { transform: 'scale(1)', opacity: '1' },
                },
            },
        },
    },
    plugins: [],
}
export default config
