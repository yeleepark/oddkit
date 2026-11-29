export interface ZipEntry {
  name: string
  data: Uint8Array
}

const CRC_TABLE = Array.from({ length: 256 }, (_, index) => {
  let value = index
  for (let bit = 0; bit < 8; bit++) {
    value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
  }
  return value >>> 0
})

function crc32(data: Uint8Array): number {
  let crc = 0xffffffff
  for (const byte of data) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  }
  return (crc ^ 0xffffffff) >>> 0
}

/** Builds a little-endian ZIP record from [value, byteLength] pairs. */
function record(fields: [number, 2 | 4][]): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(fields.reduce((sum, [, size]) => sum + size, 0))
  const view = new DataView(bytes.buffer)
  let offset = 0
  for (const [value, size] of fields) {
    if (size === 2) view.setUint16(offset, value, true)
    else view.setUint32(offset, value, true)
    offset += size
  }
  return bytes
}

const VERSION = 20
const UTF8_NAMES = 0x0800
// 1980-01-01, the earliest date the format can express.
const DOS_DATE = 0x0021

/**
 * Packs files into an uncompressed ZIP archive. Image formats are already compressed,
 * so storing them as-is costs little and avoids a compression dependency.
 */
export function createZip(entries: ZipEntry[]): Blob {
  const encoder = new TextEncoder()
  const files: Uint8Array<ArrayBuffer>[] = []
  const directory: Uint8Array<ArrayBuffer>[] = []
  let offset = 0

  for (const entry of entries) {
    const name = encoder.encode(entry.name)
    const data = new Uint8Array(entry.data)
    // Shared by the local header and the central directory record.
    const common: [number, 2 | 4][] = [
      [VERSION, 2],
      [UTF8_NAMES, 2],
      [0, 2], // stored
      [0, 2], // time
      [DOS_DATE, 2],
      [crc32(data), 4],
      [data.length, 4], // compressed size
      [data.length, 4],
      [name.length, 2],
      [0, 2], // extra field length
    ]
    const header = record([[0x04034b50, 4], ...common])
    files.push(header, name, data)
    directory.push(
      record([
        [0x02014b50, 4],
        [VERSION, 2], // made by
        ...common,
        [0, 2], // comment length
        [0, 2], // disk number
        [0, 2], // internal attributes
        [0, 4], // external attributes
        [offset, 4],
      ]),
      name
    )
    offset += header.length + name.length + data.length
  }

  const directorySize = directory.reduce((sum, part) => sum + part.length, 0)
  const end = record([
    [0x06054b50, 4],
    [0, 2],
    [0, 2],
    [entries.length, 2],
    [entries.length, 2],
    [directorySize, 4],
    [offset, 4],
    [0, 2],
  ])

  return new Blob([...files, ...directory, end], { type: 'application/zip' })
}
