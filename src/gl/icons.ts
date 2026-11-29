import * as THREE from 'three'
import { SPECIES_IDS, type SpeciesId } from '../sim/species'
import { mantaGeometry, rayGeometry, jellyGeometry, fishGeometry, turtleGeometry } from './geometries'
import { makeCreatureMaterial } from './creatureShaders'

const GEOS: Record<SpeciesId, () => THREE.BufferGeometry> = {
  manta: mantaGeometry,
  ray: rayGeometry,
  jelly: jellyGeometry,
  fish: fishGeometry,
  turtle: turtleGeometry,
}

// [box size, forward-axis centre, scale, kind, phase, activity]
const FRAME: Record<SpeciesId, [number, number, number, number, number, number]> = {
  manta: [2.7, -0.55, 1, 0, 1.2, 0.5],
  ray: [2.7, -0.55, 1, 0, 0.6, 0.6],
  jelly: [2.7, -0.15, 1, 0, 0.0, 0.3],
  fish: [1.45, -0.15, 1, 0, 0.9, 0.5],
  turtle: [2.0, 0.0, 1, 0, 1.3, 0.9],
}

/** Renders each creature's real 3D model (same shaders as the sea) to a small transparent PNG. */
export function makeSpeciesIcons(px = 128): Record<SpeciesId, string> {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = px
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true })
  r.setPixelRatio(1)
  r.setSize(px, px, false)
  r.setClearColor(0x000000, 0)
  const out = {} as Record<SpeciesId, string>
  for (const id of SPECIES_IDS) {
    const [box, cx, scale, kind, phase, act] = FRAME[id]
    const base = GEOS[id]()
    const geo = new THREE.InstancedBufferGeometry()
    geo.index = base.index
    for (const n of ['position', 'normal', 'aInfo', 'aJoint']) geo.setAttribute(n, base.getAttribute(n))
    const attr = (v: number[]) => new THREE.InstancedBufferAttribute(new Float32Array(v), 4)
    geo.setAttribute('iA', attr([0, -0.35, -cx, scale]))
    geo.setAttribute('iB', attr([0, -1, 0, phase])) // heading "up" the screen
    geo.setAttribute('iC', attr([1, 1, 1, act]))
    geo.setAttribute('iD', attr([(kind + 0.5) / 5, 0, 1, 0.5]))
    geo.instanceCount = 1
    const mat = makeCreatureMaterial(id, false)
    const mesh = new THREE.Mesh(geo, mat)
    mesh.frustumCulled = false
    const scene = new THREE.Scene()
    scene.add(mesh)
    const h = box / 2
    const cam = new THREE.OrthographicCamera(-h, h, h, -h, 0.1, 100)
    cam.position.set(0, 50, 0)
    cam.up.set(0, 0, -1)
    cam.lookAt(0, 0, 0)
    r.clear()
    r.render(scene, cam)
    out[id] = canvas.toDataURL('image/png')
    geo.dispose()
    mat.dispose()
  }
  r.dispose()
  r.forceContextLoss() // free the extra WebGL context right away
  return out
}
