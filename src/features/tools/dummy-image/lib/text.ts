import { PLACEHOLDER_LABEL_BOX } from '@/features/tools/dummy-image/model/config'
import type { DummyImageConfig } from '@/features/tools/dummy-image/model/types'

export function getDisplayText(
  config: Pick<DummyImageConfig, 'height' | 'text' | 'width'>
): string {
  return config.text || `${config.width}x${config.height}`
}

const XML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
}

export function escapeXml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => XML_ENTITIES[char])
}

/** Estimates a font size that keeps one line of text inside the label box. */
export function getFitFontSize(text: string, width: number, height: number): number {
  // CJK glyphs are about 1em wide, Latin letters and digits about 0.6em.
  const ems = [...text].reduce((sum, char) => sum + (char.codePointAt(0)! >= 0x1100 ? 1 : 0.6), 0)
  const fitted = Math.min(
    (width * PLACEHOLDER_LABEL_BOX.width) / ems,
    height * PLACEHOLDER_LABEL_BOX.height
  )
  return Math.max(1, Math.floor(fitted))
}
