'use client'

import { useState } from 'react'

interface CopyCommandProps {
  command: string
  copyLabel: string
  copiedLabel: string
}

/**
 * Monospaced command line with a copy button. A failed clipboard write
 * (permissions, insecure context) leaves the button unchanged; the command
 * stays selectable text.
 */
export default function CopyCommand({ command, copyLabel, copiedLabel }: CopyCommandProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(command)
    } catch {
      return
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-line-strong bg-panel p-3 shadow-[var(--theme-shadow)]">
      <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap font-mono text-sm text-text-main">
        <span aria-hidden="true" className="mr-2 text-acid">
          &gt;
        </span>
        {command}
      </code>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={`${copied ? copiedLabel : copyLabel}: ${command}`}
        className="shrink-0 rounded-md border border-line-strong px-2.5 py-1.5 font-mono text-xs text-text-sub transition-colors hover:border-acid hover:text-text-main"
      >
        {copied ? copiedLabel : copyLabel}
      </button>
    </div>
  )
}
