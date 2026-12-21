import { MetadataRoute } from 'next'
import { isMockMode } from '@/lib/mock-config'

export default function robots(): MetadataRoute.Robots {
    if (isMockMode) {
        return {
            rules: {
                userAgent: '*',
                disallow: '/',
            },
        }
    }

    return {
        rules: {
            userAgent: '*',
            allow: '/',
            disallow: ['/signin', '/application/'],
        },
        sitemap: ((process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000') + '/sitemap.xml'),
    }
}