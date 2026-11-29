import * as THREE from 'three'
import { sim } from '../sim/simulation'
import { SPECIES, SPECIES_IDS, type SpeciesId } from '../sim/species'
import { world, setWorldAspect, decor, obstacles, depthFromSd, shoreFieldW, type DecorKind } from '../sim/world'
import { ripples } from '../sim/fx'
import { SU, MAX_OBS } from './glsl'
import { EU } from './env'
import {
  mantaGeometry, rayGeometry, jellyGeometry, fishGeometry, turtleGeometry,
  rockGeometry, brainGeometry, branchGeometry, tableGeometry, grassGeometry,
} from './geometries'
import { makeCreatureMaterial } from './creatureShaders'
import { makeFloorMaterial, makeDecorMaterial, obsUniform } from './terrainShaders'
import { makeRippleMaterial, makeCompositeMaterial } from './waterShaders'
import type { Quality } from '../store'

export const QUALITY = {
  low: { dpr: 1, rt: 0.62, ci: 3, rip: 192, msaa: 0, waves: 4 },
  medium: { dpr: 1.5, rt: 0.85, ci: 4, rip: 256, msaa: 2, waves: 5 },
  high: { dpr: 2, rt: 1, ci: 5, rip: 384, msaa: 4, waves: 6 },
} as const

interface SpeciesRig {
  geo: THREE.InstancedBufferGeometry
  max: number
  A: THREE.InstancedBufferAttribute
  B: THREE.InstancedBufferAttribute
  C: THREE.InstancedBufferAttribute
  D: THREE.InstancedBufferAttribute
  main: THREE.Mesh
  shadow: THREE.Mesh
}

const GEOS: Record<SpeciesId, () => THREE.BufferGeometry> = {
  manta: mantaGeometry,
  ray: rayGeometry,
  jelly: jellyGeometry,
  fish: fishGeometry,
  turtle: turtleGeometry,
}

function makeDecorSets(): Record<DecorKind, { geo: THREE.BufferGeometry; mat: THREE.ShaderMaterial }> {
  return {
    rock: { geo: rockGeometry(), mat: makeDecorMaterial('rock') },
    brain: { geo: brainGeometry(), mat: makeDecorMaterial('coral') },
    branch: { geo: branchGeometry(), mat: makeDecorMaterial('coral') },
    table: { geo: tableGeometry(), mat: makeDecorMaterial('coral') },
    grass: { geo: grassGeometry(), mat: makeDecorMaterial('grass') },
  }
}

export class OceanRig {
  scene = new THREE.Scene()
  cam = new THREE.OrthographicCamera(-30, 30, 17, -17, 0.1, 100)
  species = {} as Record<SpeciesId, SpeciesRig>
  private decorGroup = new THREE.Group()
  private decorSets = makeDecorSets()
  private decorVersion = -1
  private sceneRT: THREE.WebGLRenderTarget
  private rip: THREE.WebGLRenderTarget[] = []
  private ripIdx = 0
  private ripMat = makeRippleMaterial()
  private compMat = makeCompositeMaterial()
  private fsScene = new THREE.Scene()
  private fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private fsQuad: THREE.Mesh
  private ripAcc = 0
  private width = 1
  private height = 1
  private quality: Quality = 'high'
  private floor: THREE.Mesh
  captureRequested: ((url: string) => void) | null = null

  constructor() {
    this.cam.position.set(0, 50, 0)
    this.cam.up.set(0, 0, -1)
    this.cam.lookAt(0, 0, 0)

    // seabed
    this.floor = new THREE.Mesh(new THREE.PlaneGeometry(260, 260).rotateX(-Math.PI / 2), makeFloorMaterial())
    this.floor.position.y = -12
    this.floor.frustumCulled = false
    this.scene.add(this.floor)
    this.scene.add(this.decorGroup)

    // creatures
    for (const id of SPECIES_IDS) {
      const base = GEOS[id]()
      const max = SPECIES[id].cap * 2 + 8
      const geo = new THREE.InstancedBufferGeometry()
      geo.index = base.index
      geo.setAttribute('position', base.getAttribute('position'))
      geo.setAttribute('normal', base.getAttribute('normal'))
      geo.setAttribute('aInfo', base.getAttribute('aInfo'))
      geo.setAttribute('aJoint', base.getAttribute('aJoint'))
      const mk = (n: string) => {
        const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4)
        a.setUsage(THREE.DynamicDrawUsage)
        geo.setAttribute(n, a)
        return a
      }
      const A = mk('iA'), B = mk('iB'), C = mk('iC'), D = mk('iD')
      geo.instanceCount = 0
      const jelly = id === 'jelly'
      const shadow = new THREE.Mesh(geo, makeCreatureMaterial(id, true))
      shadow.renderOrder = 1
      const main = new THREE.Mesh(geo, makeCreatureMaterial(id, false))
      main.renderOrder = jelly ? 2 : 0
      shadow.frustumCulled = main.frustumCulled = false
      this.scene.add(shadow, main)
      this.species[id] = { geo, max, A, B, C, D, main, shadow }
    }

