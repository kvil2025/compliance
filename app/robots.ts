import { MetadataRoute } from 'next';

/**
 * ME-12: Dynamic robots.txt for SEO
 * Public pages indexed, dashboard/API routes blocked.
 */
export default function robots(): MetadataRoute.Robots {
    const baseUrl = (process.env.NEXT_PUBLIC_APP_URL ?? 'https://compliance-pro-indol.vercel.app')
        .replace(/\/$/, '');

    return {
        rules: [
            {
                userAgent: '*',
                allow: ['/', '/solicitar-demo', '/privacidad', '/terminos'],
                disallow: ['/dashboard/', '/api/', '/admin/', '/empresas/', '/login', '/auth/'],
            },
        ],
        sitemap: `${baseUrl}/sitemap.xml`,
    };
}
