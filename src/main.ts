import { captureInstallPrompt } from './install'
import { initRouter } from './router'
import type { Route } from './types'
import { renderBoard } from './screens/board'
import { renderCompetitor } from './screens/competitor'
import { renderDiagnostic } from './screens/diagnostic'
import { renderFormat } from './screens/format'
import { renderHome } from './screens/home'
import { renderMetrics } from './screens/metrics'
import { renderResearch } from './screens/research'
import { renderSettings } from './screens/settings'
import { registerSW } from 'virtual:pwa-register'
import './style.css'

captureInstallPrompt()

const app = document.querySelector<HTMLDivElement>('#app')!
let renderGen = 0

async function render(route: Route): Promise<void> {
  const gen = ++renderGen
  app.innerHTML = ''

  if (route.name === 'home') {
    await renderHome(app)
    return
  }
  if (route.name === 'research') {
    await renderResearch(app, route.kind)
    return
  }
  if (route.name === 'format') {
    await renderFormat(app)
    return
  }
  if (route.name === 'board') {
    await renderBoard(app)
    return
  }
  if (route.name === 'diagnostic') {
    await renderDiagnostic(app)
    return
  }
  if (route.name === 'metrics') {
    await renderMetrics(app)
    return
  }
  if (route.name === 'competitor') {
    await renderCompetitor(app)
    return
  }
  if (route.name === 'settings') {
    await renderSettings(app)
  }

  if (gen !== renderGen) return
}

initRouter((route) => {
  void render(route)
})

registerSW({ immediate: true })
