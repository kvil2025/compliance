import { MetadataRoute } from 'next';

/**
 * ME-12: Dynamic sitemap for SEO
 * Only public-facing pages are included.
 * URL base comes from NEXT_PUBLIC_APP_URL to avoid hardcoding the Vercel domain.
 */
export default function sitemap(): MetadataRoute.Sitemap {
    const baseUrl = (process.env.NEXT_PUBLIC_APP_URL ?? 'https://compliance-pro-indol.vercel.app')
        .replace(/\/$/, ''); // Remove trailing slash if any

    return [
        {
            url: baseUrl,
            lastModified: new Date(),
            changeFrequency: 'weekly',
            priority: 1,
        },
        {
            url: `${baseUrl}/solicitar-demo`,
            lastModified: new Date(),
            changeFrequency: 'monthly',
            priority: 0.9,
        },
        {
            url: `${baseUrl}/privacidad`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.3,
        },
        {
            url: `${baseUrl}/terminos`,
            lastModified: new Date(),
            changeFrequency: 'yearly',
            priority: 0.3,
        },
    ];
}
