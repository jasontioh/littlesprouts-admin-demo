import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { springSoft } from '../../lib/motion'
import { cn } from '../../lib/utils'

function useOverlayBehaviour(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handler)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', handler)
      document.body.style.overflow = prev
    }
  }, [open, onClose])
}

export function Modal({
  open,
  onClose,
  eyebrow,
  title,
  description,
  children,
  footer,
  width = 'max-w-lg',
}: {
  open: boolean
  onClose: () => void
  eyebrow?: ReactNode
  title: string
  description?: string
  children: ReactNode
  footer?: ReactNode
  width?: string
}) {
  useOverlayBehaviour(open, onClose)
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4">
          <motion.div
            className="absolute inset-0 bg-ink/35 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={springSoft}
            className={cn(
              'relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-[28px] border border-line bg-surface shadow-pop sm:rounded-[28px]',
              width,
            )}
          >
            <div className="flex items-start justify-between gap-4 border-b border-line px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
              <div className="min-w-0">
                {eyebrow && <div className="mb-1.5 flex items-center gap-2">{eyebrow}</div>}
                <h2 className="font-display text-[1.45rem] font-semibold leading-tight tracking-[-0.01em] text-ink">
                  {title}
                </h2>
                {description && (
                  <p className="mt-1 text-sm leading-relaxed text-ink-2">{description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-surface-2 text-ink-2 transition hover:bg-surface-3 hover:text-ink"
              >
                <X className="size-4.5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
            {footer && (
              <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-line bg-surface-2/50 px-5 py-4 sm:px-6">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export function Drawer({
  open,
  onClose,
  eyebrow,
  title,
  children,
  width = 'sm:max-w-xl',
}: {
  open: boolean
  onClose: () => void
  eyebrow?: ReactNode
  title: ReactNode
  children: ReactNode
  width?: string
}) {
  useOverlayBehaviour(open, onClose)
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90] flex justify-end">
          <motion.div
            className="absolute inset-0 bg-ink/35 backdrop-blur-[3px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={typeof title === 'string' ? title : 'Details'}
            initial={{ x: '104%' }}
            animate={{ x: 0 }}
            exit={{ x: '104%' }}
            transition={springSoft}
            className={cn(
              'relative flex h-full w-full flex-col border-l border-line bg-surface shadow-pop',
              width,
            )}
          >
            <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-5 sm:px-6">
              <div className="min-w-0">
                {eyebrow && <div className="mb-2 flex flex-wrap items-center gap-2">{eyebrow}</div>}
                <div className="font-display text-[1.6rem] font-semibold leading-tight tracking-[-0.01em] text-ink">
                  {title}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close panel"
                className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-surface-2 text-ink-2 transition hover:bg-surface-3 hover:text-ink"
              >
                <X className="size-4.5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 sm:py-6">{children}</div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  )
}
