import {
  CLAUDE_PLUGIN_PATH,
  INSTALL_COMMANDS,
  PLUGIN_REPO_URL,
  SUPPORTED_FORMATS,
  USAGE_EXAMPLES,
} from '@/features/claude-plugin/model/content'

describe('claude-plugin content', () => {
  test('설치 명령은 마켓플레이스 추가 → 설치 순서다', () => {
    expect(INSTALL_COMMANDS).toEqual([
      '/plugin marketplace add yeleepark/oddkit-claude-plugin',
      '/plugin install oddkit@oddkit',
    ])
  })

  test('사용 예시는 모두 /oddkit:image로 시작한다', () => {
    expect(USAGE_EXAMPLES.length).toBeGreaterThanOrEqual(3)
    for (const example of USAGE_EXAMPLES) expect(example.startsWith('/oddkit:image ')).toBe(true)
  })

  test('기본 포맷 jpg가 맨 앞이고 heic는 포함하지 않는다', () => {
    expect(SUPPORTED_FORMATS[0]).toBe('jpg')
    expect(SUPPORTED_FORMATS).toEqual(
      expect.arrayContaining(['png', 'webp', 'gif', 'avif', 'tiff', 'bmp', 'ico', 'svg'])
    )
    expect(SUPPORTED_FORMATS).not.toContain('heic')
  })

  test('경로와 저장소 주소', () => {
    expect(CLAUDE_PLUGIN_PATH).toBe('/claude-plugin')
    expect(PLUGIN_REPO_URL).toBe('https://github.com/yeleepark/oddkit-claude-plugin')
  })
})
