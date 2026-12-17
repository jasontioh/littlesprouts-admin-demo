import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '../../lib/utils'

interface FieldExtras {
  label?: ReactNode
  hint?: ReactNode
  error?: string
  containerClassName?: string
}

const CONTROL_BASE =
  'w-full rounded-2xl border border-line bg-surface-2/70 px-3.5 text-sm text-ink placeholder:text-ink-3 outline-none transition focus:border-brand focus:bg-surface focus:ring-4 focus:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-60'

function FieldShell({
  id,
  label,
  hint,
  error,
  containerClassName,
  children,
}: FieldExtras & { id: string; children: ReactNode }) {
  return (
    <div className={cn('space-y-1.5', containerClassName)}>
      {label && (
        <label htmlFor={id} className="block text-[13px] font-bold text-ink">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-xs font-semibold text-danger">{error}</p>
      ) : (
        hint && <p className="text-xs leading-relaxed text-ink-3">{hint}</p>
      )}
    </div>
  )
}

export function TextInput({
  label,
  hint,
  error,
  containerClassName,
  className,
  id,
  ...props
}: FieldExtras & InputHTMLAttributes<HTMLInputElement>) {
  const autoId = useId()
  const inputId = id ?? autoId
  return (
    <FieldShell
      id={inputId}
      label={label}
      hint={hint}
      error={error}
      containerClassName={containerClassName}
    >
      <input
        id={inputId}
        className={cn(CONTROL_BASE, 'h-11', error && 'border-danger/60', className)}
        {...props}
      />
    </FieldShell>
  )
}

export function TextArea({
  label,
  hint,
  error,
  containerClassName,
  className,
  id,
  ...props
}: FieldExtras & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const autoId = useId()
  const inputId = id ?? autoId
  return (
    <FieldShell
      id={inputId}
      label={label}
      hint={hint}
      error={error}
      containerClassName={containerClassName}
    >
      <textarea
        id={inputId}
        className={cn(CONTROL_BASE, 'min-h-[92px] resize-y py-2.5 leading-relaxed', error && 'border-danger/60', className)}
        {...props}
      />
    </FieldShell>
  )
}

export function SelectInput({
  label,
  hint,
  error,
  containerClassName,
  className,
  id,
  children,
  ...props
}: FieldExtras & SelectHTMLAttributes<HTMLSelectElement>) {
  const autoId = useId()
  const inputId = id ?? autoId
  return (
    <FieldShell
      id={inputId}
      label={label}
      hint={hint}
      error={error}
      containerClassName={containerClassName}
    >
      <div className="relative">
        <select
          id={inputId}
          className={cn(CONTROL_BASE, 'h-11 cursor-pointer appearance-none pr-9', error && 'border-danger/60', className)}
          {...props}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-ink-3" />
      </div>
    </FieldShell>
  )
}
