import type { ClassRoom } from '../../data/types'
import { CLASS_THEMES } from '../../lib/tones'
import { cn } from '../../lib/utils'

export function ClassChip({
  classRoom,
  className,
}: {
  classRoom: ClassRoom
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11.5px] font-bold leading-none',
        CLASS_THEMES[classRoom.theme].chip,
        className,
      )}
    >
      <span aria-hidden="true">{classRoom.emoji}</span>
      {classRoom.name}
    </span>
  )
}
