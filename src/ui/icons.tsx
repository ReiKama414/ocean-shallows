import type { SVGProps } from 'react'
import type { SpeciesId } from '../sim/species'

const base = { width: 28, height: 28, viewBox: '0 0 32 32', fill: 'currentColor', 'aria-hidden': true } as const

export function SpeciesIcon({ id, ...p }: { id: SpeciesId } & SVGProps<SVGSVGElement>) {
  switch (id) {
    case 'manta':
      return (
        <svg {...base} {...p}>
          <path d="M16 5.5c1.1 2.8 3.4 3.6 13 1.6-1.6 6.6-6.6 11.3-11.4 12.6L16.6 28c-.2.5-1 .5-1.2 0l-1-8.3C9.6 18.4 4.6 13.7 3 7.1c9.6 2 11.9 1.2 13-1.6Z" />
        </svg>
      )
    case 'ray':
      return (
        <svg {...base} {...p}>
          <path d="M16 6.5c6.2 0 11.5 4.3 11.5 8.3 0 3.6-5.1 6.4-11.5 6.4S4.5 18.4 4.5 14.8C4.5 10.8 9.8 6.5 16 6.5Z" />
          <path d="M16 21l0.1 9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" fill="none" />
        </svg>
      )
    case 'jelly':
      return (
        <svg {...base} {...p}>
          <path d="M5.5 15.5C5.5 9 10 4.5 16 4.5s10.5 4.5 10.5 11c-3 1.3-6 .4-10.5.4s-7.500.9-10.500-.4Z" />
          <path d="M9.5 18.5c-1.600 3.200 1.200 4.500-.2 8M14 18.800c-1.500 3 1.400 5.200-.1 9M18.500 18.800c1.500 3-1.400 5.200.1 9M22.500 18.500c1.600 3.200-1.200 4.500.2 8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </svg>
      )
    case 'fish':
      return (
        <svg {...base} {...p}>
          <path d="M3.5 16c4.200-6.600 12.500-7.600 18-.8L28 9.500v13l-6.500-5.700C16 23.600 7.700 22.600 3.500 16Z" />
          <circle cx="9" cy="14.500" r="1.200" fill="#06303a" />
        </svg>
      )
    case 'turtle':
      return (
        <svg {...base} {...p}>
          <ellipse cx="16" cy="17" rx="6.800" ry="8.300" />
          <ellipse cx="16" cy="6.500" rx="2.300" ry="2.800" />
          <ellipse cx="6.500" cy="12.500" rx="4.200" ry="1.900" transform="rotate(-28 6.500 12.500)" />
          <ellipse cx="25.500" cy="12.500" rx="4.200" ry="1.900" transform="rotate(28 25.500 12.500)" />
          <ellipse cx="9" cy="25" rx="2.800" ry="1.500" transform="rotate(32 9 25)" />
          <ellipse cx="23" cy="25" rx="2.800" ry="1.500" transform="rotate(-32 23 25)" />
        </svg>
      )
  }
}

const s = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const

export const I = {
  pause: <svg {...s}><path d="M8 5v14M16 5v14" /></svg>,
  play: <svg {...s}><path d="M7 4.500v15l12-7.500Z" fill="currentColor" /></svg>,
  clear: <svg {...s}><path d="M4 7h16M9 7V4.500h6V7M6.500 7l1 13h9l1-13M10 11v5M14 11v5" /></svg>,
  reset: <svg {...s}><path d="M4 12a8 8 0 1 0 2.600-5.900M4 4v4.500h4.500" /></svg>,
  school: <svg {...s}><path d="M3 9c1.500-1.500 3-1.500 4.500 0C6 10.500 4.500 10.500 3 9ZM11 6c1.500-1.500 3-1.500 4.500 0C14 7.500 12.500 7.500 11 6ZM15 14c1.500-1.500 3-1.500 4.500 0-1.500 1.500-3 1.500-4.500 0ZM6 17c1.500-1.500 3-1.500 4.500 0-1.500 1.500-3 1.500-4.500 0Z" /></svg>,
  settings: <svg {...s}><circle cx="12" cy="12" r="3" /><path d="M12 3v2.500M12 18.500V21M3 12h2.500M18.500 12H21M5.600 5.600l1.800 1.800M16.600 16.600l1.800 1.800M5.600 18.400l1.800-1.800M16.600 7.400l1.800-1.800" /></svg>,
  soundOn: <svg {...s}><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11" /></svg>,
  soundOff: <svg {...s}><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500ZM16 9.500l5 5M21 9.500l-5 5" /></svg>,
  full: <svg {...s}><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>,
  camera: <svg {...s}><path d="M4 8h3l1.500-2h7L17 8h3v11H4Z" /><circle cx="12" cy="13" r="3.500" /></svg>,
  close: <svg {...s}><path d="M6 6l12 12M18 6L6 18" /></svg>,
  day: <svg {...s}><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M5.600 18.400 7 17M17 7l1.400-1.400" /></svg>,
  dusk: <svg {...s}><path d="M6 17a6 6 0 0 1 12 0M3 17h18M12 7V4.500M5.200 10.200 3.700 8.700M18.800 10.200l1.500-1.500M8 21h8" /></svg>,
  night: <svg {...s}><path d="M20 14.500A8 8 0 0 1 9.500 4 8 8 0 1 0 20 14.500Z" /></svg>,
  minus: <svg {...s}><path d="M6 12h12" /></svg>,
  plus: <svg {...s}><path d="M12 6v12M6 12h12" /></svg>,
}
