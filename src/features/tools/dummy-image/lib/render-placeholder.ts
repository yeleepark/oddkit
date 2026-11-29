import { createLabelLayer } from '@/features/tools/dummy-image/lib/label-layer'
import type { PlaceholderOptions } from '@/features/tools/dummy-image/lib/parse-placeholder-options'
import type { ParsedPlaceholderRequest } from '@/features/tools/dummy-image/lib/parse-placeholder-request'
import { rasterizeSVG } from '@/features/tools/dummy-image/lib/rasterize'
import { generateSVG } from '@/features/tools/dummy-image/lib/svg-generator'
import { getDisplayText, getFitFontSize } from '@/features/tools/dummy-image/lib/text'
import { DEFAULT_DUMMY_IMAGE_CONFIG } from '@/features/tools/dummy-image/model/config'

export async function renderPlaceholder(
  { width, height, format }: ParsedPlaceholderRequest,
  { bg, fg, text }: PlaceholderOptions
): Promise<string | Buffer> {
  const label = getDisplayText({ width, height, text })
  const config = {
    ...DEFAULT_DUMMY_IMAGE_CONFIG,
    width,
    height,
    primaryColor: bg,
    text: label,
    fontSize: getFitFontSize(label, width, height),
  }

  if (format === 'svg') {
    return generateSVG(config, { textColor: fg })
  }

  const layer = await createLabelLayer(label, fg, width, height)
  return rasterizeSVG(generateSVG(config, { label: false }), format, layer ? [layer] : [])
}
