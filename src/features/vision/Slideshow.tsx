import { useCallback, useEffect, useState } from 'react'
import { FocusDialog } from '../../components/FocusDialog'
import { IconButton } from '../../components/ui'
import type { VisionItem } from '../../lib/types'
import { assetUrl } from '../../lib/util'

/** Full-screen, calm slideshow of a board. Keyboard: ←/→ to move, space to pause, Esc to close. */
export function Slideshow({ items, title, start = 0, startPaused = false, onClose }: { items: VisionItem[]; title: string; start?: number; startPaused?: boolean; onClose: () => void }) {
  const [i, setI] = useState(start)
  const [paused, setPaused] = useState(() => startPaused || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const go = useCallback((d: number) => setI((x) => (x + d + items.length) % items.length), [items.length])

  useEffect(() => {
    if (paused || items.length < 2) return
    const t = setTimeout(() => go(1), 7000)
    return () => clearTimeout(t)
  }, [i, paused, go, items.length])
  const it = items[i % items.length]
  if (!it) return null
  return (
    <FocusDialog label={`${title} slideshow`} onClose={onClose}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(1)
        else if (e.key === 'ArrowLeft') go(-1)
        else if (e.key === ' ' && !(e.target instanceof HTMLButtonElement)) { e.preventDefault(); setPaused((p) => !p) }
      }}>
      <div className="flex items-center justify-between px-4 py-3 text-sm text-white/70">
        <span>{title} · {i + 1}/{items.length}</span>
        <IconButton icon="x" label="Close slideshow" onClick={onClose} className="text-white/80 hover:bg-white/10" />
      </div>
      <div key={it.id} className="animate-rise flex min-h-0 flex-1 flex-col items-center justify-center gap-6 overflow-auto px-6 pb-6" aria-live={paused ? 'polite' : 'off'}>
        {it.image && <img src={assetUrl(it.image)} alt={it.text || 'Vision board image'} className="max-h-[65vh] max-w-full rounded-2xl object-contain shadow-2xl" />}
        {it.text && (
          <p className={it.kind === 'quote' ? 'max-w-2xl text-center font-serif text-2xl italic leading-snug md:text-4xl' : 'max-w-2xl text-center font-serif text-xl leading-relaxed md:text-2xl'}>
            {it.kind === 'milestone' && <span className="mb-2 block text-xs uppercase tracking-widest text-white/60">Milestone</span>}
            {it.kind === 'quote' ? `“${it.text}”` : it.text}
          </p>
        )}
      </div>
      <div className="flex items-center justify-center gap-2 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
        <IconButton icon="back" label="Previous" onClick={() => go(-1)} className="text-white/80 hover:bg-white/10" />
        <IconButton icon={paused ? 'play' : 'pause'} label={paused ? 'Resume' : 'Pause'} onClick={() => setPaused(!paused)} className="text-white/80 hover:bg-white/10" />
        <IconButton icon="arrow" label="Next" onClick={() => go(1)} className="text-white/80 hover:bg-white/10" />
      </div>
    </FocusDialog>
  )
}
