import { SITE_CONFIG } from '@/config/site'
import type {
  BatchItem,
  DummyImageConfig,
  ImageFormat,
} from '@/features/tools/dummy-image/model/types'
import { drawToCanvas } from '@/features/tools/dummy-image/lib/canvas-generator'
import { createZip, type ZipEntry } from '@/features/tools/dummy-image/lib/zip'
import { generateSVG } from '@/features/tools/dummy-image/lib/svg-generator'
import { generateGIF } from '@/features/tools/dummy-image/lib/gif-generator'
import { IMAGE_FORMAT_MIME_TYPES } from '@/features/tools/dummy-image/model/options'
import { trackDownload } from '@/shared/analytics'

export function getMimeType(format: ImageFormat): string {
  return IMAGE_FORMAT_MIME_TYPES[format]
}

export function getFileExtension(format: ImageFormat): string {
  return format
}

export async function renderImageBlob(
  canvas: HTMLCanvasElement,
  config: DummyImageConfig
): Promise<Blob> {
  const { format } = config

  if (format === 'svg') {
    return new Blob([generateSVG(config)], { type: getMimeType(format) })
  }

  if (format === 'gif') {
    return generateGIF(canvas)
  }

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('canvas export failed'))),
      getMimeType(format)
    )
  })
}

export async function downloadImage(
  canvas: HTMLCanvasElement,
  config: DummyImageConfig
): Promise<void> {
  const { format } = config
  const filename = `${SITE_CONFIG.name}-${config.width}x${config.height}.${getFileExtension(format)}`
  const blob = await renderImageBlob(canvas, config)
  triggerDownload(URL.createObjectURL(blob), filename)
  trackDownload('dummy-image', filename, blob.size, format)
}

export async function downloadBatch(
  items: BatchItem[],
  onProgress?: (done: number) => void
): Promise<void> {
  const canvas = document.createElement('canvas')
  const entries: ZipEntry[] = []

  // One at a time: large canvases and GIF workers are too heavy to run in parallel.
  for (const { filename, config } of items) {
    drawToCanvas(canvas, config)
    const blob = await renderImageBlob(canvas, config)
    entries.push({ name: filename, data: new Uint8Array(await blob.arrayBuffer()) })
    onProgress?.(entries.length)
  }

  const zip = createZip(entries)
  const filename = `${SITE_CONFIG.name}-${items.length}-images.zip`
  triggerDownload(URL.createObjectURL(zip), filename)
  trackDownload('dummy-image', filename, zip.size, 'zip')
}

function triggerDownload(url: string, filename: string): void {
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
