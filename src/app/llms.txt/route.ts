import { DEFAULT_LOCALE, LOCALE_OPTIONS } from '@/config/locales'
import { SITE_CONFIG } from '@/config/site'
import {
  CLAUDE_PLUGIN_PATH,
  INSTALL_COMMANDS,
  USAGE_EXAMPLES,
} from '@/features/claude-plugin/model/content'
import { TOOL_CATALOG } from '@/features/tools/catalog'
import { PLACEHOLDER_FORMATS } from '@/features/tools/dummy-image/lib/parse-placeholder-request'
import {
  DUMMY_IMAGE_SIZE_LIMITS,
  PLACEHOLDER_TEXT_MAX_LENGTH,
} from '@/features/tools/dummy-image/model/config'
import { getDefaultLocaleUrl, getLocalizedUrl, getSiteUrl } from '@/shared/seo/url'
import enMessages from '@/messages/en.json'

interface FaqItem {
  question: string
  answer: string
}

interface AnchorItem {
  id: string
  title: string
  description: string
}

interface ToolSeo {
  overview?: string
  formats?: string
  modes?: string
  useCases?: string[]
  faq?: FaqItem[]
  conversions?: AnchorItem[]
  byFormat?: AnchorItem[]
}

interface ToolMessages {
  title: string
  seo?: ToolSeo
}

const LOCALE_NAMES: Record<string, string> = {
  en: 'English',
  ko: 'Korean',
  ja: 'Japanese',
  'zh-CN': 'Simplified Chinese',
  'zh-TW': 'Traditional Chinese',
  es: 'Spanish',
  'pt-BR': 'Portuguese (Brazil)',
  de: 'German',
}

function renderTool(tool: (typeof TOOL_CATALOG)[number]): string {
  const namespace = tool.titleKey.split('.')[0] as keyof typeof enMessages
  const messages = enMessages[namespace] as ToolMessages
  const seo = messages.seo ?? {}
  const url = getLocalizedUrl(DEFAULT_LOCALE, tool.href)

  const lines = [`### ${messages.title}`, url, '', seo.overview ?? '']

  const capability = seo.formats ?? seo.modes
  if (capability) {
    lines.push('', capability)
  }

  if (seo.useCases?.length) {
    lines.push('', 'Use cases:', ...seo.useCases.map((item) => `- ${item}`))
  }

  const anchors = seo.conversions ?? seo.byFormat
  if (anchors?.length) {
    const label = seo.conversions ? 'Common conversions' : 'By format'
    lines.push(
      '',
      `${label}:`,
      ...anchors.map((item) => `- ${item.title}: ${item.description} (${url}#${item.id})`)
    )
  }

  if (seo.faq?.length) {
    lines.push('', 'FAQ:', ...seo.faq.map((item) => `Q: ${item.question}\nA: ${item.answer}`))
  }

  return lines.join('\n')
}

export function GET() {
  const enabledTools = TOOL_CATALOG.filter((tool) => tool.enabled)
  const toolDetails = enabledTools.map(renderTool).join('\n\n')
  const languages = LOCALE_OPTIONS.map(
    (locale) => `- ${LOCALE_NAMES[locale.code] ?? locale.code} (${locale.code})`
  ).join('\n')

  const body = `# ${SITE_CONFIG.name}

> ${SITE_CONFIG.name} is a free, browser-based toolkit for image, color, text, and developer utility tasks. All processing runs locally in the browser using client-side JavaScript and the Canvas API — files and text are never uploaded to a server. No account or installation required.

## Tools

${toolDetails}

## Placeholder Image API

Use an image URL directly in code, an <img> tag, or a mockup:

- ${getSiteUrl('/placeholder/600x400.png')}
- ${getSiteUrl('/placeholder/600x400.png?bg=222222&fg=ffffff&text=Hero+banner')}

Path: /placeholder/{width}x{height}.{format}
- width and height: ${DUMMY_IMAGE_SIZE_LIMITS.min}-${DUMMY_IMAGE_SIZE_LIMITS.max} pixels
- format: ${PLACEHOLDER_FORMATS.join(', ')}

Optional query parameters:
- bg: background color as 3 or 6 digit hex without "#" (default cccccc)
- fg: text color as hex (default contrasts with bg)
- text: label, URL encoded, up to ${PLACEHOLDER_TEXT_MAX_LENGTH} characters (default "{width}x{height}"). PNG, JPG and WebP labels support Latin and Korean characters.

Unlike the browser tools, this API renders on the server, so the values in the URL are sent to it. Do not put sensitive information in text.

## Claude Code plugin

${getLocalizedUrl(DEFAULT_LOCALE, CLAUDE_PLUGIN_PATH)}

The oddkit plugin for Claude Code creates test image files (jpg by default, png, webp, gif, avif, tiff, bmp, ico, svg) whose size in bytes exactly matches the requested file size. It runs locally on the user's machine. Install inside Claude Code:

${INSTALL_COMMANDS.map((command) => `- ${command}`).join('\n')}

Example requests:

${USAGE_EXAMPLES.map((example) => `- ${example}`).join('\n')}

## Languages

${SITE_CONFIG.name} is available in ${LOCALE_OPTIONS.length} languages. Replace the locale segment in any tool URL above to view it in another language, for example ${getLocalizedUrl('ko', '/tools/json-formatter')}.

${languages}

## Optional

- Home: ${getDefaultLocaleUrl()}
- Sitemap: ${getSiteUrl('/sitemap.xml')}
- Privacy Policy: ${getLocalizedUrl(DEFAULT_LOCALE, '/privacy')}
- Terms of Service: ${getLocalizedUrl(DEFAULT_LOCALE, '/terms')}

## Crawling Notes

Pages are localized under a locale path segment (e.g. /en/, /ko/). The default locale is ${DEFAULT_LOCALE}. Generated images, pasted JSON, and other user inputs are never uploaded to a server — every tool runs entirely client-side.
`

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  })
}
