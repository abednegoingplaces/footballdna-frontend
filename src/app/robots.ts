import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

// Everyone, AI crawlers included, may read the public pages.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/profile', '/profile/build', '/admin'] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  }
}
