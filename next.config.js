/** @type {import('next').NextConfig} */
const nextConfig = {
    reactStrictMode: true,
    images: {
        remotePatterns: [
            { protocol: 'https', hostname: 'lh3.googleusercontent.com' },
            { protocol: 'https', hostname: 'firebasestorage.googleapis.com' },
        ],
    },
    env: {
        NEXT_PUBLIC_APP_NAME: 'Compliance Pro',
        NEXT_PUBLIC_APP_VERSION: '1.0.0',
    },
    async headers() {
        const isDev = process.env.NODE_ENV === 'development';

        const cspDirectives = [
            "default-src 'self'",
            // 🔒 CR-07: unsafe-eval solo en desarrollo (HMR). En producción los scripts son pre-bundled.
            `script-src 'self' ${isDev ? "'unsafe-eval'" : ''} 'unsafe-inline' https://apis.google.com https://www.gstatic.com`.trim(),
            "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
            "img-src 'self' data: blob: https://lh3.googleusercontent.com https://firebasestorage.googleapis.com https://www.gstatic.com",
            "connect-src 'self' https://*.googleapis.com https://*.firebaseio.com https://*.cloudfunctions.net wss://*.firebaseio.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com",
            "font-src 'self' https://fonts.gstatic.com",
            "frame-src https://accounts.google.com https://compliance-a7928.firebaseapp.com",
            "frame-ancestors 'none'",
            // 🔒 CR-07: Bloquear plugins/objetos (Flash, Java) + workers solo del mismo origen
            "object-src 'none'",
            "worker-src 'self' blob:",
            "base-uri 'self'",
            "form-action 'self'",
            "upgrade-insecure-requests",
        ].join('; ');

        return [
            {
                source: '/(.*)',
                headers: [
                    { key: 'X-Frame-Options', value: 'DENY' },
                    { key: 'X-Content-Type-Options', value: 'nosniff' },
                    { key: 'X-XSS-Protection', value: '1; mode=block' },
                    { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
                    // 🔒 IM-09: Micrófono restringido a self (AudioRecorder.tsx lo necesita)
                    { key: 'Permissions-Policy', value: 'camera=(), microphone=(self), geolocation=(), payment=()' },
                    // HSTS: 2 años + preload (standard recomendado)
                    { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
                    // Content Security Policy
                    { key: 'Content-Security-Policy', value: cspDirectives },
                ],
            },
        ];
    },
}

module.exports = nextConfig
