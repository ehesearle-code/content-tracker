export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function escapeAttr(text: string): string {
  return escapeHtml(text)
}

export function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  } catch {
    return iso
  }
}

export function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

export function daysSince(iso: string | null): number {
  if (!iso) return Infinity
  const then = new Date(iso).getTime()
  const now = Date.now()
  return Math.floor((now - then) / (1000 * 60 * 60 * 24))
}

export function isCompetitorCheckDue(
  lastCheckAt: string | null,
  intervalDays: number,
): boolean {
  if (!lastCheckAt) return true
  return daysSince(lastCheckAt) >= intervalDays
}

export const SHORTS_BEAT_LABELS = [
  'Beat 1',
  'Beat 2',
  'Beat 3',
  'Beat 4',
  'Beat 5',
  'Beat 6',
] as const

export const SHORTS_BEAT_KEYS = [
  'beat1',
  'beat2',
  'beat3',
  'beat4',
  'beat5',
  'beat6',
] as const
