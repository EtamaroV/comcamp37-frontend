import { MetadataRoute } from 'next'
import { isMockMode } from '@/lib/mock-config'

export default function sitemap(): MetadataRoute.Sitemap {
    if (isMockMode) {
        return []
    }

    const baseUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

    // 1. หน้าที่เรากำหนดเอง (Manual)
    const staticPages = [
        {
            url: baseUrl,
            lastModified: new Date(),
            changeFrequency: 'daily' as const,
            priority: 1,
        },
        {
            url: `${baseUrl}/privacy`,
            lastModified: new Date(),
            changeFrequency: 'monthly' as const,
            priority: 0.8,
        },
        {
            url: `${baseUrl}/faq`,
            lastModified: new Date(),
            changeFrequency: 'weekly' as const,
            priority: 0.8,
        },
    ]

    return [...staticPages]
}