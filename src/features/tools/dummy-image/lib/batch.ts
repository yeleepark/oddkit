import { SITE_CONFIG } from '@/config/site'
import { getDisplayText } from '@/features/tools/dummy-image/lib/text'
import type {
  BatchItem,
  DummyImageConfig,
  ImageSize,
} from '@/features/tools/dummy-image/model/types'

/**
 * Expands the current settings into `count` images per size. Without sizes, the current
 * size is used. Copies are numbered, in the label too, so they can be told apart.
 */
export function buildBatchItems(
  config: DummyImageConfig,
  sizes: ImageSize[],
  count: number
): BatchItem[] {
  const targets = sizes.length ? sizes : [{ width: config.width, height: config.height }]

  return targets.flatMap(({ width, height }) =>
    Array.from({ length: count }, (_, index) => {
      const sized = { ...config, width, height }
      const suffix = count > 1 ? `-${index + 1}` : ''
      return {
        filename: `${SITE_CONFIG.name}-${width}x${height}${suffix}.${config.format}`,
        config: count > 1 ? { ...sized, text: `${getDisplayText(sized)} #${index + 1}` } : sized,
      }
    })
  )
}
