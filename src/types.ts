export type BoardColumn = 'idea' | 'scripting' | 'filmed' | 'edited' | 'posted'

export const BOARD_COLUMNS: BoardColumn[] = ['idea', 'scripting', 'filmed', 'edited', 'posted']

export const BOARD_COLUMN_LABELS: Record<BoardColumn, string> = {
  idea: 'Idea',
  scripting: 'Scripting',
  filmed: 'Filmed',
  edited: 'Edited',
  posted: 'Posted',
}

export type ResearchKind = 'outlier' | 'trend'

export interface ShortsBeatCheck {
  beat1: boolean
  beat2: boolean
  beat3: boolean
  beat4: boolean
  beat5: boolean
  beat6: boolean
}

export const EMPTY_SHORTS_CHECK: ShortsBeatCheck = {
  beat1: false,
  beat2: false,
  beat3: false,
  beat4: false,
  beat5: false,
  beat6: false,
}

export interface Idea {
  id: string
  title: string
  note: string
  createdAt: string
  boardColumn: BoardColumn
  shortsClippability: ShortsBeatCheck
}

export interface ResearchEntry {
  id: string
  kind: ResearchKind
  title: string
  channel: string
  typicalRange: string
  actualScale: string
  notes: string
  adaptation: string
  createdAt: string
}

export interface AppSettings {
  id: 'settings'
  competitorChannels: [string, string, string]
  competitorCheckIntervalDays: number
  lastCompetitorCheckAt: string | null
  formatReference: string
}

export interface BackupPayload {
  version: 1
  exportedAt: string
  settings: AppSettings
  ideas: Idea[]
  research: ResearchEntry[]
}

export type Route =
  | { name: 'home' }
  | { name: 'research'; kind: ResearchKind }
  | { name: 'format' }
  | { name: 'board' }
  | { name: 'diagnostic' }
  | { name: 'metrics' }
  | { name: 'settings' }
  | { name: 'competitor' }

export type ResearchFilter = 'all' | 'has-adaptation' | 'no-adaptation'

export type DiagnosticStep =
  | 'start'
  | 'new-yes'
  | 'new-no'
  | 'stick-out'
  | 'partial-revert'
  | 'fatigue'
