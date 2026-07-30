import { createIdea, getSettings, listIdeas } from '../db'
import { setupInstallButton } from '../install'
import { navigate } from '../router'
import { escapeAttr, formatDateTime, isCompetitorCheckDue } from '../utils'

export async function renderHome(root: HTMLElement): Promise<void> {
  const settings = await getSettings()
  const ideas = await listIdeas()
  const checkDue = isCompetitorCheckDue(
    settings.lastCompetitorCheckAt,
    settings.competitorCheckIntervalDays,
  )
  const recentIdeas = ideas.slice(0, 5)

  root.innerHTML = `
    <div class="page home-page">
      <header class="topbar">
        <div class="brand">
          <img class="brand-mark" src="/icons/se-hex.svg" alt="" width="40" height="40" />
          <div>
            <p class="brand-name">Content Strategy</p>
            <p class="brand-sub">On-device · Free · Offline</p>
          </div>
        </div>
        <div class="topbar-actions">
          <button type="button" class="btn btn-icon" id="btn-settings" title="Settings">⚙</button>
        </div>
      </header>

      <main class="main-content">
        ${
          checkDue
            ? `<button type="button" class="due-badge btn" id="btn-competitor-due">
          <span class="due-dot" aria-hidden="true"></span>
          <div>
            <strong>Competitor check due</strong>
            <span>Review ${settings.competitorChannels.filter(Boolean).join(', ') || 'your channels'} — tap to start</span>
          </div>
        </button>`
            : ''
        }

        <section class="capture-card">
          <h2>Capture idea</h2>
          <div class="field">
            <label for="idea-title">Title</label>
            <input class="input" id="idea-title" type="text" placeholder="What's the idea?" maxlength="200" />
          </div>
          <div class="field">
            <label for="idea-note">Short note</label>
            <textarea class="textarea" id="idea-note" rows="2" placeholder="One line — categorize later" maxlength="500"></textarea>
          </div>
          <button type="button" class="btn btn-primary btn-block" id="btn-save-idea">Save idea</button>
          <p class="status-text" id="capture-status" hidden></p>
        </section>

        <nav class="quick-links" aria-label="Quick links">
          <button type="button" class="quick-link" data-route="outliers">
            <strong>Outlier log</strong>
            <span>Single videos that broke the pattern</span>
          </button>
          <button type="button" class="quick-link" data-route="trends">
            <strong>Trend log</strong>
            <span>Zeitgeist-level shifts to narrow down</span>
          </button>
          <button type="button" class="quick-link" data-route="board">
            <strong>Script board</strong>
            <span>Idea → Posted pipeline</span>
          </button>
        </nav>

        <div class="secondary-links">
          <button type="button" class="btn btn-ghost btn-sm" data-route="format">Format reference</button>
          <button type="button" class="btn btn-ghost btn-sm" data-route="diagnostic">Views diagnostic</button>
          <button type="button" class="btn btn-ghost btn-sm" data-route="metrics">Metrics guide</button>
        </div>

        ${
          recentIdeas.length > 0
            ? `<section style="margin-top: 1.25rem">
          <h2 style="margin: 0 0 0.65rem; font-size: 0.85rem; color: var(--champagne); text-transform: uppercase; letter-spacing: 0.06em">Recent ideas</h2>
          <div class="idea-list">
            ${recentIdeas
              .map(
                (idea) => `
              <div class="idea-item">
                <h3>${escapeAttr(idea.title)}</h3>
                ${idea.note ? `<p>${escapeAttr(idea.note)}</p>` : ''}
                <div class="idea-meta">${formatDateTime(idea.createdAt)}</div>
              </div>
            `,
              )
              .join('')}
          </div>
        </section>`
            : ''
        }
      </main>

      <footer class="home-footer">
        <p>No account · No cloud · Export JSON for backup</p>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-install" hidden>Install app</button>
      </footer>
    </div>
  `

  const installCleanup = setupInstallButton(root)

  root.querySelector('#btn-settings')?.addEventListener('click', () => navigate({ name: 'settings' }))

  root.querySelector('#btn-competitor-due')?.addEventListener('click', () =>
    navigate({ name: 'competitor' }),
  )

  root.querySelectorAll('[data-route]').forEach((el) => {
    el.addEventListener('click', () => {
      const route = (el as HTMLElement).dataset.route
      if (route === 'outliers') navigate({ name: 'research', kind: 'outlier' })
      if (route === 'trends') navigate({ name: 'research', kind: 'trend' })
      if (route === 'board') navigate({ name: 'board' })
      if (route === 'format') navigate({ name: 'format' })
      if (route === 'diagnostic') navigate({ name: 'diagnostic' })
      if (route === 'metrics') navigate({ name: 'metrics' })
    })
  })

  const statusEl = root.querySelector<HTMLElement>('#capture-status')

  const showStatus = (msg: string, error = false) => {
    if (!statusEl) return
    statusEl.textContent = msg
    statusEl.hidden = false
    statusEl.classList.toggle('error', error)
  }

  root.querySelector('#btn-save-idea')?.addEventListener('click', async () => {
    const title = root.querySelector<HTMLInputElement>('#idea-title')!.value.trim()
    const note = root.querySelector<HTMLTextAreaElement>('#idea-note')!.value.trim()
    if (!title) {
      showStatus('Add a title to save.', true)
      return
    }
    await createIdea(title, note)
    root.querySelector<HTMLInputElement>('#idea-title')!.value = ''
    root.querySelector<HTMLTextAreaElement>('#idea-note')!.value = ''
    showStatus('Idea saved.')
    await renderHome(root)
  })

  // Store cleanup on root for main.ts if needed - install cleanup is fine to leave
  void installCleanup
}
