/**
 * @jest-environment node
 */
import sitemap from '@/app/sitemap'
import { LOCALES } from '@/config/locales'
import { getLocalizedUrl } from '@/shared/seo/url'

test('모든 로케일에 Claude 플러그인 페이지가 사이트맵에 들어 있다', () => {
  const urls = sitemap().map((entry) => entry.url)
  for (const locale of LOCALES) {
    expect(urls).toContain(getLocalizedUrl(locale, '/claude-plugin'))
  }
})
