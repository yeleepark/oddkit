/**
 * @jest-environment node
 */
import { GET } from '@/app/llms.txt/route'

test('llms.txt는 placeholder API 사용법을 안내', async () => {
  const body = await GET().text()
  expect(body).toContain('## Placeholder Image API')
  expect(body).toContain('/placeholder/600x400.png?bg=222222&fg=ffffff&text=Hero+banner')
})

test('llms.txt가 Claude 플러그인 설치 방법과 페이지 주소를 알려준다', async () => {
  const body = await GET().text()
  expect(body).toContain('/en/claude-plugin')
  expect(body).toContain('/plugin marketplace add yeleepark/oddkit-claude-plugin')
  expect(body).toContain('/oddkit:image')
})
