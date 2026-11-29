import { LOCALES } from '@/config/locales'
import enMessages from '@/messages/en.json'

type Json = string | number | boolean | null | Json[] | { [key: string]: Json }

function shape(value: Json): Json {
  if (Array.isArray(value)) return value.map(shape)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, v]) => [key, shape(v)]))
  }
  return typeof value
}

function strings(value: Json): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(strings)
  if (value && typeof value === 'object') return Object.values(value).flatMap(strings)
  return []
}

async function load(locale: string) {
  return (await import(`@/messages/${locale}.json`)).default as Record<string, Json>
}

describe('claudePlugin messages', () => {
  const english = (enMessages as Record<string, Json>).claudePlugin

  test('영어 원본에 네임스페이스가 있다', () => {
    expect(english).toBeDefined()
  })

  test.each(LOCALES)('%s: 영어와 같은 구조이고 빈 문자열이 없다', async (locale) => {
    const messages = await load(locale)
    expect(shape(messages.claudePlugin)).toEqual(shape(english))
    for (const text of strings(messages.claudePlugin)) expect(text.trim()).not.toBe('')
  })

  test.each(LOCALES)('%s: 푸터 링크 문구와 메타 설명이 있다', async (locale) => {
    const messages = await load(locale)
    const common = messages.common as { claudePlugin: string }
    const plugin = messages.claudePlugin as { meta: { title: string; description: string } }
    expect(common.claudePlugin.length).toBeGreaterThan(0)
    expect(plugin.meta.description.length).toBeGreaterThanOrEqual(20)
    expect(plugin.meta.description.length).toBeLessThanOrEqual(200)
  })

  test.each(LOCALES)('%s: 명령어와 포맷 이름은 번역하지 않고 문구 안에 /oddkit:image가 남는다', async (locale) => {
    const messages = await load(locale)
    const text = strings(messages.claudePlugin as Json).join('\n')
    expect(text).toContain('/oddkit:image')
  })
})
