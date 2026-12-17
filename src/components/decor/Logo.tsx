import { cn } from '../../lib/utils'

/** Compact brand mark: smiling sprout on a forest tile. */
export function SproutMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={cn('shrink-0', className)}
      role="img"
      aria-label="Little Sprouts logo"
    >
      <rect width="64" height="64" rx="20" fill="#1E3B30" />
      <ellipse cx="32" cy="52" rx="18" ry="7" fill="#2F5A47" />
      <path d="M32 44V22" stroke="#F7F2E8" strokeWidth="4" strokeLinecap="round" />
      <path d="M32 31C22 31 17 25 17 17C26 17 32 22 32 31Z" fill="#F2B84B" />
      <path d="M32 26C42 26 47 20 47 12C38 12 32 17 32 26Z" fill="#EE855C" />
      <circle cx="28" cy="37" r="1.8" fill="#1E3B30" />
      <circle cx="36" cy="37" r="1.8" fill="#1E3B30" />
      <path
        d="M28.5 41.5C30.5 43.5 33.5 43.5 35.5 41.5"
        stroke="#1E3B30"
        strokeWidth="2.2"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  )
}

/** Larger mascot illustration: a happy sprout waving from a terracotta pot. */
export function SproutBuddy({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 220"
      className={cn('shrink-0', className)}
      role="img"
      aria-label="Sprout, our smiling mascot"
    >
      {/* Sunny backdrop */}
      <circle cx="110" cy="106" r="94" fill="#F2B84B" opacity="0.28" />
      <circle cx="110" cy="106" r="74" fill="#F2B84B" opacity="0.18" />

      {/* Sparkles */}
      <path
        d="M42 58l3.6 8.4L54 70l-8.4 3.6L42 82l-3.6-8.4L30 70l8.4-3.6L42 58Z"
        fill="#F2B84B"
      />
      <path
        d="M182 34l2.8 6.6L191 43.4l-6.2 2.8L182 52.8l-2.8-6.6L173 43.4l6.2-2.8L182 34Z"
        fill="#EE855C"
      />
      <circle cx="186" cy="150" r="4.5" fill="#7FB4DD" />
      <circle cx="32" cy="128" r="3.5" fill="#57B39C" />
      <path
        d="M172 92c4 0 6 2 6 5s-3 6-6 6-6-3-6-6 2-5 6-5Z"
        fill="#F2B84B"
        opacity="0.8"
      />

      {/* Leaves */}
      <path d="M110 78C92 78 78 65 76 44C98 44 110 56 110 78Z" fill="#57B39C" />
      <path d="M110 70C128 70 142 57 144 36C122 36 110 48 110 70Z" fill="#2E7D5B" />
      <path d="M104 66C95 62 88 55 85 48" stroke="#3E947C" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M116 58C125 54 132 47 135 40" stroke="#256A4C" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M110 82V70" stroke="#2E7D5B" strokeWidth="5" strokeLinecap="round" />

      {/* Body / face */}
      <circle cx="110" cy="104" r="34" fill="#FBF4E4" />
      <circle cx="110" cy="104" r="34" fill="none" stroke="#EFE2CB" strokeWidth="2" />
      <circle cx="90" cy="112" r="5.5" fill="#F4A28C" opacity="0.75" />
      <circle cx="130" cy="112" r="5.5" fill="#F4A28C" opacity="0.75" />
      <circle cx="99" cy="102" r="3.2" fill="#22302A" />
      <circle cx="121" cy="102" r="3.2" fill="#22302A" />
      <circle cx="100" cy="101" r="1" fill="#FBF4E4" />
      <circle cx="122" cy="101" r="1" fill="#FBF4E4" />
      <path
        d="M101 112C104 116 116 116 119 112"
        stroke="#22302A"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />

      {/* Waving arms */}
      <path d="M82 120C70 120 60 112 56 100" stroke="#2E7D5B" strokeWidth="6" strokeLinecap="round" fill="none" />
      <circle cx="55" cy="96" r="7" fill="#FBF4E4" stroke="#EFE2CB" strokeWidth="2" />
      <path d="M138 120C150 120 160 112 164 100" stroke="#2E7D5B" strokeWidth="6" strokeLinecap="round" fill="none" />
      <circle cx="165" cy="96" r="7" fill="#FBF4E4" stroke="#EFE2CB" strokeWidth="2" />

      {/* Pot */}
      <path d="M66 144H154L145 194C144 201 138 206 131 206H89C82 206 76 201 75 194L66 144Z" fill="#E07A55" />
      <path d="M78 162C92 168 128 168 142 162" stroke="#F0A07D" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.7" />
      <rect x="54" y="130" width="112" height="20" rx="10" fill="#EE9066" />
      <rect x="62" y="135" width="96" height="4" rx="2" fill="#F8F3E7" opacity="0.35" />
      <path
        d="M110 192C103 185 94 180 94 172C94 167 98 164 102 164C106 164 108 166 110 169C112 166 114 164 118 164C122 164 126 167 126 172C126 180 117 185 110 192Z"
        fill="#FBF4E4"
        opacity="0.9"
      />
    </svg>
  )
}