    // water pass
    this.sceneRT = new THREE.WebGLRenderTarget(16, 16, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true })
    this.fsQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.compMat)
    this.fsQuad.frustumCulled = false
    this.fsScene.add(this.fsQuad)
    this.allocRipple(256, 144)
    Object.assign(this.compMat.uniforms, { uSky: EU.uSky, uGlint: EU.uGlint })
  }

  private allocRipple(w: number, h: number) {
    for (const r of this.rip) r.dispose()
    this.rip = [0, 1].map(
      () =>
        new THREE.WebGLRenderTarget(w, h, {
          type: THREE.HalfFloatType,
          minFilter: THREE.LinearFilter,
          magFilter: THREE.LinearFilter,
          depthBuffer: false,
          wrapS: THREE.ClampToEdgeWrapping,
          wrapT: THREE.ClampToEdgeWrapping,
        }),
    )
    this.ripMat.uniforms.uTexel.value.set(1 / w, 1 / h)
    this.compMat.uniforms.uRTexel.value.set(1 / w, 1 / h)
  }

  setQuality(q: Quality) {
    this.quality = q
    SU.uCI.value = QUALITY[q].ci
    this.compMat.uniforms.uWaves.value = QUALITY[q].waves
    this.sceneRT.samples = QUALITY[q].msaa
    this.layoutTargets()
  }

  resize(w: number, h: number, dpr: number) {
    this.width = Math.max(1, Math.floor(w * dpr))
    this.height = Math.max(1, Math.floor(h * dpr))
    if (Math.abs(w / h - world.aspect) > 0.01) setWorldAspect(w / h)
    const zoom = Number(new URLSearchParams(location.search).get('zoom')) || 1 // dev inspection aid
    this.cam.left = -world.hx / zoom
    this.cam.right = world.hx / zoom
    this.cam.top = world.hz / zoom
    this.cam.bottom = -world.hz / zoom
    this.cam.updateProjectionMatrix()
    SU.uHalf.value.set(world.hx, world.hz)
    SU.uPix.value = (2 * world.hz) / this.height
    this.compMat.uniforms.uRes.value.set(this.width, this.height)
    this.layoutTargets()
  }

  private layoutTargets() {
    const q = QUALITY[this.quality]
    const w = Math.max(2, Math.floor(this.width * q.rt))
    const h = Math.max(2, Math.floor(this.height * q.rt))
    this.sceneRT.setSize(w, h)
    const rw = q.rip
    const rh = Math.max(32, Math.round(rw / world.aspect))
    if (this.rip[0].width !== rw || this.rip[0].height !== rh) this.allocRipple(rw, rh)
    this.ripMat.uniforms.uAsp.value = world.aspect
  }

  // ---- reef instancing (rebuilt when the aspect changes)
  private rebuildDecor() {
    this.decorVersion = world.version
    SU.uHalf.value.set(world.hx, world.hz)
    for (const ch of [...this.decorGroup.children]) {
      this.decorGroup.remove(ch)
      ;(ch as THREE.InstancedMesh).dispose()
    }
    const dummy = new THREE.Object3D()
    const col = new THREE.Color()
    for (const key of Object.keys(this.decorSets) as DecorKind[]) {
      const s = this.decorSets[key]
      const items = decor.filter((d) => d.kind === key)
      if (!items.length) continue
      const mesh = new THREE.InstancedMesh(s.geo, s.mat, items.length)
      items.forEach((d, i) => {
        const y = -depthFromSd(shoreFieldW(d.x, d.z))
        dummy.position.set(d.x, y - (d.kind === 'rock' ? 0.12 * d.s : 0.04), d.z)
        dummy.rotation.set(0, d.rot, 0)
        dummy.scale.setScalar(d.s)
        dummy.updateMatrix()
        mesh.setMatrixAt(i, dummy.matrix)
        col.setRGB(d.color[0], d.color[1], d.color[2])
        mesh.setColorAt(i, col)
      })
      mesh.frustumCulled = false
      this.decorGroup.add(mesh)
    }
    // reef shadow / ambient-occlusion discs for the seabed shader
    const n = Math.min(MAX_OBS, obstacles.length)
    for (let i = 0; i < n; i++) {
      const o = obstacles[i]
      obsUniform.uObs.value[i].set(o.x, o.z, o.r, o.r * 1.4)
    }
    obsUniform.uNObs.value = n
  }

  // ---- per frame
  frame(gl: THREE.WebGLRenderer, dt: number, t: number, selectedId: number | null) {
    if (this.decorVersion !== world.version) this.rebuildDecor()
    SU.uTime.value = t
    SU.uSunDir.value.normalize()

    this.fillInstances(selectedId)
    this.stepRipples(gl, dt)

    gl.setRenderTarget(this.sceneRT)
    gl.setClearColor(0x06303a, 1)
    gl.clear()
    gl.render(this.scene, this.cam)

    this.compMat.uniforms.tScene.value = this.sceneRT.texture
    this.compMat.uniforms.tRipple.value = this.rip[this.ripIdx].texture
    gl.setRenderTarget(null)
    gl.render(this.fsScene, this.fsCam)

    if (this.captureRequested) {
      const cb = this.captureRequested
      this.captureRequested = null
      cb(gl.domElement.toDataURL('image/png'))
    }
  }

  private fillInstances(selectedId: number | null) {
    const counters: Record<SpeciesId, number> = { manta: 0, ray: 0, jelly: 0, fish: 0, turtle: 0 }
    for (const c of sim.list) {
      const r = this.species[c.sp]
      const k = counters[c.sp]++
      if (k >= r.max) continue
      const o = k * 4
      const g = c.grow < 0 ? 0 : c.grow > 1 ? 1 : c.grow
      const e = g * g * (3 - 2 * g)
      const persp = 1 + 0.035 * (3 - c.depth)
      const A = r.A.array as Float32Array
      const B = r.B.array as Float32Array
      const C = r.C.array as Float32Array
      const D = r.D.array as Float32Array
      A[o] = c.x
      A[o + 1] = -c.depth
      A[o + 2] = c.z
      A[o + 3] = c.scale * persp
      B[o] = Math.cos(c.h)
      B[o + 1] = Math.sin(c.h)
      B[o + 2] = c.bank
      B[o + 3] = c.phase
      C[o] = c.tint[0]
      C[o + 1] = c.tint[1]
      C[o + 2] = c.tint[2]
      C[o + 3] = c.act
      D[o] = (c.kind + 0.5) / 5
      D[o + 1] = c.id === selectedId ? 1 : 0
      D[o + 2] = e
      D[o + 3] = c.wseed
    }
    for (const id of SPECIES_IDS) {
      const r = this.species[id]
      const n = Math.min(counters[id], r.max)
      r.geo.instanceCount = n
      r.A.needsUpdate = r.B.needsUpdate = r.C.needsUpdate = r.D.needsUpdate = true
    }
  }

  private stepRipples(gl: THREE.WebGLRenderer, dt: number) {
    this.ripAcc = Math.min(this.ripAcc + dt, 0.05)
    if (this.ripAcc < 1 / 60) return // keep queued stamps until a simulation step actually runs
    // stamps
    const u = this.ripMat.uniforms.uD.value as THREE.Vector4[]
    let n = 0
    while (ripples.length && n < 24) {
      const r = ripples.shift()!
      u[n++].set(r.x / (2 * world.hx) + 0.5, 0.5 - r.z / (2 * world.hz), Math.max(0.004, r.r / (2 * world.hz)), r.s)
    }
    ripples.length = 0
    let first = true
    gl.setClearColor(0x000000, 1)
    while (this.ripAcc >= 1 / 60) {
      this.ripAcc -= 1 / 60
      const src = this.rip[this.ripIdx]
      const dst = this.rip[1 - this.ripIdx]
      this.ripMat.uniforms.tPrev.value = src.texture
      this.ripMat.uniforms.uN.value = first ? n : 0
      first = false
      this.fsQuad.material = this.ripMat
      gl.setRenderTarget(dst)
      gl.render(this.fsScene, this.fsCam)
      this.ripIdx = 1 - this.ripIdx
    }
    this.fsQuad.material = this.compMat
  }

  dispose() {
    this.sceneRT.dispose()
    for (const r of this.rip) r.dispose()
    for (const ch of this.decorGroup.children) (ch as THREE.InstancedMesh).dispose()
    for (const s of Object.values(this.decorSets)) {
      s.geo.dispose()
      s.mat.dispose()
    }
    for (const r of Object.values(this.species)) {
      r.geo.dispose()
      ;(r.main.material as THREE.Material).dispose()
      ;(r.shadow.material as THREE.Material).dispose()
    }
    this.floor.geometry.dispose()
    ;(this.floor.material as THREE.Material).dispose()
    this.fsQuad.geometry.dispose()
    this.ripMat.dispose()
    this.compMat.dispose()
  }
}
