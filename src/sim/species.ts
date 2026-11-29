export type SpeciesId = 'manta' | 'ray' | 'jelly' | 'fish' | 'turtle'

export interface SpeciesDef {
  id: SpeciesId
  name: string
  en: string
  latin: string
  blurb: string
  facts: { label: string; value: string }[]
  cap: number
  base: number // ambient population at density 1
  school: number // group size when spawning a school
  size: number // model scale
  sizeVar: number
  radK: number // collision radius = radK * scale
  minS: number
  maxS: number
  accel: number
  turn: number // rad/s
  agility: number // how quickly the turn rate follows steering (1/s); lower = more inertia
  perc: number
  wSep: number
  wAli: number
  wCoh: number
  wWander: number
  wanderFreq: number
  depth: [number, number]
  hugBottom: boolean
  timid: number
  flapHz: number
  drag: number // how strongly ocean current advects it
  avoidReef: boolean
  margin: number
  flock: boolean
  scare: number // how much it frightens small fish
  bankK: number
  maxBank: number
}

export const SPECIES: Record<SpeciesId, SpeciesDef> = {
  manta: {
    id: 'manta', name: '鬼蝠魟', en: 'Giant Oceanic Manta', latin: 'Mobula birostris',
    blurb: '體盤寬可達七公尺的濾食性巨魟。以頭鰭把浮游生物導入口中，靠連續而優雅的拍翼在開闊水域巡遊，常結伴盤旋。',
    facts: [{ label: '翼展', value: '約 4–7 m' }, { label: '食物', value: '浮游生物' }, { label: '習性', value: '鬆散結伴巡遊' }],
    cap: 28, base: 3, school: 5, size: 3.1, sizeVar: 0.22, radK: 0.72,
    minS: 1.7, maxS: 3.2, accel: 1.6, turn: 0.75, agility: 2, perc: 20, wSep: 2.2, wAli: 0.55, wCoh: 0.3, wWander: 0.9, wanderFreq: 0.12,
    depth: [2.8, 4.4], hugBottom: false, timid: 0.3, flapHz: 0.42, drag: 0.15, avoidReef: false, margin: 7, flock: true, scare: 1.4,
    bankK: 1.1, maxBank: 0.55,
  },
  ray: {
    id: 'ray', name: '魟魚', en: 'Blue-spotted Stingray', latin: 'Neotrygon kuhlii',
    blurb: '貼著沙底滑行的扁平魚類，以波浪狀拍動胸鰭前進。尾端帶有毒棘，只在受到威脅時才用來自衛。',
    facts: [{ label: '體盤', value: '約 0.5–1.5 m' }, { label: '食物', value: '甲殼類、小魚' }, { label: '習性', value: '底棲滑行' }],
    cap: 70, base: 8, school: 9, size: 1.35, sizeVar: 0.25, radK: 0.8,
    minS: 0.9, maxS: 2.1, accel: 1.8, turn: 1.3, agility: 3.5, perc: 12, wSep: 2.0, wAli: 0.7, wCoh: 0.4, wWander: 1.0, wanderFreq: 0.17,
    depth: [2.5, 4.5], hugBottom: true, timid: 0.55, flapHz: 0.85, drag: 0.2, avoidReef: true, margin: 4, flock: true, scare: 0.8,
    bankK: 0.9, maxBank: 0.45,
  },
  jelly: {
    id: 'jelly', name: '水母', en: 'Moon Jellyfish', latin: 'Aurelia aurita',
    blurb: '身體約九成五是水，沒有腦也沒有心臟。傘膜規律收縮推進，其餘時間大多隨洋流漂移，夜裡會泛出微弱的生物光。',
    facts: [{ label: '傘徑', value: '約 10–40 cm' }, { label: '食物', value: '浮游生物' }, { label: '習性', value: '隨洋流漂浮' }],
    cap: 110, base: 14, school: 9, size: 0.78, sizeVar: 0.35, radK: 1.0,
    minS: 0.08, maxS: 0.85, accel: 0.9, turn: 0.9, agility: 2.5, perc: 7, wSep: 1.6, wAli: 0, wCoh: 0.05, wWander: 1.2, wanderFreq: 0.09,
    depth: [0.9, 2.8], hugBottom: false, timid: 0.12, flapHz: 0.5, drag: 0.95, avoidReef: false, margin: 3, flock: false, scare: 0,
    bankK: 0, maxBank: 0,
  },
  fish: {
    id: 'fish', name: '熱帶魚', en: 'Reef Fish', latin: 'Pomacentridae · Acanthuridae',
    blurb: '珊瑚礁常見的小型魚類。以群體行動降低被捕食的機率，轉向時整群幾乎同步，遇到驚擾會瞬間散開再重新聚攏。',
    facts: [{ label: '體長', value: '約 5–15 cm' }, { label: '食物', value: '藻類、浮游生物' }, { label: '習性', value: '群聚、守護礁區' }],
    cap: 480, base: 70, school: 28, size: 0.95, sizeVar: 0.3, radK: 0.38,
    minS: 2.0, maxS: 4.6, accel: 9, turn: 3.6, agility: 5, perc: 5.5, wSep: 2.3, wAli: 1.5, wCoh: 1.0, wWander: 0.55, wanderFreq: 0.35,
    depth: [0.9, 2.4], hugBottom: false, timid: 1.0, flapHz: 2.6, drag: 0.3, avoidReef: true, margin: 3, flock: true, scare: 0,
    bankK: 0.4, maxBank: 0.5,
  },
  turtle: {
    id: 'turtle', name: '海龜', en: 'Green Sea Turtle', latin: 'Chelonia mydas',
    blurb: '綠蠵龜以前肢像飛行般划水，緩慢而從容。牠們每隔一段時間就得浮上水面換氣，常在淺礁與海草床間覓食。',
    facts: [{ label: '甲長', value: '約 0.8–1.2 m' }, { label: '食物', value: '海草、藻類' }, { label: '習性', value: '獨行、緩慢巡游' }],
    cap: 30, base: 3, school: 3, size: 2.5, sizeVar: 0.2, radK: 0.6,
    minS: 0.45, maxS: 1.25, accel: 1.1, turn: 0.55, agility: 2.5, perc: 14, wSep: 2.0, wAli: 0, wCoh: 0, wWander: 1.2, wanderFreq: 0.1,
    depth: [1.2, 2.6], hugBottom: false, timid: 0.18, flapHz: 0.5, drag: 0.25, avoidReef: true, margin: 5, flock: false, scare: 0.7,
    bankK: 0.5, maxBank: 0.25,
  },
}

export const SPECIES_IDS: SpeciesId[] = ['manta', 'ray', 'jelly', 'fish', 'turtle']
