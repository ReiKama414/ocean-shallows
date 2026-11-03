import { create } from 'zustand'
import { sim } from './sim/simulation'
import type { SpeciesId } from './sim/species'
import { setEnvironment, type EnvId } from './gl/env'
import { audio } from './audio'

export type Quality = 'low' | 'medium' | 'high'
export type { EnvId, SpeciesId }

interface State {
  tool: SpeciesId
  spawnCount: number
  density: number
  speed: number
  current: number
  paused: boolean
  env: EnvId
  quality: Quality
  autoQuality: boolean
  autoMode: boolean
  sound: boolean
  volume: number
  showFps: boolean
  photo: boolean
  autoHide: boolean
  settingsOpen: boolean
  selectedId: number | null
  counts: Record<SpeciesId, number>
  fps: number

  setTool: (t: SpeciesId) => void
  setSpawnCount: (n: number) => void
  setDensity: (v: number) => void
  setSpeed: (v: number) => void
  setCurrent: (v: number) => void
  togglePause: () => void
  setEnv: (e: EnvId) => void
  cycleEnv: () => void
  setQuality: (q: Quality) => void
  set: (p: Partial<State>) => void
  toggleSound: () => void
  setVolume: (v: number) => void
  clear: () => void
  reset: () => void
  school: () => void
}

export const useStore = create<State>((set, get) => ({
  tool: 'manta',
  spawnCount: 3,
  density: 1,
  speed: 1,
  current: 1,
  paused: false,
  env: 'day',
  quality: 'high',
  autoQuality: true,
  autoMode: true,
  sound: false,
  volume: 0.6,
  showFps: false,
  photo: false,
  autoHide: true,
  settingsOpen: false,
  selectedId: null,
  counts: { manta: 0, ray: 0, jelly: 0, fish: 0, turtle: 0 },
  fps: 60,

  setTool: (tool) => {
    const n = tool === 'fish' ? 8 : tool === 'jelly' ? 3 : tool === 'ray' ? 2 : 1
    set({ tool, spawnCount: n })
  },
  setSpawnCount: (spawnCount) => set({ spawnCount }),
  setDensity: (density) => {
    sim.setDensity(density)
    set({ density })
  },
  setSpeed: (speed) => {
    sim.speedMul = speed
    set({ speed })
  },
  setCurrent: (current) => {
    sim.currentMul = current
    set({ current })
  },
  togglePause: () => {
    const paused = !get().paused
    sim.paused = paused
    set({ paused })
  },
  setEnv: (env) => {
    setEnvironment(env)
    audio.setEnv(env)
    set({ env })
  },
  cycleEnv: () => {
    const order: EnvId[] = ['day', 'dusk', 'night']
    get().setEnv(order[(order.indexOf(get().env) + 1) % order.length])
  },
  setQuality: (quality) => set({ quality }),
  set: (p) => set(p),
  toggleSound: () => {
    const sound = !get().sound
    audio.enable(sound, get().volume)
    audio.setEnv(get().env)
    set({ sound })
  },
  setVolume: (volume) => {
    audio.setVolume(volume)
    set({ volume })
  },
  clear: () => {
    sim.clear()
    sim.touch()
    set({ selectedId: null })
  },
  reset: () => {
    sim.reset()
    sim.touch()
    set({ selectedId: null })
  },
  school: () => {
    sim.spawnSchool(get().tool)
    sim.touch()
    audio.splash(0.8)
  },
}))
