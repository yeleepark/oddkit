import type { MetadataRoute } from 'next'
import { LOCALES } from '@/config/locales'
import { CLAUDE_PLUGIN_PATH } from '@/features/claude-plugin/model/content'
import { TOOL_CATALOG } from '@/features/tools/catalog'
import { getLocalizedUrl } from '@/shared/seo/url'

const STATIC_PATHS = ['/privacy', '/terms'] as const
const CLAUDE_PLUGIN_PRIORITY = 0.6

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date()
  const enabledTools = TOOL_CATALOG.filter((tool) => tool.enabled)

  return LOCALES.flatMap((locale) => [
    {
      url: getLocalizedUrl(locale),
      lastModified,
      changeFrequency: 'weekly' as const,
      priority: 1,
    },
    ...enabledTools.map((tool) => ({
      url: getLocalizedUrl(locale, tool.href),
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    {
      url: getLocalizedUrl(locale, CLAUDE_PLUGIN_PATH),
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: CLAUDE_PLUGIN_PRIORITY,
    },
    ...STATIC_PATHS.map((path) => ({
      url: getLocalizedUrl(locale, path),
      lastModified,
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    })),
  ])
}
