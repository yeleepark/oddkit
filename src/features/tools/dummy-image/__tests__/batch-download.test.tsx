import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import BatchDownload from '@/features/tools/dummy-image/components/batch-download'
import { downloadBatch } from '@/features/tools/dummy-image/lib/downloader'
import { DEFAULT_DUMMY_IMAGE_CONFIG } from '@/features/tools/dummy-image/model/config'

jest.mock('../lib/downloader', () => ({ downloadBatch: jest.fn() }))
jest.mock('../../../../shared/analytics', () => ({
  trackToolAction: jest.fn(),
  trackError: jest.fn(),
}))

// next-intl ships ESM only, which Jest cannot load here. Resolve the real English messages instead.
jest.mock('next-intl', () => ({
  useTranslations:
    () =>
    (key: string, values: Record<string, unknown> = {}) => {
      const { batch } = jest.requireActual('../../../../messages/en.json').dummyImage
      return (batch[key] as string).replace(/\{(\w+)\}/g, (_, name) => String(values[name]))
    },
}))

const mockDownload = jest.mocked(downloadBatch)

function setup(width = 400, height = 300) {
  render(<BatchDownload config={{ ...DEFAULT_DUMMY_IMAGE_CONFIG, width, height }} />)
}

const downloadButton = () => screen.getByRole('button', { name: /ZIP/ })
const setCount = (value: string) =>
  fireEvent.change(screen.getByLabelText('Images per size'), { target: { value } })
const filenames = () => mockDownload.mock.calls[0][0].map((item) => item.filename)

beforeEach(() => mockDownload.mockReset().mockResolvedValue(undefined))

test('기본값은 현재 크기 5장', async () => {
  setup()
  fireEvent.click(downloadButton())
  await waitFor(() => expect(mockDownload).toHaveBeenCalled())
  expect(filenames()).toHaveLength(5)
  expect(filenames()[0]).toBe('oddkit-400x300-1.png')
})

test('크기를 고르면 장수와 곱한 개수를 버튼에 표시', () => {
  setup()
  fireEvent.click(screen.getByRole('button', { name: '400x400' }))
  fireEvent.click(screen.getByRole('button', { name: '1280x720' }))
  setCount('3')
  expect(downloadButton().textContent).toContain('6')
  expect(screen.getByRole('button', { name: '400x400' }).getAttribute('aria-pressed')).toBe('true')
})

test('현재 크기를 목록에 추가하고 다시 눌러 해제', () => {
  setup(640, 480)
  fireEvent.click(screen.getByRole('button', { name: '+ Add 640x480' }))
  const chip = screen.getByRole('button', { name: '640x480' })
  expect(chip.getAttribute('aria-pressed')).toBe('true')
  fireEvent.click(chip)
  expect(screen.queryByRole('button', { name: '640x480' })).toBeNull()
})

test('100장을 넘으면 비활성화하고 이유를 표시', () => {
  setup()
  setCount('101')
  expect((downloadButton() as HTMLButtonElement).disabled).toBe(true)
  expect(screen.getByRole('alert').textContent).toContain('100')
})

test.each(['', '0', '1.5'])('잘못된 장수는 비활성화: "%s"', (value) => {
  setup()
  setCount(value)
  expect((downloadButton() as HTMLButtonElement).disabled).toBe(true)
})

test('크기가 범위를 벗어나면 비활성화', () => {
  setup(5000, 300)
  expect((downloadButton() as HTMLButtonElement).disabled).toBe(true)
})

test('실패하면 안내 문구 표시', async () => {
  mockDownload.mockRejectedValue(new Error('boom'))
  setup()
  fireEvent.click(downloadButton())
  await waitFor(() => expect(screen.getByRole('alert')).toBeTruthy())
})
