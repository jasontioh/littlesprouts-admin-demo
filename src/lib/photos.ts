/** Cute inline SVG "snapshots" used as seeded photo attachments in the demos. */
const uri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}`

export const PHOTO_GARDEN = uri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#DCEBF7"/><stop offset="1" stop-color="#FCF0D3"/>
    </linearGradient>
  </defs>
  <rect width="480" height="300" fill="url(#sky)"/>
  <circle cx="392" cy="68" r="36" fill="#F2B84B"/>
  <g fill="#FFFDF8" opacity="0.9">
    <ellipse cx="104" cy="74" rx="46" ry="20"/><ellipse cx="146" cy="64" rx="30" ry="16"/>
  </g>
  <ellipse cx="110" cy="316" rx="310" ry="126" fill="#DDEFD9"/>
  <ellipse cx="430" cy="336" rx="270" ry="116" fill="#C4E6CC"/>
  <g stroke="#2E7D5B" stroke-width="6" stroke-linecap="round" fill="none">
    <path d="M120 300 C120 252 118 232 120 206"/>
    <path d="M242 306 C242 262 244 242 242 216"/>
    <path d="M356 300 C356 256 354 236 356 212"/>
  </g>
  <g>
    <circle cx="120" cy="192" r="14" fill="#F2B84B"/>
    <circle cx="103" cy="206" r="13" fill="#F2B84B"/><circle cx="137" cy="206" r="13" fill="#F2B84B"/>
    <circle cx="106" cy="177" r="12" fill="#F2B84B"/><circle cx="134" cy="177" r="12" fill="#F2B84B"/>
    <circle cx="120" cy="192" r="8" fill="#FFFDF8"/>
    <circle cx="242" cy="202" r="14" fill="#EE855C"/>
    <circle cx="225" cy="216" r="13" fill="#EE855C"/><circle cx="259" cy="216" r="13" fill="#EE855C"/>
    <circle cx="228" cy="187" r="12" fill="#EE855C"/><circle cx="256" cy="187" r="12" fill="#EE855C"/>
    <circle cx="242" cy="202" r="8" fill="#FFFDF8"/>
    <circle cx="356" cy="198" r="14" fill="#D9738F"/>
    <circle cx="339" cy="212" r="13" fill="#D9738F"/><circle cx="373" cy="212" r="13" fill="#D9738F"/>
    <circle cx="342" cy="183" r="12" fill="#D9738F"/><circle cx="370" cy="183" r="12" fill="#D9738F"/>
    <circle cx="356" cy="198" r="8" fill="#FFFDF8"/>
  </g>
  <g fill="#2E7D5B" opacity="0.85">
    <ellipse cx="96" cy="248" rx="26" ry="10" transform="rotate(-25 96 248)"/>
    <ellipse cx="146" cy="252" rx="26" ry="10" transform="rotate(25 146 252)"/>
    <ellipse cx="218" cy="262" rx="24" ry="9" transform="rotate(-25 218 262)"/>
    <ellipse cx="266" cy="264" rx="24" ry="9" transform="rotate(25 266 264)"/>
  </g>
  <g fill="#FFFDF8" opacity="0.75">
    <circle cx="52" cy="140" r="6"/><circle cx="206" cy="132" r="5"/><circle cx="320" cy="128" r="5"/>
  </g>
</svg>`)

export const PHOTO_PAINTING = uri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FDEAE0"/><stop offset="1" stop-color="#EDE9FB"/>
    </linearGradient>
  </defs>
  <rect width="480" height="300" fill="url(#bg)"/>
  <g transform="rotate(-3 240 150)">
    <rect x="92" y="46" width="296" height="212" rx="18" fill="#FFFDF8"/>
    <rect x="92" y="46" width="296" height="212" rx="18" fill="none" stroke="#E8DFD0" stroke-width="3"/>
    <g fill="none" stroke-linecap="round" stroke-width="18">
      <path d="M150 220 A90 90 0 0 1 330 220" stroke="#EE855C"/>
      <path d="M168 220 A72 72 0 0 1 312 220" stroke="#F2B84B"/>
      <path d="M186 220 A54 54 0 0 1 294 220" stroke="#57B39C"/>
      <path d="M204 220 A36 36 0 0 1 276 220" stroke="#7FB4DD"/>
    </g>
    <g fill="#FFFDF8"><circle cx="150" cy="220" r="16"/><circle cx="330" cy="220" r="16"/></g>
    <g fill="#D9738F" opacity="0.85">
      <circle cx="136" cy="86" r="13"/><circle cx="158" cy="98" r="9"/>
    </g>
    <g fill="#7FB4DD" opacity="0.85">
      <circle cx="338" cy="92" r="11"/><circle cx="356" cy="106" r="7"/>
    </g>
    <path d="M206 90 l14 -6 l-4 14 z" fill="#F2B84B"/>
    <circle cx="286" cy="86" r="5" fill="#EE855C"/>
  </g>
  <g fill="#FFFDF8" opacity="0.8">
    <circle cx="46" cy="58" r="7"/><circle cx="432" cy="244" r="9"/><circle cx="420" cy="56" r="6"/>
  </g>
</svg>`)

export const PHOTO_STORY = uri(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#FCF0D3"/><stop offset="1" stop-color="#E3F0FA"/>
    </linearGradient>
  </defs>
  <rect width="480" height="300" fill="url(#bg)"/>
  <circle cx="392" cy="64" r="28" fill="#F2B84B"/>
  <circle cx="404" cy="56" r="24" fill="#FCF0D3"/>
  <g fill="#F2B84B">
    <path d="M96 44l4 11 11 4-11 4-4 11-4-11-11-4 11-4z"/>
    <path d="M160 78l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/>
    <path d="M300 40l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/>
  </g>
  <ellipse cx="240" cy="286" rx="190" ry="46" fill="#DDEFD9"/>
  <g>
    <path d="M90 118 C140 106 190 112 234 132 L234 246 C190 226 140 220 90 232 Z" fill="#FFFDF8"/>
    <path d="M390 118 C340 106 290 112 246 132 L246 246 C290 226 340 220 390 232 Z" fill="#FBF4E4"/>
    <path d="M234 132 L246 132 L246 246 L234 246 Z" fill="#E8DFD0"/>
    <g stroke="#E8DFD0" stroke-width="7" stroke-linecap="round">
      <path d="M116 152 C150 146 180 150 208 160"/>
      <path d="M116 178 C150 172 180 176 208 186"/>
      <path d="M116 204 C146 199 172 202 196 210"/>
      <path d="M272 160 C300 150 330 146 364 152"/>
      <path d="M272 186 C300 176 330 172 364 178"/>
      <path d="M272 212 C296 204 318 200 340 202"/>
    </g>
  </g>
  <g fill="#EE855C" opacity="0.85">
    <circle cx="72" cy="96" r="9"/><circle cx="416" cy="140" r="9"/>
  </g>
  <g fill="#7FB4DD" opacity="0.85">
    <circle cx="64" cy="226" r="8"/><circle cx="424" cy="206" r="8"/>
  </g>
</svg>`)

export const SAMPLE_PHOTOS = [PHOTO_GARDEN, PHOTO_PAINTING, PHOTO_STORY]
