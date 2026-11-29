/**
 * @jest-environment node
 */
import { GET } from '@/app/llms.txt/route'

test('llms.txt는 placeholder API 사용법을 안내', async () => {
  const body = await GET().text()
  expect(body).toContain('## Placeholder Image API')
  expect(body).toContain('/placeholder/600x400.png?bg=222222&fg=ffffff&text=Hero+banner')
})
