import type { Metadata } from 'next'
import { getTranslations } from 'next-intl/server'
import { SITE_CONFIG } from '@/config/site'
import { ClaudePluginPage, CLAUDE_PLUGIN_PATH } from '@/features/claude-plugin'
import { getCanonicalUrl, getDefaultLocaleUrl, getLanguageAlternates } from '@/shared/seo/url'
import type { AppLocale } from '@/config/locales'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = (await params) as { locale: AppLocale }
  const t = await getTranslations({ locale, namespace: 'claudePlugin' })
  const title = t('meta.title')
  const description = t('meta.description')
  const keywords = t.raw('meta.keywords') as string[]

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: getCanonicalUrl(locale, CLAUDE_PLUGIN_PATH),
      languages: {
        ...getLanguageAlternates(CLAUDE_PLUGIN_PATH),
        'x-default': getDefaultLocaleUrl(CLAUDE_PLUGIN_PATH),
      },
    },
    openGraph: {
      type: 'website',
      siteName: SITE_CONFIG.name,
      title,
      description,
      url: getCanonicalUrl(locale, CLAUDE_PLUGIN_PATH),
      locale,
    },
    twitter: {
      card: 'summary',
      title,
      description,
      creator: SITE_CONFIG.twitterHandle,
    },
  }
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: AppLocale }
  return <ClaudePluginPage locale={locale} />
}
