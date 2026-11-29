import { parsePlaceholderRequest } from '@/features/tools/dummy-image/lib/parse-placeholder-request'
import { parsePlaceholderOptions } from '@/features/tools/dummy-image/lib/parse-placeholder-options'
import { rasterizeSVG } from '@/features/tools/dummy-image/lib/rasterize'
import { renderPlaceholder } from '@/features/tools/dummy-image/lib/render-placeholder'
import type { PlaceholderFormat } from '@/features/tools/dummy-image/lib/parse-placeholder-request'

// resvg-js was the reviewed choice but only rasterizes to PNG; sharp covers
// PNG/JPEG/WebP from SVG input in one native dependency, so it replaced resvg.
export const runtime = 'nodejs'

const CONTENT_TYPES: Record<PlaceholderFormat, string> = {
  png: 'image/png',
  jpg: 'image/jpeg',
  webp: 'image/webp',
  svg: 'image/svg+xml; charset=utf-8',
}

const CACHE_CONTROL = 'public, max-age=31536000, immutable'

function buildFallbackSVG(width: number, height: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#cccccc"/></svg>`
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ dimensions: string }> }
) {
  const { dimensions } = await params
  const result = parsePlaceholderRequest(dimensions)

  if (!result.ok) {
    const { reason, ...details } = result.error
    return Response.json({ error: reason, ...details }, { status: 400 })
  }

  const options = parsePlaceholderOptions(new URL(request.url).searchParams)
  if (!options.ok) {
    const { reason, ...details } = options.error
    return Response.json({ error: reason, ...details }, { status: 400 })
  }

  const { width, height, format } = result.value

  try {
    const image = await renderPlaceholder(result.value, options.value)
    return new Response(typeof image === 'string' ? image : new Uint8Array(image), {
      status: 200,
      headers: {
        'Content-Type': CONTENT_TYPES[format],
        'Cache-Control': CACHE_CONTROL,
      },
    })
  } catch {
    try {
      const fallbackSVG = buildFallbackSVG(width, height)
      const fallback =
        format === 'svg' ? fallbackSVG : new Uint8Array(await rasterizeSVG(fallbackSVG, format))
      return new Response(fallback, {
        status: 200,
        headers: {
          'Content-Type': CONTENT_TYPES[format],
          'Cache-Control': 'no-store',
        },
      })
    } catch {
      return Response.json({ error: 'render-failed' }, { status: 500 })
    }
  }
}
