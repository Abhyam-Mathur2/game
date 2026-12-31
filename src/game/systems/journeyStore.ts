
export const gameSceneKeys = [
  'OpeningScene',
  'BakeryScene',
  'MallScene',
  'FerryScene',
  'FunZoneScene',
  'DanceGardenScene',
  'HomewardScene',
  'BirthdayRevealScene',
] as const

export type GameSceneKey = typeof gameSceneKeys[number]
export type FunZoneTab = 'arcade' | 'photo' | 'ferris'
export type JourneyStop = 'bakery' | 'mall' | 'ferry' | 'funZone' | 'danceGarden' | 'homeward' | 'surprise'

export const journeyStops: JourneyStop[] = [
  'bakery',
  'mall',
  'ferry',
  'funZone',
  'danceGarden',
  'homeward',
  'surprise',
]

interface Point {
  x: number
  y: number
}

export interface JourneyState {
  currentScene: GameSceneKey
  positions: Partial<Record<GameSceneKey, Point>>
  completed: Record<JourneyStop, boolean>
  bakery: {
    cakeId: string | null
    cakePurchased: boolean
    candlesRemaining: number
  }
  mall: {
    giftId: string | null
  }
  ferry: {
    dialogueIndex: number
  }
  funZone: {
    selectedTab: FunZoneTab
    activity: FunZoneTab | null
  }
  danceGarden: {
    started: boolean
    dialogueIndex: number
    completed: boolean
  }
  homeward: {
    dialogueIndex: number
  }
}

const STORAGE_KEY = 'our-little-world:journey'
const STORAGE_PREFIX = 'our-little-world:'

const defaultPositions: Partial<Record<GameSceneKey, Point>> = {
  OpeningScene: { x: 780, y: 720 },
  BakeryScene: { x: 480, y: 430 },
  MallScene: { x: 480, y: 470 },
}

function initialJourneyState(): JourneyState {
  return {
    currentScene: 'OpeningScene',
    positions: { ...defaultPositions },
    completed: {
      bakery: false,
      mall: false,
      ferry: false,
      funZone: false,
      danceGarden: false,
      homeward: false,
      surprise: false,
    },
    bakery: { cakeId: null, cakePurchased: false, candlesRemaining: 5 },
    mall: { giftId: null },
    ferry: { dialogueIndex: -1 },
    funZone: { selectedTab: 'arcade', activity: null },
    danceGarden: { started: false, dialogueIndex: -1, completed: false },
    homeward: { dialogueIndex: 0 },
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isSceneKey(value: unknown): value is GameSceneKey {
  return typeof value === 'string' && (gameSceneKeys as readonly string[]).includes(value)
}

function isFunZoneTab(value: unknown): value is FunZoneTab {
  return value === 'arcade' || value === 'photo' || value === 'ferris'
}

function isOptionalString(value: unknown): value is string | null {
  return value === null || typeof value === 'string'
}

function readPoint(value: unknown): Point | undefined {
  if (!isRecord(value) || typeof value.x !== 'number' || typeof value.y !== 'number') return undefined
  if (!Number.isFinite(value.x) || !Number.isFinite(value.y)) return undefined
  return { x: value.x, y: value.y }
}

function normalizeJourney(value: unknown): JourneyState | undefined {
  if (!isRecord(value)) return undefined
  const initial = initialJourneyState()
  const storedCompleted = isRecord(value.completed) ? value.completed : {}
  const storedPositions = isRecord(value.positions) ? value.positions : {}
  const storedBakery = isRecord(value.bakery) ? value.bakery : {}
  const storedMall = isRecord(value.mall) ? value.mall : {}
  const storedFerry = isRecord(value.ferry) ? value.ferry : {}
  const storedFunZone = isRecord(value.funZone) ? value.funZone : {}
  const storedDanceGarden = isRecord(value.danceGarden) ? value.danceGarden : {}
  const storedHomeward = isRecord(value.homeward) ? value.homeward : {}

  const positions: Partial<Record<GameSceneKey, Point>> = { ...defaultPositions }
  for (const key of gameSceneKeys) {
    const point = readPoint(storedPositions[key])
    if (point) positions[key] = point
  }

  const completed = { ...initial.completed }
  for (const stop of journeyStops) {
    if (typeof storedCompleted[stop] === 'boolean') completed[stop] = storedCompleted[stop]
  }

  const currentScene = isSceneKey(value.currentScene) ? value.currentScene : 'OpeningScene'
  const cakeId = isOptionalString(storedBakery.cakeId) ? storedBakery.cakeId : null
  const giftId = isOptionalString(storedMall.giftId) ? storedMall.giftId : null
  const candleCount = storedBakery.candlesRemaining
  const ferryIndex = storedFerry.dialogueIndex
  const danceIndex = storedDanceGarden.dialogueIndex
  const homewardIndex = storedHomeward.dialogueIndex

  return {
    currentScene,
    positions,
    completed,
    bakery: {
      cakeId,
      cakePurchased: typeof storedBakery.cakePurchased === 'boolean'
        ? storedBakery.cakePurchased
        : initial.bakery.cakePurchased,
      candlesRemaining: typeof candleCount === 'number' && Number.isInteger(candleCount)
        ? Math.max(0, Math.min(5, candleCount))
        : initial.bakery.candlesRemaining,
    },
    mall: { giftId },
    ferry: {
      dialogueIndex: typeof ferryIndex === 'number' && Number.isInteger(ferryIndex)
        ? Math.max(-1, Math.min(3, ferryIndex))
        : initial.ferry.dialogueIndex,
    },
    funZone: {
      selectedTab: isFunZoneTab(storedFunZone.selectedTab)
        ? storedFunZone.selectedTab
        : initial.funZone.selectedTab,
      activity: storedFunZone.activity === null || isFunZoneTab(storedFunZone.activity)
        ? storedFunZone.activity
        : initial.funZone.activity,
    },
    danceGarden: {
      started: typeof storedDanceGarden.started === 'boolean'
        ? storedDanceGarden.started
        : initial.danceGarden.started,
      dialogueIndex: typeof danceIndex === 'number' && Number.isInteger(danceIndex)
        ? Math.max(-1, Math.min(1, danceIndex))
        : initial.danceGarden.dialogueIndex,
      completed: typeof storedDanceGarden.completed === 'boolean'
        ? storedDanceGarden.completed
        : initial.danceGarden.completed,
    },
    homeward: {
      dialogueIndex: typeof homewardIndex === 'number' && Number.isInteger(homewardIndex)
        ? Math.max(0, Math.min(4, homewardIndex))
        : initial.homeward.dialogueIndex,
    },
  }
}

export function readJourneyState(): JourneyState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (!stored) return initialJourneyState()

    const parsed: unknown = JSON.parse(stored)
    const journey = normalizeJourney(parsed)
    if (!journey) {
      console.error('Saved journey progress is invalid.')
      return initialJourneyState()
    }
    return journey
  } catch (error) {
    console.error('Could not read saved journey progress.', error)
    return initialJourneyState()
  }
}

