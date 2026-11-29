import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useStore, SPAWN_COUNT, type EnvId, type Quality } from '../store'
import { SPECIES, SPECIES_IDS, type SpeciesId } from '../sim/species'
import { sim } from '../sim/simulation'
import { world } from '../sim/world'
import { audio } from '../audio'
import { rigRef, toggleFullscreen, dropSpawn } from '../Ocean'
import { I } from './icons'
import { makeSpeciesIcons } from '../gl/icons'

const iconStore: { urls: Record<string, string> | null; subs: Set<() => void> } = { urls: null, subs: new Set() }
function useIcons() {
  const [, force] = useState(0)
  useEffect(() => {
    const f = () => force((n) => n + 1)
    iconStore.subs.add(f)
    if (!iconStore.urls) {
      window.setTimeout(() => {
        if (iconStore.urls) return
        try {
          iconStore.urls = makeSpeciesIcons()
        } catch {
          iconStore.urls = {}
        }
        iconStore.subs.forEach((fn) => fn())
      }, 700)
    }
    return () => void iconStore.subs.delete(f)
  }, [])
  return iconStore.urls ?? {}
}

function SpeciesIcon({ id, width = 40, height = 40 }: { id: SpeciesId; width?: number; height?: number }) {
  const url = useIcons()[id]
  return url ? <img className="sicon" src={url} width={width} height={height} alt="" draggable={false} /> : <span style={{ width, height, display: 'inline-block' }} />
}

function Btn({ title, active, onClick, children, className = '' }: { title: string; active?: boolean; onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button className={`gbtn ${active ? 'on' : ''} ${className}`} title={title} aria-label={title} aria-pressed={active} onClick={onClick}>
      {children}
    </button>
  )
}

function useIdle(ms: number, photo: boolean) {
  const [idle, setIdle] = useState(false)
  const hovering = useRef(false)
  const timer = useRef(0)
  useEffect(() => {
    const wake = () => {
      setIdle(false)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => {
        if (!hovering.current) setIdle(true)
      }, ms)
    }
    // the hovered toolbar may have been unmounted (photo mode) without ever firing pointerleave
    hovering.current = false
    wake()
    window.addEventListener('pointermove', wake)
    window.addEventListener('pointerdown', wake)
    window.addEventListener('keydown', wake)
    return () => {
      window.removeEventListener('pointermove', wake)
      window.removeEventListener('pointerdown', wake)
      window.removeEventListener('keydown', wake)
      window.clearTimeout(timer.current)
    }
  }, [ms, photo])
  return { idle, hovering }
}

function useSpeciesDrag() {
  const [drag, setDrag] = useState<{ sp: SpeciesId; x: number; y: number; over: boolean } | null>(null)
  const start = (sp: SpeciesId, e: React.PointerEvent) => {
    if (e.button !== 0) return
    const sx = e.clientX
    const sy = e.clientY
    let active = false
    const overSea = (x: number, y: number) => !(document.elementFromPoint(x, y)?.closest('.toolbar, .topright, .settings, .card'))
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return
      if (!active && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 8) active = true
      if (!active) return
      const over = overSea(ev.clientX, ev.clientY)
      setDrag({ sp, x: ev.clientX, y: ev.clientY, over })
      if (over) dropSpawn(sp, ev.clientX, ev.clientY, true)
    }
    const up = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
      if (active) {
        if (ev.type === 'pointerup' && overSea(ev.clientX, ev.clientY)) {
          useStore.getState().setTool(sp)
          dropSpawn(sp, ev.clientX, ev.clientY)
        }
        setDrag(null)
      }
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
  }
  return { drag, start }
}

function Toolbar({ hidden, onHover }: { hidden: boolean; onHover: (v: boolean) => void }) {
  const tool = useStore((s) => s.tool)
  const paused = useStore((s) => s.paused)
  const counts = useStore((s) => s.counts)
  const st = useStore.getState()
  const { drag, start } = useSpeciesDrag()
  return (
    <div className={`toolbar glass ${hidden ? 'hide' : ''}`} onPointerEnter={() => onHover(true)} onPointerLeave={() => onHover(false)}>
      <div className="species">
        {SPECIES_IDS.map((id, i) => (
          <button key={id} className={`sp ${tool === id ? 'on' : ''}`} onPointerDown={(e) => start(id, e)} onClick={() => st.setTool(id)} title={`${SPECIES[id].name} · ${SPECIES[id].en}  [${i + 1}] — 可拖曳到海面`} aria-pressed={tool === id}>
            <SpeciesIcon id={id} />
            <span className="lbl">{SPECIES[id].name}</span>
            <span className="cnt">{counts[id]}</span>
          </button>
        ))}
      </div>
      <i className="sep" />
      <Btn title={`生成整群${SPECIES[tool].name}`} onClick={() => st.school()} className="wide">
        {I.school}
        <span>成群</span>
      </Btn>
      <i className="sep" />
      {drag && createPortal(
        <div className={`ghost ${drag.over ? 'over' : ''}`} style={{ left: drag.x, top: drag.y }}>
          <SpeciesIcon id={drag.sp} width={56} height={56} />
          <b>×{SPAWN_COUNT[drag.sp]}</b>
        </div>,
        document.body,
      )}
      <Btn title="清除所有生物" onClick={() => st.clear()}>{I.clear}</Btn>
      <Btn title={paused ? '繼續 [空白鍵]' : '暫停 [空白鍵]'} active={paused} onClick={() => st.togglePause()}>{paused ? I.play : I.pause}</Btn>
      <Btn title="重置場景" onClick={() => st.reset()}>{I.reset}</Btn>
    </div>
  )
}

