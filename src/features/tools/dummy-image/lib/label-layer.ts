import path from 'node:path'
import sharp, { type OverlayOptions } from 'sharp'
import { escapeXml } from '@/features/tools/dummy-image/lib/text'
import { PLACEHOLDER_LABEL_BOX } from '@/features/tools/dummy-image/model/config'

// Serverless hosts ship without system fonts, so SVG <text> rasterizes to nothing there.
// The bundled font (SIL OFL, see assets/OFL.txt) covers Latin and Hangul.
// next.config.ts must include this file in the route's output trace.
const ASSETS_DIR = path.join(process.cwd(), 'src/features/tools/dummy-image/assets')
const FONT_FILE = path.join(ASSETS_DIR, 'Pretendard-Bold.otf')
const FONT_NAME = 'Pretendard Bold'

// Without a config file fontconfig logs an error and may spend many seconds scanning system
// fonts on first use. It reads this variable lazily, at the first text render.
process.env.FONTCONFIG_FILE ??= path.join(ASSETS_DIR, 'fonts.conf')

/** Renders centered text as a bitmap layer. Returns null when the image is too small for it. */
export async function createLabelLayer(
  text: string,
  color: string,
  width: number,
  height: number
): Promise<OverlayOptions | null> {
  const boxWidth = Math.floor(width * PLACEHOLDER_LABEL_BOX.width)
  const boxHeight = Math.floor(height * PLACEHOLDER_LABEL_BOX.height)
  if (boxWidth < 8 || boxHeight < 8) return null

  const { data, info } = await sharp({
    text: {
      text: `<span foreground="${color}">${escapeXml(text)}</span>`,
      font: FONT_NAME,
      fontfile: FONT_FILE,
      rgba: true,
      width: boxWidth,
      height: boxHeight,
      align: 'centre',
    },
  })
    .png()
    .toBuffer({ resolveWithObject: true })

  // Text that cannot shrink enough may overflow the box; sharp rejects oversized layers.
  if (info.width > width || info.height > height) return null

  return {
    input: data,
    left: Math.floor((width - info.width) / 2),
    top: Math.floor((height - info.height) / 2),
  }
}
