import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'

const PAGES: { path: string; freq: 'hourly' | 'daily' | 'monthly' }[] = [
  { path: '', freq: 'daily' },
  { path: '/matches', freq: 'hourly' },
  { path: '/predictions', freq: 'hourly' },
  { path: '/leaderboard', freq: 'hourly' },
  { path: '/stats', freq: 'daily' },
  { path: '/venues', freq: 'daily' },
  { path: '/venues/promote', freq: 'monthly' },
  { path: '/auth', freq: 'monthly' },
  { path: '/privacy', freq: 'monthly' },
  { path: '/terms', freq: 'monthly' },
]

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map(({ path, freq }) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: freq,
    priority: path === '' ? 1 : 0.7,
  }))
}
