import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import CopyCommand from '@/features/claude-plugin/components/copy-command'

describe('CopyCommand', () => {
  beforeEach(() => {
    Object.assign(navigator, { clipboard: { writeText: jest.fn().mockResolvedValue(undefined) } })
  })

  test('명령어를 보여주고, 복사 버튼을 누르면 클립보드에 쓰고 완료 문구를 보여준다', async () => {
    render(<CopyCommand command="/plugin install oddkit@oddkit" copyLabel="Copy" copiedLabel="Copied" />)

    expect(screen.getByText('/plugin install oddkit@oddkit')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Copy: /plugin install oddkit@oddkit' }))

    await waitFor(() => expect(screen.getByRole('button', { name: /Copied/ })).toBeInTheDocument())
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('/plugin install oddkit@oddkit')
  })

  test('클립보드 쓰기가 실패해도 오류 없이 원래 문구를 유지한다', async () => {
    Object.assign(navigator, {
      clipboard: { writeText: jest.fn().mockRejectedValue(new Error('denied')) },
    })
    render(<CopyCommand command="x" copyLabel="Copy" copiedLabel="Copied" />)

    fireEvent.click(screen.getByRole('button', { name: 'Copy: x' }))

    await waitFor(() => expect(navigator.clipboard.writeText).toHaveBeenCalled())
    expect(screen.getByRole('button', { name: 'Copy: x' })).toBeInTheDocument()
  })
})
