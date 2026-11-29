import { buildBatchItems } from '@/features/tools/dummy-image/lib/batch'
import { DEFAULT_DUMMY_IMAGE_CONFIG } from '@/features/tools/dummy-image/model/config'

const base = { ...DEFAULT_DUMMY_IMAGE_CONFIG, width: 800, height: 600 }

test('선택한 크기가 없으면 현재 크기를 count만큼', () => {
  const items = buildBatchItems(base, [], 3)
  expect(items.map((item) => item.filename)).toEqual([
    'oddkit-800x600-1.png',
    'oddkit-800x600-2.png',
    'oddkit-800x600-3.png',
  ])
})

test('여러 장이면 문구에 번호를 붙여 구분', () => {
  expect(buildBatchItems(base, [], 2).map((item) => item.config.text)).toEqual([
    '800x600 #1',
    '800x600 #2',
  ])
  expect(buildBatchItems({ ...base, text: '상품' }, [], 2)[1].config.text).toBe('상품 #2')
})

test('한 장씩이면 번호 없이 현재 문구 유지', () => {
  const [item] = buildBatchItems(base, [], 1)
  expect(item.filename).toBe('oddkit-800x600.png')
  expect(item.config.text).toBe('')
})

test('선택한 크기마다 count만큼, 나머지 설정은 유지', () => {
  const items = buildBatchItems(
    { ...base, format: 'jpg', primaryColor: '#ff0000' },
    [
      { width: 400, height: 400 },
      { width: 1280, height: 720 },
    ],
    2
  )
  expect(items.map((item) => item.filename)).toEqual([
    'oddkit-400x400-1.jpg',
    'oddkit-400x400-2.jpg',
    'oddkit-1280x720-1.jpg',
    'oddkit-1280x720-2.jpg',
  ])
  expect(items[2].config).toMatchObject({ width: 1280, height: 720, primaryColor: '#ff0000' })
})
