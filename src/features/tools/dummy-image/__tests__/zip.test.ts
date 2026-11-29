/**
 * @jest-environment node
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { createZip } from '@/features/tools/dummy-image/lib/zip'

const encoder = new TextEncoder()
let dir: string

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'oddkit-zip-'))
})
afterEach(() => rmSync(dir, { recursive: true, force: true }))

async function writeZip(entries: Parameters<typeof createZip>[0]) {
  const blob = createZip(entries)
  const file = path.join(dir, 'out.zip')
  writeFileSync(file, Buffer.from(await blob.arrayBuffer()))
  return { blob, file }
}

test('system unzip이 무결성 검사를 통과하고 내용이 그대로', async () => {
  const { blob, file } = await writeZip([
    { name: 'a.txt', data: encoder.encode('hello') },
    { name: 'b.bin', data: new Uint8Array([0, 1, 2, 255]) },
  ])
  expect(blob.type).toBe('application/zip')
  expect(() => execFileSync('unzip', ['-tq', file])).not.toThrow()
  expect(execFileSync('unzip', ['-p', file, 'a.txt']).toString()).toBe('hello')
  expect([...execFileSync('unzip', ['-p', file, 'b.bin'])]).toEqual([0, 1, 2, 255])
})

test('항목 이름을 순서대로 담음', async () => {
  const { file } = await writeZip([
    { name: '1.txt', data: encoder.encode('1') },
    { name: '2.txt', data: new Uint8Array() },
  ])
  expect(execFileSync('unzip', ['-Z1', file]).toString().trim().split('\n')).toEqual([
    '1.txt',
    '2.txt',
  ])
})
