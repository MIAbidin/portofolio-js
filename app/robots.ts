import { MetadataRoute } from 'next';

const BASE_URL = 'https://miabidin.dev';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/', '/cv/preview'],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}