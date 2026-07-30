import type { Route } from './types'

type Listener = (route: Route) => void

let current: Route = { name: 'home' }
const listeners = new Set<Listener>()

function parseHash(): Route {
  const raw = location.hash.replace(/^#/, '') || '/'
  const parts = raw.split('/').filter(Boolean)

  if (parts.length === 0) return { name: 'home' }
  if (parts[0] === 'settings') return { name: 'settings' }
  if (parts[0] === 'format') return { name: 'format' }
  if (parts[0] === 'board') return { name: 'board' }
  if (parts[0] === 'diagnostic') return { name: 'diagnostic' }
  if (parts[0] === 'metrics') return { name: 'metrics' }
  if (parts[0] === 'competitor') return { name: 'competitor' }
  if (parts[0] === 'outliers') return { name: 'research', kind: 'outlier' }
  if (parts[0] === 'trends') return { name: 'research', kind: 'trend' }

  return { name: 'home' }
}

function toHash(route: Route): string {
  switch (route.name) {
    case 'home':
      return '#/'
    case 'settings':
      return '#/settings'
    case 'format':
      return '#/format'
    case 'board':
      return '#/board'
    case 'diagnostic':
      return '#/diagnostic'
    case 'metrics':
      return '#/metrics'
    case 'competitor':
      return '#/competitor'
    case 'research':
      return route.kind === 'outlier' ? '#/outliers' : '#/trends'
  }
}

export function getRoute(): Route {
  return current
}

export function navigate(route: Route): void {
  const hash = toHash(route)
  if (location.hash !== hash) {
    location.hash = hash
  } else {
    current = route
    listeners.forEach((l) => l(current))
  }
}

export function initRouter(onChange: Listener): () => void {
  listeners.add(onChange)
  const handle = () => {
    current = parseHash()
    listeners.forEach((l) => l(current))
  }
  window.addEventListener('hashchange', handle)
  handle()
  return () => {
    listeners.delete(onChange)
    window.removeEventListener('hashchange', handle)
  }
}
