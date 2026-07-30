import { completeCompetitorCheck, getSettings } from '../db'
import { navigate } from '../router'
import { escapeAttr } from '../utils'

export async function renderCompetitor(root: HTMLElement): Promise<void> {
  const settings = await getSettings()
  const channels = settings.competitorChannels.filter(Boolean)

  root.innerHTML = `
    <div class="page competitor-page">
      <header class="topbar">
        <button type="button" class="btn btn-ghost btn-sm" id="btn-back">← Home</button>
        <h1 class="topbar-title">Competitor check</h1>
        <span class="topbar-spacer"></span>
      </header>

      <main class="main-content">
        <p class="hint-text" style="margin-bottom: 1rem">
          Review ${channels.length > 0 ? escapeAttr(channels.join(', ')) : 'your competitor channels'} and log anything worth capturing.
        </p>

        <section class="checklist-section">
          <h3>Checklist</h3>
          <ul>
            <li>What's their most recent outlier?</li>
            <li>What format changes have they made?</li>
            <li>Anything worth logging into the outlier or trend log?</li>
          </ul>
        </section>

        ${
          channels.length > 0
            ? channels
                .map(
                  (ch) => `
            <section class="checklist-section">
              <h3>${escapeAttr(ch)}</h3>
              <ul>
                <li>Recent outlier: note title, views, and why it worked</li>
                <li>Format shifts since last check</li>
                <li>Adaptation idea for your niche</li>
              </ul>
            </section>
          `,
                )
                .join('')
            : `<p class="hint-text">Add competitor channel names in Settings to personalize this checklist.</p>`
        }

        <div class="settings-actions" style="margin-top: 1rem">
          <button type="button" class="btn btn-ghost btn-block" id="btn-outliers">Log to outlier log</button>
          <button type="button" class="btn btn-ghost btn-block" id="btn-trends">Log to trend log</button>
          <button type="button" class="btn btn-primary btn-block" id="btn-complete">Mark check complete</button>
        </div>
      </main>
    </div>
  `

  root.querySelector('#btn-back')?.addEventListener('click', () => navigate({ name: 'home' }))
  root.querySelector('#btn-outliers')?.addEventListener('click', () =>
    navigate({ name: 'research', kind: 'outlier' }),
  )
  root.querySelector('#btn-trends')?.addEventListener('click', () =>
    navigate({ name: 'research', kind: 'trend' }),
  )
  root.querySelector('#btn-complete')?.addEventListener('click', async () => {
    await completeCompetitorCheck()
    navigate({ name: 'home' })
  })
}
