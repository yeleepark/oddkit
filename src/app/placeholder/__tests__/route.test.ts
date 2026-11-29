/**
 * @jest-environment node
 */
import sharp from 'sharp'
import { GET } from '@/app/placeholder/[dimensions]/route'

function makeContext(dimensions: string) {
  return { params: Promise.resolve({ dimensions }) }
}

test('잘못된 segment는 400을 반환', async () => {
  const response = await GET(
    new Request('https://oddkit.tools/placeholder/abcxdef.png'),
    makeContext('abcxdef.png')
  )
  expect(response.status).toBe(400)
  const body = await response.json()
  expect(body).toEqual({ error: 'malformed' })
})

test('허용되지 않은 포맷은 400을 반환', async () => {
  const response = await GET(
    new Request('https://oddkit.tools/placeholder/600x400.bmp'),
    makeContext('600x400.bmp')
  )
  expect(response.status).toBe(400)
  const body = await response.json()
  expect(body).toEqual({ error: 'unsupported-format', format: 'bmp' })
})

test('범위를 벗어난 크기는 400을 반환', async () => {
  const response = await GET(
    new Request('https://oddkit.tools/placeholder/99999x400.png'),
    makeContext('99999x400.png')
  )
  expect(response.status).toBe(400)
  const body = await response.json()
  expect(body).toEqual({ error: 'out-of-range', width: 99999, height: 400 })
})

test('유효한 PNG 요청은 200과 올바른 content-type을 반환', async () => {
  const response = await GET(
    new Request('https://oddkit.tools/placeholder/600x400.png'),
    makeContext('600x400.png')
  )
  expect(response.status).toBe(200)
  expect(response.headers.get('Content-Type')).toBe('image/png')

  const buffer = Buffer.from(await response.arrayBuffer())
  const meta = await sharp(buffer).metadata()
  expect(meta.format).toBe('png')
  expect(meta.width).toBe(600)
  expect(meta.height).toBe(400)
})

test('유효한 JPG 요청은 image/jpeg content-type을 반환', async () => {
  const response = await GET(
    new Request('https://oddkit.tools/placeholder/300x200.jpg'),
    makeContext('300x200.jpg')
  )
  expect(response.status).toBe(200)
  expect(response.headers.get('Content-Type')).toBe('image/jpeg')
})

test('유효한 WebP 요청은 image/webp content-type을 반환', async () => {
  const response = await GET(
    new Request('https://oddkit.tools/placeholder/300x200.webp'),
    makeContext('300x200.webp')
  )
  expect(response.status).toBe(200)
  expect(response.headers.get('Content-Type')).toBe('image/webp')
})

test('유효한 요청은 긴 immutable 캐시 헤더를 반환', async () => {
  const response = await GET(
    new Request('https://oddkit.tools/placeholder/600x400.png'),
    makeContext('600x400.png')
  )
  expect(response.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable')
})

async function render(segment: string, query = '') {
  return GET(
    new Request(`https://oddkit.tools/placeholder/${segment}${query}`),
    makeContext(segment)
  )
}

async function pixels(response: Response) {
  const { data, info } = await sharp(Buffer.from(await response.arrayBuffer()))
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const colors: string[] = []
  for (let i = 0; i < data.length; i += info.channels) {
    colors.push(data.subarray(i, i + 3).toString('hex'))
  }
  return colors
}

test('bg와 fg가 PNG 픽셀에 반영', async () => {
  const colors = await pixels(await render('600x400.png', '?bg=ff0000&fg=0000ff'))
  expect(colors[0]).toBe('ff0000')
  expect(colors).toContain('0000ff')
})

test('text에 따라 이미지가 달라짐 (한글 포함)', async () => {
  const labelled = await pixels(await render('600x400.png', '?text=%EB%A9%94%EC%9D%B8'))
  const plain = await pixels(await render('600x400.png'))
  expect(labelled).not.toEqual(plain)
})

test('markup처럼 보이는 text도 정상 렌더링', async () => {
  const response = await render('600x400.png', '?text=%3Cb%3E%26')
  expect(response.status).toBe(200)
  expect(response.headers.get('Cache-Control')).toContain('immutable')
})

test.each(['1x1.png', '4000x20.jpg', '20x4000.webp'])(
  '극단적인 크기도 폴백 없이 렌더링: %s',
  async (segment) => {
    const response = await render(segment, '?text=%EA%B8%B4%20%EB%AC%B8%EA%B5%AC%20long%20label')
    expect(response.status).toBe(200)
    expect(response.headers.get('Cache-Control')).toContain('immutable')
  }
)

test('SVG 요청은 image/svg+xml과 escape된 문구를 반환', async () => {
  const response = await render('600x400.svg', '?bg=222&text=%3Cb%3E')
  expect(response.status).toBe(200)
  expect(response.headers.get('Content-Type')).toBe('image/svg+xml; charset=utf-8')
  const svg = await response.text()
  expect(svg).toContain('fill="#222222"')
  expect(svg).toContain('&lt;b&gt;')
  expect(svg).toContain('font-size="')
})

test('잘못된 색상은 400을 반환', async () => {
  const response = await render('600x400.png', '?bg=red')
  expect(response.status).toBe(400)
  expect(await response.json()).toEqual({ error: 'invalid-color', param: 'bg' })
})
