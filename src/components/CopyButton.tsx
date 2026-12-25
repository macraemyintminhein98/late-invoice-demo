import { useState } from 'react'

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Fallback for browsers/contexts without the async clipboard API.
    const el = document.createElement('textarea')
    el.value = text
    el.setAttribute('readonly', '')
    el.style.position = 'absolute'
    el.style.left = '-9999px'
    document.body.appendChild(el)
    el.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(el)
    return ok
  }
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle')

  async function onClick() {
    setStatus((await copyText(text)) ? 'copied' : 'failed')
    window.setTimeout(() => setStatus('idle'), 2000)
  }

  return (
    <>
      <button type="button" className="btn btn-secondary" onClick={onClick} aria-label={label}>
        {status === 'copied' ? 'Copied ✓' : 'Copy'}
      </button>
      <span className="visually-hidden" role="status" aria-live="polite">
        {status === 'copied' ? 'Draft copied to clipboard' : status === 'failed' ? 'Copy failed' : ''}
      </span>
    </>
  )
}
