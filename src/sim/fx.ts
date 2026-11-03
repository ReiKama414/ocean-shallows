// Queue of surface disturbances produced by simulation / input, drained by the water ripple pass.
export interface Ripple {
  x: number
  z: number
  r: number // world units
  s: number // signed strength
}
export const ripples: Ripple[] = []
export function pushRipple(x: number, z: number, r: number, s: number) {
  if (ripples.length < 96) ripples.push({ x, z, r, s })
}
