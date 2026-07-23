import { DEFAULT_LOCALE } from '@/config/locales'
import { SITE_CONFIG } from '@/config/site'
import { TOOL_CATALOG } from '@/features/tools/catalog'
import { getDefaultLocaleUrl, getLocalizedUrl, getSiteUrl } from '@/shared/seo/url'
import enMessages from '@/messages/en.json'

type ToolMessages = {
  title: string
  seo?: { overview?: string }
}

export function GET() {
  const enabledTools = TOOL_CATALOG.filter((tool) => tool.enabled)

  const tools = enabledTools
    .map((tool) => `- ${tool.id}: ${getLocalizedUrl(DEFAULT_LOCALE, tool.href)}`)
    .join('\n')

  const toolDetails = enabledTools
    .map((tool) => {
      const namespace = tool.titleKey.split('.')[0] as keyof typeof enMessages
      const messages = enMessages[namespace] as ToolMessages
      return `### ${messages.title}\n\n${messages.seo?.overview ?? ''}`
    })
    .join('\n\n')

  const body = `# ${SITE_CONFIG.name}

${SITE_CONFIG.name} is a browser-based toolkit for small design, development, and content tasks.

## Primary URLs

- Home: ${getDefaultLocaleUrl()}
- Sitemap: ${getSiteUrl('/sitemap.xml')}

## Tools

${tools}

## Current Tool Details

${toolDetails}

## Crawling Notes

Pages are localized. The default locale is ${DEFAULT_LOCALE}. Generated images, pasted JSON, and other user inputs are not uploaded to a server.
`

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  })
}
