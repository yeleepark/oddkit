import { getTranslations } from 'next-intl/server'
import type { AppLocale } from '@/config/locales'
import { SITE_CONFIG } from '@/config/site'
import { Link } from '@/i18n/navigation'
import { getCanonicalUrl, getDefaultLocaleUrl } from '@/shared/seo/url'
import JsonLd from '@/shared/seo/json-ld'
import Container from '@/shared/ui/Container'
import MutedText from '@/shared/ui/MutedText'
import PageHeader from '@/shared/ui/PageHeader'
import PromptText from '@/shared/ui/PromptText'
import {
  CLAUDE_PLUGIN_PATH,
  INSTALL_COMMANDS,
  PLUGIN_REPO_URL,
  SUPPORTED_FORMATS,
  USAGE_EXAMPLES,
} from '@/features/claude-plugin/model/content'
import CopyCommand from '@/features/claude-plugin/components/copy-command'

interface FaqItem {
  question: string
  answer: string
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="mb-4 text-xl font-semibold text-text-main">{title}</h2>
      {children}
    </section>
  )
}

export default async function ClaudePluginPage({ locale }: { locale: AppLocale }) {
  const t = await getTranslations({ locale, namespace: 'claudePlugin' })
  const faq = t.raw('faq.items') as FaqItem[]
  const limits = t.raw('limits.items') as string[]
  const pageUrl = getCanonicalUrl(locale, CLAUDE_PLUGIN_PATH)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: t('title'),
        description: t('description'),
        url: pageUrl,
        inLanguage: locale,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'macOS, Linux, Windows (Node.js 20.9+)',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        codeRepository: PLUGIN_REPO_URL,
      },
      {
        '@type': 'FAQPage',
        mainEntity: faq.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: { '@type': 'Answer', text: item.answer },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: SITE_CONFIG.name, item: getDefaultLocaleUrl() },
          { '@type': 'ListItem', position: 2, name: t('title'), item: pageUrl },
        ],
      },
    ],
  }

  return (
    <Container className="pb-16">
      <JsonLd data={jsonLd} />
      <div className="max-w-3xl pt-12 sm:pt-16">
        <PageHeader
          eyebrow={
            <PromptText>
              {t('prompt')} <MutedText># {t('promptComment')}</MutedText>
            </PromptText>
          }
          title={t('title')}
          description={t('description')}
        />

        <Section title={t('install.title')}>
          <ol className="space-y-4">
            {INSTALL_COMMANDS.map((command, index) => (
              <li key={command}>
                <p className="mb-1.5 font-mono text-[11px] uppercase text-faint">
                  {index + 1}. {t(index === 0 ? 'install.step1' : 'install.step2')}
                </p>
                <CopyCommand command={command} copyLabel={t('copy')} copiedLabel={t('copied')} />
              </li>
            ))}
          </ol>
          <p className="mt-3 text-[13.5px] text-mist">{t('install.note')}</p>
        </Section>

        <Section title={t('usage.title')}>
          <p className="mb-4 text-[14.5px] text-mist">{t('usage.intro')}</p>
          <ul className="space-y-3">
            {USAGE_EXAMPLES.map((example) => (
              <li key={example}>
                <CopyCommand command={example} copyLabel={t('copy')} copiedLabel={t('copied')} />
              </li>
            ))}
          </ul>
        </Section>

        <Section title={t('exact.title')}>
          <p className="text-[14.5px] text-mist">{t('exact.body')}</p>
        </Section>

        <Section title={t('formats.title')}>
          <p className="mb-4 text-[14.5px] text-mist">{t('formats.description')}</p>
          <ul className="flex flex-wrap gap-2">
            {SUPPORTED_FORMATS.map((format, index) => (
              <li
                key={format}
                className={`rounded-md border px-3 py-1.5 font-mono text-xs ${
                  index === 0 ? 'border-acid text-acid' : 'border-line-strong text-text-sub'
                }`}
              >
                {format}
                {index === 0 ? <span className="ml-2 text-faint">{t('formats.default')}</span> : null}
              </li>
            ))}
          </ul>
        </Section>

        <Section title={t('limits.title')}>
          <ul className="space-y-2 text-[14.5px] text-mist">
            {limits.map((item) => (
              <li key={item} className="flex gap-3">
                <span aria-hidden="true" className="font-mono text-acid">
                  ·
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Section>

        <Section title={t('faq.title')}>
          <dl className="divide-y divide-line border-y border-line">
            {faq.map((item) => (
              <div key={item.question} className="py-4">
                <dt className="text-[15px] font-semibold text-text-main">{item.question}</dt>
                <dd className="mt-1.5 text-[14.5px] text-mist">{item.answer}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <p className="mt-12 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-faint">
          <a
            href={PLUGIN_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-main transition-colors hover:text-acid"
          >
            {t('links.github')} ↗
          </a>
          <span aria-hidden="true">·</span>
          <Link href="/tools/dummy-image" className="text-text-main transition-colors hover:text-acid">
            {t('links.webTool')}
          </Link>
        </p>
      </div>
    </Container>
  )
}
