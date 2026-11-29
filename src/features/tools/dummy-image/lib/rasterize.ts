import sharp, { type OverlayOptions } from 'sharp'
import type { PlaceholderFormat } from '@/features/tools/dummy-image/lib/parse-placeholder-request'

export type RasterFormat = Exclude<PlaceholderFormat, 'svg'>

export async function rasterizeSVG(
  svg: string,
  format: RasterFormat,
  layers: OverlayOptions[] = []
): Promise<Buffer> {
  const image = sharp(Buffer.from(svg)).composite(layers)

  switch (format) {
    case 'png':
      return image.png().toBuffer()
    case 'jpg':
      return image.jpeg().toBuffer()
    case 'webp':
      return image.webp().toBuffer()
  }
}
