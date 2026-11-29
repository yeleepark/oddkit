'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import Button from '@/shared/ui/Button'
import Chip from '@/shared/ui/Chip'
import Input from '@/shared/ui/Input'
import Label from '@/shared/ui/Label'
import { buildBatchItems } from '@/features/tools/dummy-image/lib/batch'
import { downloadBatch } from '@/features/tools/dummy-image/lib/downloader'
import {
  DUMMY_IMAGE_BATCH_LIMITS,
  DUMMY_IMAGE_SIZE_LIMITS,
} from '@/features/tools/dummy-image/model/config'
import { BATCH_SIZE_PRESETS } from '@/features/tools/dummy-image/model/options'
import type { DummyImageConfig, ImageSize } from '@/features/tools/dummy-image/model/types'
import { trackToolAction, trackError } from '@/shared/analytics'

const sizeKey = ({ width, height }: ImageSize) => `${width}x${height}`

function isValidSize(size: ImageSize): boolean {
  const { min, max } = DUMMY_IMAGE_SIZE_LIMITS
  return [size.width, size.height].every(
    (side) => Number.isInteger(side) && side >= min && side <= max
  )
}

export default function BatchDownload({ config }: { config: DummyImageConfig }) {
  const t = useTranslations('dummyImage.batch')
  const [customSizes, setCustomSizes] = useState<ImageSize[]>([])
  const [selected, setSelected] = useState<ImageSize[]>([])
  const [count, setCount] = useState(String(DUMMY_IMAGE_BATCH_LIMITS.defaultCount))
  const [done, setDone] = useState<number | null>(null)
  const [failed, setFailed] = useState(false)

  const currentSize = { width: config.width, height: config.height }
  const isSelected = (size: ImageSize) => selected.some((s) => sizeKey(s) === sizeKey(size))
  const isListed = (size: ImageSize) =>
    [...BATCH_SIZE_PRESETS, ...customSizes].some((s) => sizeKey(s) === sizeKey(size))
  const without = (sizes: ImageSize[], size: ImageSize) =>
    sizes.filter((s) => sizeKey(s) !== sizeKey(size))

  const perSize = Number(count)
  const total = Math.max(selected.length, 1) * perSize
  const problem =
    !Number.isInteger(perSize) || perSize < 1
      ? t('invalidCount')
      : total > DUMMY_IMAGE_BATCH_LIMITS.maxImages
        ? t('limit', { max: DUMMY_IMAGE_BATCH_LIMITS.maxImages })
        : (selected.length ? selected : [currentSize]).every(isValidSize)
          ? null
          : t('invalidSize', DUMMY_IMAGE_SIZE_LIMITS)
  const busy = done !== null

  const addCurrentSize = () => {
    if (!isListed(currentSize)) setCustomSizes([...customSizes, currentSize])
    if (!isSelected(currentSize)) setSelected([...selected, currentSize])
  }

  const handleDownload = async () => {
    const items = buildBatchItems(config, selected, perSize)
    setDone(0)
    setFailed(false)
    try {
      trackToolAction('dummy-image', 'generate', { count: items.length, format: config.format })
      await downloadBatch(items, setDone)
    } catch (error) {
      setFailed(true)
      trackError(
        'dummy-image',
        'batch_download_failed',
        error instanceof Error ? error.message : String(error)
      )
    } finally {
      setDone(null)
    }
  }

  return (
    <fieldset disabled={busy} className="space-y-3 border-t border-line-strong pt-6">
      <div>
        <Label>{t('title')}</Label>
        <p className="font-mono text-xs text-faint">{t('hint')}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {BATCH_SIZE_PRESETS.map((size) => (
          <Chip
            key={sizeKey(size)}
            type="button"
            active={isSelected(size)}
            aria-pressed={isSelected(size)}
            onClick={() =>
              setSelected(isSelected(size) ? without(selected, size) : [...selected, size])
            }
          >
            {sizeKey(size)}
          </Chip>
        ))}
        {customSizes.map((size) => (
          <Chip
            key={sizeKey(size)}
            type="button"
            active
            aria-pressed
            onClick={() => {
              setCustomSizes(without(customSizes, size))
              setSelected(without(selected, size))
            }}
          >
            {sizeKey(size)}
          </Chip>
        ))}
        {!isListed(currentSize) && isValidSize(currentSize) && (
          <Chip type="button" outline active onClick={addCurrentSize}>
            {t('addSize', { size: sizeKey(currentSize) })}
          </Chip>
        )}
      </div>

      <div className="flex items-center gap-3">
        <span className="font-mono text-xs text-text-sub">{t('count')}</span>
        <Input
          type="number"
          aria-label={t('count')}
          value={count}
          min={1}
          max={DUMMY_IMAGE_BATCH_LIMITS.maxImages}
          onChange={(e) => setCount(e.target.value)}
          className="w-24"
        />
      </div>

      {(problem || failed) && (
        <p role="alert" className="font-mono text-xs text-text-sub">
          {problem ?? t('error')}
        </p>
      )}

      <Button
        type="button"
        variant="secondary"
        className="w-full disabled:cursor-not-allowed disabled:opacity-50"
        onClick={handleDownload}
        disabled={busy || problem !== null}
      >
        {busy
          ? t('progress', { done, total })
          : t('button', { total: problem ? 0 : total, format: config.format.toUpperCase() })}
      </Button>
    </fieldset>
  )
}
