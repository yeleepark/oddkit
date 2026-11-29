import { parsePlaceholderOptions } from '@/features/tools/dummy-image/lib/parse-placeholder-options'

function parse(query: string) {
  return parsePlaceholderOptions(new URLSearchParams(query))
}

test('파라미터가 없으면 기본 배경색, 자동 글자색, 빈 문구', () => {
  expect(parse('')).toEqual({ ok: true, value: { bg: '#cccccc', fg: '#333333', text: '' } })
})

test('6자리·3자리 hex를 #rrggbb로 정규화', () => {
  expect(parse('bg=1A2B3C&fg=f0a')).toEqual({
    ok: true,
    value: { bg: '#1a2b3c', fg: '#ff00aa', text: '' },
  })
})

test('인코딩된 # 접두사 허용', () => {
  expect(parse('bg=%23222222')).toMatchObject({ ok: true, value: { bg: '#222222' } })
})

test('fg가 없으면 bg에 대비되는 글자색', () => {
  expect(parse('bg=222')).toMatchObject({ ok: true, value: { fg: '#ffffff' } })
})

test.each(['bg=red', 'bg=12345', 'bg=', 'fg=%22%2F%3E'])('잘못된 색상 거부: %s', (query) => {
  const param = query.slice(0, 2)
  expect(parse(query)).toEqual({ ok: false, error: { reason: 'invalid-color', param } })
})

test('문구의 제어문자는 공백으로 바꾸고 양끝 공백 제거', () => {
  expect(parse('text=%20a%0Ab%00c%20')).toMatchObject({ ok: true, value: { text: 'a b c' } })
})

test('80자는 허용', () => {
  expect(parse(`text=${'가'.repeat(80)}`)).toMatchObject({ ok: true })
})

test('80자를 넘는 문구 거부', () => {
  expect(parse(`text=${'a'.repeat(81)}`)).toEqual({
    ok: false,
    error: { reason: 'text-too-long', max: 80 },
  })
})
