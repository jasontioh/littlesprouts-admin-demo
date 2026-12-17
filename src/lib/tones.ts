export type AvatarTone =
  | 'peach'
  | 'sage'
  | 'sky'
  | 'butter'
  | 'lilac'
  | 'rose'
  | 'mint'
  | 'sand'

export const AVATAR_TONES: Record<AvatarTone, string> = {
  peach: 'bg-[#FCE3D3] text-[#9A4B25]',
  sage: 'bg-[#DDEFD9] text-[#356B3C]',
  sky: 'bg-[#DCEBF7] text-[#2E5F85]',
  butter: 'bg-[#FBEEC8] text-[#8A6212]',
  lilac: 'bg-[#E8E1F8] text-[#5A4691]',
  rose: 'bg-[#F9DEE5] text-[#96435A]',
  mint: 'bg-[#D7F0EA] text-[#256A5B]',
  sand: 'bg-[#EFE5D3] text-[#6B5637]',
}

export const AVATAR_TONE_KEYS = Object.keys(AVATAR_TONES) as AvatarTone[]

export function toneForIndex(i: number): AvatarTone {
  return AVATAR_TONE_KEYS[Math.abs(i) % AVATAR_TONE_KEYS.length]
}

export type ClassTheme = 'sun' | 'sky' | 'coral' | 'leaf'

export const CLASS_THEMES: Record<
  ClassTheme,
  {
    label: string
    soft: string
    tile: string
    dot: string
    bar: string
    chip: string
    blob: string
  }
> = {
  sun: {
    label: 'Sunflower',
    soft: 'bg-sun-soft',
    tile: 'bg-sun/25 text-ink',
    dot: 'bg-sun',
    bar: 'bg-sun',
    chip: 'bg-sun/20 text-ink',
    blob: 'text-sun',
  },
  sky: {
    label: 'Bluebird',
    soft: 'bg-sky-soft',
    tile: 'bg-sky/25 text-ink',
    dot: 'bg-sky',
    bar: 'bg-sky',
    chip: 'bg-sky/20 text-ink',
    blob: 'text-sky',
  },
  coral: {
    label: 'Rainbow',
    soft: 'bg-accent-soft',
    tile: 'bg-accent/25 text-ink',
    dot: 'bg-accent',
    bar: 'bg-accent',
    chip: 'bg-accent/20 text-ink',
    blob: 'text-accent',
  },
  leaf: {
    label: 'Little Explorers',
    soft: 'bg-brand-soft',
    tile: 'bg-brand/20 text-ink',
    dot: 'bg-brand',
    bar: 'bg-brand',
    chip: 'bg-brand/20 text-ink',
    blob: 'text-brand',
  },
}
