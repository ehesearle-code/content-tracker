import type {
  AppSettings,
  BackupPayload,
  BoardColumn,
  Idea,
  ResearchEntry,
  ResearchKind,
  ShortsBeatCheck,
} from './types'
import { EMPTY_SHORTS_CHECK } from './types'

const DB_NAME = 'content-strategy-db'
const DB_VERSION = 1

const DEFAULT_SETTINGS: AppSettings = {
  id: 'settings',
  competitorChannels: ['', '', ''],
  competitorCheckIntervalDays: 14,
  lastCompetitorCheckAt: null,
  formatReference: '',
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onerror = () => reject(req.error)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains('ideas')) {
        const ideas = db.createObjectStore('ideas', { keyPath: 'id' })
        ideas.createIndex('boardColumn', 'boardColumn', { unique: false })
        ideas.createIndex('createdAt', 'createdAt', { unique: false })
      }
      if (!db.objectStoreNames.contains('research')) {
        const research = db.createObjectStore('research', { keyPath: 'id' })
        research.createIndex('kind', 'kind', { unique: false })
        research.createIndex('createdAt', 'createdAt', { unique: false })
      }
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'id' })
      }
    }
    req.onsuccess = () => resolve(req.result)
  })
}

function txDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error)
  })
}

export async function getSettings(): Promise<AppSettings> {
  const db = await openDb()
  const tx = db.transaction('settings', 'readonly')
  const store = tx.objectStore('settings')
  const req = store.get('settings')
  const result = await new Promise<AppSettings | undefined>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result as AppSettings | undefined)
    req.onerror = () => reject(req.error)
  })
  await txDone(tx)
  if (!result) {
    await saveSettings(DEFAULT_SETTINGS)
    return { ...DEFAULT_SETTINGS }
  }
  return {
    ...DEFAULT_SETTINGS,
    ...result,
    competitorChannels: [
      result.competitorChannels?.[0] ?? '',
      result.competitorChannels?.[1] ?? '',
      result.competitorChannels?.[2] ?? '',
    ],
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  const db = await openDb()
  const tx = db.transaction('settings', 'readwrite')
  tx.objectStore('settings').put(settings)
  await txDone(tx)
}

export async function listIdeas(): Promise<Idea[]> {
  const db = await openDb()
  const tx = db.transaction('ideas', 'readonly')
  const store = tx.objectStore('ideas')
  const req = store.getAll()
  const items = await new Promise<Idea[]>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result as Idea[])
    req.onerror = () => reject(req.error)
  })
  await txDone(tx)
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function getIdea(id: string): Promise<Idea | undefined> {
  const db = await openDb()
  const tx = db.transaction('ideas', 'readonly')
  const store = tx.objectStore('ideas')
  const req = store.get(id)
  const item = await new Promise<Idea | undefined>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result as Idea | undefined)
    req.onerror = () => reject(req.error)
  })
  await txDone(tx)
  return item
}

export async function saveIdea(idea: Idea): Promise<void> {
  const db = await openDb()
  const tx = db.transaction('ideas', 'readwrite')
  tx.objectStore('ideas').put(idea)
  await txDone(tx)
}

export async function deleteIdea(id: string): Promise<void> {
  const db = await openDb()
  const tx = db.transaction('ideas', 'readwrite')
  tx.objectStore('ideas').delete(id)
  await txDone(tx)
}

export async function createIdea(title: string, note: string): Promise<Idea> {
  const idea: Idea = {
    id: crypto.randomUUID(),
    title: title.trim(),
    note: note.trim(),
    createdAt: new Date().toISOString(),
    boardColumn: 'idea',
    shortsClippability: { ...EMPTY_SHORTS_CHECK },
  }
  await saveIdea(idea)
  return idea
}

export async function updateIdeaColumn(id: string, column: BoardColumn): Promise<void> {
  const idea = await getIdea(id)
  if (!idea) return
  idea.boardColumn = column
  await saveIdea(idea)
}

export async function updateShortsCheck(id: string, check: ShortsBeatCheck): Promise<void> {
  const idea = await getIdea(id)
  if (!idea) return
  idea.shortsClippability = check
  await saveIdea(idea)
}

export async function listResearch(kind?: ResearchKind): Promise<ResearchEntry[]> {
  const db = await openDb()
  const tx = db.transaction('research', 'readonly')
  const store = tx.objectStore('research')
  let items: ResearchEntry[]
  if (kind) {
    const index = store.index('kind')
    const req = index.getAll(kind)
    items = await new Promise<ResearchEntry[]>((resolve, reject) => {
      req.onsuccess = () => resolve(req.result as ResearchEntry[])
      req.onerror = () => reject(req.error)
    })
  } else {
    const req = store.getAll()
    items = await new Promise<ResearchEntry[]>((resolve, reject) => {
      req.onsuccess = () => resolve(req.result as ResearchEntry[])
      req.onerror = () => reject(req.error)
    })
  }
  await txDone(tx)
  return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export async function getResearch(id: string): Promise<ResearchEntry | undefined> {
  const db = await openDb()
  const tx = db.transaction('research', 'readonly')
  const store = tx.objectStore('research')
  const req = store.get(id)
  const item = await new Promise<ResearchEntry | undefined>((resolve, reject) => {
    req.onsuccess = () => resolve(req.result as ResearchEntry | undefined)
    req.onerror = () => reject(req.error)
  })
  await txDone(tx)
  return item
}

export async function saveResearch(entry: ResearchEntry): Promise<void> {
  const db = await openDb()
  const tx = db.transaction('research', 'readwrite')
  tx.objectStore('research').put(entry)
  await txDone(tx)
}

export async function deleteResearch(id: string): Promise<void> {
  const db = await openDb()
  const tx = db.transaction('research', 'readwrite')
  tx.objectStore('research').delete(id)
  await txDone(tx)
}

export async function createResearch(
  kind: ResearchKind,
  fields: Omit<ResearchEntry, 'id' | 'kind' | 'createdAt'>,
): Promise<ResearchEntry> {
  const entry: ResearchEntry = {
    id: crypto.randomUUID(),
    kind,
    createdAt: new Date().toISOString(),
    ...fields,
  }
  await saveResearch(entry)
  return entry
}

export async function exportBackup(): Promise<BackupPayload> {
  const settings = await getSettings()
  const ideas = await listIdeas()
  const research = await listResearch()
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings,
    ideas,
    research,
  }
}

export async function importBackup(payload: BackupPayload): Promise<void> {
  const db = await openDb()
  const tx = db.transaction(['ideas', 'research', 'settings'], 'readwrite')
  const ideasStore = tx.objectStore('ideas')
  const researchStore = tx.objectStore('research')
  const settingsStore = tx.objectStore('settings')

  ideasStore.clear()
  researchStore.clear()

  for (const idea of payload.ideas) {
    ideasStore.put(idea)
  }
  for (const entry of payload.research) {
    researchStore.put(entry)
  }
  settingsStore.put(payload.settings)

  await txDone(tx)
}

export async function completeCompetitorCheck(): Promise<void> {
  const settings = await getSettings()
  settings.lastCompetitorCheckAt = new Date().toISOString()
  await saveSettings(settings)
}