function Seg<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="seg">
      {options.map(([v, l]) => (
        <button key={v} className={v === value ? 'on' : ''} onClick={() => onChange(v)}>
          {l}
        </button>
      ))}
    </div>
  )
}

function Slider({ label, value, min, max, step, fmt, onChange }: { label: string; value: number; min: number; max: number; step: number; fmt: (v: number) => string; onChange: (v: number) => void }) {
  return (
    <label className="row">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} style={{ ['--p' as string]: `${((value - min) / (max - min)) * 100}%` }} />
      <em>{fmt(value)}</em>
    </label>
  )
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button className="row toggle" onClick={() => onChange(!value)} role="switch" aria-checked={value}>
      <span>{label}</span>
      <i className={value ? 'on' : ''} />
    </button>
  )
}

function Settings() {
  const s = useStore()
  return (
    <div className="settings glass" onPointerDown={(e) => e.stopPropagation()}>
      <h3>設定</h3>
      <Slider label="生物密度" value={s.density} min={0.2} max={2} step={0.1} fmt={(v) => `×${v.toFixed(1)}`} onChange={s.setDensity} />
      <Slider label="游泳速度" value={s.speed} min={0.3} max={2.2} step={0.05} fmt={(v) => `×${v.toFixed(2)}`} onChange={s.setSpeed} />
      <Slider label="洋流強度" value={s.current} min={0} max={3} step={0.1} fmt={(v) => v.toFixed(1)} onChange={s.setCurrent} />
      <Slider label="音量" value={s.volume} min={0} max={1} step={0.05} fmt={(v) => `${Math.round(v * 100)}%`} onChange={s.setVolume} />
      <div className="group">
        <span>環境</span>
        <Seg<EnvId> value={s.env} options={[['day', '日間'], ['dusk', '黃昏'], ['night', '月夜']]} onChange={s.setEnv} />
      </div>
      <div className="group">
        <span>畫質</span>
        <Seg<Quality> value={s.quality} options={[['low', '效能'], ['medium', '平衡'], ['high', '精緻']]} onChange={(q) => s.set({ quality: q, autoQuality: false })} />
      </div>
      <Toggle label="自動調整畫質" value={s.autoQuality} onChange={(v) => s.set({ autoQuality: v })} />
      <Toggle label="自動生態模式" value={s.autoMode} onChange={(v) => { sim.setAutoMode(v); s.set({ autoMode: v }) }} />
      <Toggle label="顯示 FPS" value={s.showFps} onChange={(v) => s.set({ showFps: v })} />
      <Toggle label="工具列自動隱藏" value={s.autoHide} onChange={(v) => s.set({ autoHide: v })} />
      <p className="hint">點選生物可查看介紹 · 按住並拖曳產生水流 · 空白鍵暫停 · P 攝影模式</p>
    </div>
  )
}

