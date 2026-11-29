import { useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OceanRig, QUALITY } from './gl/rig'
import { setEnvironment } from './gl/env'
import { sim } from './sim/simulation'
import { world } from './sim/world'
import { pushRipple } from './sim/fx'
import { useStore, SPAWN_COUNT, type Quality } from './store'
import type { SpeciesId } from './sim/species'
import { audio } from './audio'

export const rigRef: { current: OceanRig | null } = { current: null }

function Driver() {
  const gl = useThree((s) => s.gl)
  const size = useThree((s) => s.size)
  const dpr = useThree((s) => s.viewport.dpr)
  const quality = useStore((s) => s.quality)
  const rig = useRef<OceanRig | null>(null)
  const acc = useRef({ fpsT: 0, frames: 0, countT: 0, slow: 0, age: 0 })

  useEffect(() => {
    const r = new OceanRig()
    rig.current = r
    rigRef.current = r
    setEnvironment('day', true)
    r.setQuality(useStore.getState().quality)
    r.resize(size.width, size.height, dpr)
    return () => {
      r.dispose()
      rigRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    rig.current?.resize(size.width, size.height, dpr)
  }, [size.width, size.height, dpr])

  useEffect(() => {
    rig.current?.setQuality(quality)
  }, [quality])

  useEffect(() => bindPointer(gl.domElement), [gl])

  useFrame((state, delta) => {
    const r = rig.current
    if (!r) return
    const dt = Math.min(delta, 0.1)
    sim.step(dt)
    r.frame(gl, dt, state.clock.elapsedTime, useStore.getState().selectedId)

    const a = acc.current
    a.age += dt
    a.frames++
    a.fpsT += dt
    a.countT += dt
    if (a.countT > 0.3) {
      a.countT = 0
      const c = sim.counts
      const cur = useStore.getState().counts
      if (c.manta !== cur.manta || c.ray !== cur.ray || c.jelly !== cur.jelly || c.fish !== cur.fish || c.turtle !== cur.turtle) {
        useStore.setState({ counts: { ...c } })
      }
    }
    if (a.fpsT >= 1) {
      const fps = Math.round(a.frames / a.fpsT)
      a.frames = 0
      a.fpsT = 0
      useStore.setState({ fps })
      const st = useStore.getState()
      // a background or throttled tab reports a low frame rate that says nothing about the GPU
      if (st.autoQuality && a.age > 4 && !st.paused && document.visibilityState === 'visible' && document.hasFocus()) {
        a.slow = fps < 28 ? a.slow + 1 : 0
        if (a.slow >= 3) {
          a.slow = 0
          const next: Quality | null = st.quality === 'high' ? 'medium' : st.quality === 'medium' ? 'low' : null
          if (next) useStore.setState({ quality: next })
        }
      }
    }
  }, 1)
  return null
}

function toWorld(el: HTMLElement, e: PointerEvent): [number, number] {
  const r = el.getBoundingClientRect()
  return [((e.clientX - r.left) / r.width * 2 - 1) * world.hx, ((e.clientY - r.top) / r.height * 2 - 1) * world.hz]
}

function bindPointer(el: HTMLCanvasElement) {
  el.style.touchAction = 'none'
  let down = false
  let lx = 0
  let lz = 0
  let lt = 0
  let hold = 0
  let pointer = -1
  let px = 0
  let pz = 0

  const spawnHere = (n: number, loud: boolean) => {
    const st = useStore.getState()
    if (st.photo) return
    const got = sim.spawn(st.tool, px, pz, Math.max(1, Math.round(n)), { heading: Math.random() * Math.PI * 2, spread: n > 1 ? undefined : 0 })
    if (got > 0) {
      pushRipple(px, pz, 1.4, 0.5)
      if (loud) audio.splash(0.7)
    }
  }

  const onDown = (e: PointerEvent) => {
    // one primary pointer at a time: extra fingers or buttons must not start a second spawn timer
    if (e.button !== 0 || down) return
    el.setPointerCapture(e.pointerId)
    pointer = e.pointerId
    down = true
    sim.touch()
    const [x, z] = toWorld(el, e)
    px = lx = x
    pz = lz = z
    lt = performance.now()
    const st = useStore.getState()
    const hit = sim.pick(x, z, e.pointerType === 'touch' ? 1.1 : 0.5)
    if (hit) {
      useStore.setState({ selectedId: st.selectedId === hit.id ? null : hit.id })
      pushRipple(x, z, 1.2, 0.3)
      sim.disturb(x, z, 0, 0, 0.5, 2.2)
      down = false
      return
    }
    if (st.selectedId !== null) useStore.setState({ selectedId: null })
    // a click that only dismisses the settings panel should not also add creatures
    if (st.settingsOpen) {
      useStore.setState({ settingsOpen: false })
      down = false
      return
    }
    spawnHere(st.spawnCount, true)
    sim.disturb(x, z, 0, 0, 0.9, 3.5)
    hold = window.setInterval(() => {
      const tool = useStore.getState().tool
      spawnHere(tool === 'fish' ? 2 : 1, false)
    }, 140)
  }

  const onMove = (e: PointerEvent) => {
    if (down && e.pointerId !== pointer) return
    const [x, z] = toWorld(el, e)
    px = x
    pz = z
    const now = performance.now()
    const dt = Math.max(1, now - lt) / 1000
    const vx = (x - lx) / dt
    const vz = (z - lz) / dt
    const speed = Math.hypot(vx, vz)
    lx = x
    lz = z
    lt = now
    if (e.pointerType === 'mouse') el.style.cursor = sim.pick(x, z, 0.5) ? 'pointer' : 'crosshair'
    if (down || (e.pointerType === 'mouse' && speed > 8)) {
      sim.touch()
      const k = down ? 1 : Math.min(0.55, speed / 70)
      sim.disturb(x, z, vx, vz, down ? 0.9 : k, down ? 3.2 : 2.6)
      pushRipple(x, z, down ? 0.9 : 0.7, down ? 0.28 : 0.1 * k)
    }
  }

  const release = () => {
    down = false
    window.clearInterval(hold)
  }
  const onUp = (e: PointerEvent) => {
    if (e.pointerId === pointer) release()
  }

  const onKey = (e: KeyboardEvent) => {
    const st = useStore.getState()
    if (e.ctrlKey || e.metaKey || e.altKey) return // leave browser shortcuts alone
    if (e.key === 'Escape') useStore.setState({ selectedId: null, photo: false, settingsOpen: false })
    else if (e.repeat) return
    else if (e.key === ' ') {
      // a button reached with the keyboard keeps its normal Space behaviour
      if (e.target instanceof Element && e.target.matches('button:focus-visible')) return
      e.preventDefault()
      st.togglePause()
    } else if (e.key === 'p' || e.key === 'P') useStore.setState({ photo: !st.photo, selectedId: null, settingsOpen: false })
    else if (e.key === 'f' || e.key === 'F') toggleFullscreen()
    else if ('12345'.includes(e.key) && e.key.length === 1) st.setTool((['manta', 'ray', 'jelly', 'fish', 'turtle'] as const)[Number(e.key) - 1])
  }

  el.addEventListener('pointerdown', onDown)
  el.addEventListener('pointermove', onMove)
  el.addEventListener('pointerup', onUp)
  el.addEventListener('pointercancel', onUp)
  el.addEventListener('lostpointercapture', onUp)
  window.addEventListener('blur', release)
  window.addEventListener('keydown', onKey)
  return () => {
    el.removeEventListener('pointerdown', onDown)
    el.removeEventListener('pointermove', onMove)
    el.removeEventListener('pointerup', onUp)
    el.removeEventListener('pointercancel', onUp)
    el.removeEventListener('lostpointercapture', onUp)
    window.removeEventListener('blur', release)
    window.removeEventListener('keydown', onKey)
    window.clearInterval(hold)
  }
}

/** Drop a creature (dragged from the toolbar) at a screen position. */
export function dropSpawn(sp: SpeciesId, clientX: number, clientY: number, trail = false) {
  const x = ((clientX / window.innerWidth) * 2 - 1) * world.hx
  const z = ((clientY / window.innerHeight) * 2 - 1) * world.hz
  if (trail) {
    pushRipple(x, z, 0.8, 0.12)
    return
  }
  const st = useStore.getState()
  sim.touch()
  const got = sim.spawn(sp, x, z, SPAWN_COUNT[sp], { heading: Math.random() * Math.PI * 2 })
  if (got > 0) {
    pushRipple(x, z, 1.8, 0.7)
    sim.disturb(x, z, 0, 0, 0.5, 3)
    audio.splash(0.8)
  }
}

export function toggleFullscreen() {
  if (document.fullscreenElement) void document.exitFullscreen()
  else void document.documentElement.requestFullscreen?.()
}

export default function Ocean() {
  const quality = useStore((s) => s.quality)
  const dpr = Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, QUALITY[quality].dpr)
  return (
    <Canvas
      className="ocean-canvas"
      dpr={dpr}
      flat
      linear
      gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => gl.setClearColor(0x06303a, 1)}
    >
      <Driver />
    </Canvas>
  )
}
