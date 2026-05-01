import { MetadataRoute } from 'next';

/**
 * ME-12: Dynamic robots.txt for SEO
 * Public pages indexed, dashboard/API routes blocked.
 */
export default function robots(): MetadataRoute.Robots {
    return {
        rules: [
            {
                userAgent: '*',
                allow: ['/', '/solicitar-demo', '/privacidad', '/terminos'],
                disallow: ['/dashboard/', '/api/', '/admin/', '/empresas/', '/login', '/auth/'],
            },
        ],
        sitemap: 'https://compliance-pro.vercel.app/sitemap.xml',
    };
}
