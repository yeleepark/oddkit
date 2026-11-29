import { getContrastColor } from '@/features/tools/dummy-image/lib/color'
import {
  DEFAULT_DUMMY_IMAGE_CONFIG,
  PLACEHOLDER_TEXT_MAX_LENGTH,
} from '@/features/tools/dummy-image/model/config'

export interface PlaceholderOptions {
  bg: string
  fg: string
  text: string
}

export type PlaceholderOptionsError =
  { reason: 'invalid-color'; param: 'bg' | 'fg' } | { reason: 'text-too-long'; max: number }

export type PlaceholderOptionsResult =
  { ok: true; value: PlaceholderOptions } | { ok: false; error: PlaceholderOptionsError }

// `#` is optional because an unencoded one would start the URL fragment.
const HEX_COLOR_PATTERN = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i

// Control characters and unpaired surrogates are not allowed in XML.
const UNPRINTABLE_PATTERN = /[\p{Cc}\p{Cs}\uFFFE\uFFFF]/gu

function normalizeColor(value: string): string | null {
  const match = HEX_COLOR_PATTERN.exec(value)
  if (!match) return null

  const hex = match[1].toLowerCase()
  return `#${hex.length === 3 ? hex.replace(/./g, '$&$&') : hex}`
}

export function parsePlaceholderOptions(params: URLSearchParams): PlaceholderOptionsResult {
  const bg = normalizeColor(params.get('bg') ?? DEFAULT_DUMMY_IMAGE_CONFIG.primaryColor)
  if (!bg) {
    return { ok: false, error: { reason: 'invalid-color', param: 'bg' } }
  }

  const fg = normalizeColor(params.get('fg') ?? getContrastColor(bg))
  if (!fg) {
    return { ok: false, error: { reason: 'invalid-color', param: 'fg' } }
  }

  const text = (params.get('text') ?? '').replace(UNPRINTABLE_PATTERN, ' ').trim()
  if ([...text].length > PLACEHOLDER_TEXT_MAX_LENGTH) {
    return { ok: false, error: { reason: 'text-too-long', max: PLACEHOLDER_TEXT_MAX_LENGTH } }
  }

  return { ok: true, value: { bg, fg, text } }
}
