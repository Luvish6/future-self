import { useEffect, useRef, type KeyboardEventHandler, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

/** Native modal focus handling, with the immersive views kept above app navigation. */
export function FocusDialog({ label, onClose, onKeyDown, children }: { label: string; onClose: () => void; onKeyDown?: KeyboardEventHandler<HTMLDialogElement>; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const modal = dialog.current
    const trigger = document.activeElement
    const overflow = document.body.style.overflow
    modal?.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      modal?.close()
      document.body.style.overflow = overflow
      if (trigger instanceof HTMLElement) trigger.focus()
    }
  }, [])
  return createPortal(
    <dialog ref={dialog} aria-label={label} className="focus-dialog"
      onCancel={(event) => { event.preventDefault(); onClose() }} onKeyDown={onKeyDown}>
      {children}
    </dialog>,
    document.body,
  )
}