export function hasSavedJourney(): boolean {
  try {
    for (let index = 0; index < localStorage.length; index += 1) {
      if (localStorage.key(index)?.startsWith(STORAGE_PREFIX)) return true
    }
    return false
  } catch (error) {
    console.error('Could not check for saved journey progress.', error)
    return false
  }
}

export function updateJourneyState(
  update: (journey: JourneyState) => JourneyState,
  notify = true,
): JourneyState | null {
  const updated = update(readJourneyState())
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  } catch (error) {
    console.error('Could not save journey progress.', error)
    window.dispatchEvent(new CustomEvent('journey-save-error'))
    return null
  }
  if (notify) window.dispatchEvent(new CustomEvent('journey-state-change'))
  return updated
}

export function savePlayerPosition(scene: GameSceneKey, position: Point): void {
  updateJourneyState((journey) => ({
    ...journey,
    positions: { ...journey.positions, [scene]: position },
  }), false)
}

export function nextIncompleteStop(journey: JourneyState): JourneyStop | undefined {
  return journeyStops.find((stop) => !journey.completed[stop])
}

export function canEnterStop(stop: JourneyStop, journey: JourneyState): boolean {
  return journey.completed[stop] || nextIncompleteStop(journey) === stop
}

export function isStopReady(stop: JourneyStop, journey: JourneyState): boolean {
  if (stop === 'bakery') return journey.bakery.cakePurchased && journey.bakery.candlesRemaining === 0
  // Visiting is enough for the mall and the ferry.
  if (stop === 'mall' || stop === 'ferry') return true
  if (stop === 'funZone') return journey.funZone.activity !== null
  if (stop === 'danceGarden') return journey.danceGarden.completed || journey.danceGarden.started
  return journey.completed[stop]
}

export function completeStopIfReady(stop: JourneyStop): JourneyState | null {
  return updateJourneyState((journey) => {
    if (!isStopReady(stop, journey) || journey.completed[stop]) return journey
    return { ...journey, completed: { ...journey.completed, [stop]: true } }
  })
}

export function clearGameData(): boolean {
  try {
    const keysToRemove: string[] = []
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index)
      if (key?.startsWith(STORAGE_PREFIX)) keysToRemove.push(key)
    }
    for (const key of keysToRemove) localStorage.removeItem(key)
    window.dispatchEvent(new CustomEvent('journey-state-change'))
    return true
  } catch (error) {
    console.error('Could not clear this game’s saved data.', error)
    return false
  }
}
