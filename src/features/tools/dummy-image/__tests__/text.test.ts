import { getFitFontSize } from '@/features/tools/dummy-image/lib/text'

test('이미지가 크면 글자도 커짐', () => {
  expect(getFitFontSize('600x400', 600, 400)).toBe(80)
  expect(getFitFontSize('1200x800', 1200, 800)).toBe(150)
})

test('긴 문구는 가로 폭에 맞춰 줄어듦', () => {
  const text = '가'.repeat(20)
  expect(getFitFontSize(text, 600, 400) * text.length).toBeLessThanOrEqual(600)
})

test('아주 작은 이미지도 1 이상', () => {
  expect(getFitFontSize('1x1', 1, 1)).toBe(1)
})