function InfoCard() {
  const id = useStore((s) => s.selectedId)
  const ref = useRef<HTMLDivElement>(null)
  const [live, setLive] = useState({ speed: 0, depth: 0, sp: 'fish' as SpeciesId })

  useEffect(() => {
    if (id === null) return
    let raf = 0
    let last = 0
    const loop = (t: number) => {
      const c = sim.find(id)
      if (!c) {
        useStore.setState({ selectedId: null })
        return
      }
      const el = ref.current
      if (el) {
        const W = window.innerWidth
        const H = window.innerHeight
        const sx = (c.x / world.hx * 0.5 + 0.5) * W
        const sy = (c.z / world.hz * 0.5 + 0.5) * H
        const pxPerUnit = H / (2 * world.hz)
        const off = c.rad * pxPerUnit + 22
        const w = el.offsetWidth
        const h = el.offsetHeight
        let x = sx + off
        if (x + w > W - 12) x = sx - off - w
        const y = Math.min(Math.max(sy - h / 2, 70), H - h - 110)
        el.style.transform = `translate(${Math.max(12, x)}px, ${y}px)`
        el.style.setProperty('--ax', `${sx - Math.max(12, x)}px`)
        el.style.setProperty('--ay', `${sy - y}px`)
      }
      if (t - last > 250) {
        last = t
        setLive({ speed: c.s, depth: c.depth, sp: c.sp })
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [id])

  if (id === null) return null
  const c = sim.find(id)
  const d = SPECIES[c ? c.sp : live.sp]
  return (
    <div className="card glass" ref={ref} onPointerDown={(e) => e.stopPropagation()}>
      <button className="x" onClick={() => useStore.setState({ selectedId: null })} aria-label="關閉">{I.close}</button>
      <div className="ico"><SpeciesIcon id={d.id} width={34} height={34} /></div>
      <h4>{d.name}</h4>
      <div className="en">{d.en}</div>
      <div className="latin">{d.latin}</div>
      <p>{d.blurb}</p>
      <dl>
        {d.facts.map((f) => (
          <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
        ))}
        <div><dt>目前速度</dt><dd>{(live.speed * 1.2).toFixed(1)} m/s</dd></div>
        <div><dt>所在水深</dt><dd>{live.depth.toFixed(1)} m</dd></div>
      </dl>
    </div>
  )
}

function Stats() {
  const counts = useStore((s) => s.counts)
  const fps = useStore((s) => s.fps)
  const showFps = useStore((s) => s.showFps)
  const quality = useStore((s) => s.quality)
  const total = SPECIES_IDS.reduce((a, id) => a + counts[id], 0)
  return (
    <div className="stats">
      <div className="total"><b>{total}</b><span>生物</span></div>
      <div className="list">
        {SPECIES_IDS.map((id) => (
          <span key={id}>{SPECIES[id].name} <b>{counts[id]}</b></span>
        ))}
      </div>
      {showFps && <div className="fps">{fps} FPS · {quality === 'low' ? '效能' : quality === 'medium' ? '平衡' : '精緻'}</div>}
    </div>
  )
}

function PhotoUI({ show }: { show: boolean }) {
  const [flash, setFlash] = useState(false)
  const save = () => {
    const rig = rigRef.current
    if (!rig) return
    rig.captureRequested = (url) => {
      const a = document.createElement('a')
      a.href = url
      a.download = `ocean-shallows-${Date.now()}.png`
      a.click()
      setFlash(true)
      window.setTimeout(() => setFlash(false), 400)
    }
  }
  return (
    <>
      <div className={`photo glass ${show ? '' : 'hide'}`} onPointerDown={(e) => e.stopPropagation()}>
        <button className="shutter" onClick={save} title="儲存目前畫面" aria-label="儲存目前畫面"><i /></button>
        <button className="gbtn" onClick={() => useStore.setState({ photo: false })} title="離開攝影模式 [Esc]" aria-label="離開攝影模式">{I.close}</button>
      </div>
      <div className={`flash ${flash ? 'on' : ''}`} />
    </>
  )
}

export default function Overlay() {
  const s = useStore()
  const { idle, hovering } = useIdle(4200, s.photo)
  const envIcon = s.env === 'day' ? I.day : s.env === 'dusk' ? I.dusk : I.night
  const envName = s.env === 'day' ? '日間' : s.env === 'dusk' ? '黃昏' : '月夜'
  const toolbarHidden = s.autoHide && idle && !s.settingsOpen

  if (s.photo) return <PhotoUI show={!idle} />

  return (
    <div className={`overlay ${idle ? 'idle' : ''}`}>
      <header className="brand">
        <h1>Ocean Shallows</h1>
        <p>Living Ocean</p>
      </header>

      <div className="topright" onPointerDown={(e) => e.stopPropagation()}>
        <Btn title={`環境：${envName}（點擊切換）`} onClick={() => s.cycleEnv()}>{envIcon}</Btn>
        <Btn title="攝影模式 [P]" onClick={() => s.set({ photo: true, selectedId: null, settingsOpen: false })}>{I.camera}</Btn>
        <Btn title={s.sound ? '關閉音效' : '開啟音效'} active={s.sound} onClick={() => s.toggleSound()}>{s.sound ? I.soundOn : I.soundOff}</Btn>
        <Btn title="全螢幕 [F]" onClick={toggleFullscreen}>{I.full}</Btn>
        <Btn title="設定" active={s.settingsOpen} onClick={() => s.set({ settingsOpen: !s.settingsOpen })}>{I.settings}</Btn>
      </div>

      {s.settingsOpen && <Settings />}
      <Stats />
      <InfoCard />
      <Toolbar hidden={toolbarHidden} onHover={(v) => (hovering.current = v)} />
      <div className={`edge-hint ${toolbarHidden ? 'show' : ''}`} />
    </div>
  )
}

// keep the audio module referenced so first-gesture resume works even if sound is toggled via keyboard later
void audio
