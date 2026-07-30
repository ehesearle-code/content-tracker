import {
  createResearch,
  deleteResearch,
  listResearch,
  saveResearch,
} from '../db'
import { navigate } from '../router'
import type { ResearchFilter, ResearchKind } from '../types'
import { escapeAttr, formatDate } from '../utils'

const OUTLIER_LABELS = {
  title: 'Video title',
  channel: 'Channel',
  typicalRange: 'Channel\'s normal view range',
  actualScale: 'This video\'s actual views',
  notes: 'What caused it?',
  adaptation: 'My adaptation',
  adaptationHint: 'Adapt the underlying reason it worked into your niche — don\'t copy outright.',
}

const TREND_LABELS = {
  title: 'Trend name',
  channel: 'Source / context',
  typicalRange: 'Typical scale / reach',
  actualScale: 'Current scale / momentum',
  notes: 'What\'s driving this?',
  adaptation: 'How does this narrow into my niche?',
  adaptationHint: 'Turn a broad trend into something specific for your audience.',
}

export async function renderResearch(root: HTMLElement, kind: ResearchKind): Promise<void> {
  let filter: ResearchFilter = 'all'
  let showForm = false
  let editingId: string | null = null

  const labels = kind === 'outlier' ? OUTLIER_LABELS : TREND_LABELS
  const pageTitle = kind === 'outlier' ? 'Outlier log' : 'Trend log'

  const render = async () => {
    const entries = await listResearch(kind)
    const filtered = entries.filter((e) => {
      if (filter === 'has-adaptation') return e.adaptation.trim().length > 0
      if (filter === 'no-adaptation') return e.adaptation.trim().length === 0
      return true
    })

    const editing = editingId ? entries.find((e) => e.id === editingId) : null

    root.innerHTML = `
      <div class="page research-page">
        <header class="topbar">
          <button type="button" class="btn btn-ghost btn-sm" id="btn-back">← Home</button>
          <h1 class="topbar-title">${pageTitle}</h1>
          <span class="topbar-spacer"></span>
        </header>

        <nav class="tab-bar">
          <button type="button" class="tab ${kind === 'outlier' ? 'active' : ''}" id="tab-outliers">Outliers</button>
          <button type="button" class="tab ${kind === 'trend' ? 'active' : ''}" id="tab-trends">Trends</button>
        </nav>

        <div class="filter-row">
          <button type="button" class="chip ${filter === 'all' ? 'active' : ''}" data-filter="all">All</button>
          <button type="button" class="chip ${filter === 'has-adaptation' ? 'active' : ''}" data-filter="has-adaptation">Has adaptation</button>
          <button type="button" class="chip ${filter === 'no-adaptation' ? 'active' : ''}" data-filter="no-adaptation">No adaptation yet</button>
        </div>

        <main class="main-content">
          <button type="button" class="btn btn-primary btn-block" id="btn-toggle-form">
            ${showForm || editing ? 'Close form' : `Add ${kind === 'outlier' ? 'outlier' : 'trend'}`}
          </button>

          ${
            showForm || editing
              ? `<form class="entry-form" id="entry-form">
            <h2>${editing ? 'Edit entry' : 'New entry'}</h2>
            <div class="field">
              <label>${labels.title}</label>
              <input class="input" id="f-title" type="text" value="${escapeAttr(editing?.title ?? '')}" maxlength="200" required />
            </div>
            <div class="field">
              <label>${labels.channel}</label>
              <input class="input" id="f-channel" type="text" value="${escapeAttr(editing?.channel ?? '')}" maxlength="120" />
            </div>
            <div class="field">
              <label>${labels.typicalRange}</label>
              <input class="input" id="f-typical" type="text" value="${escapeAttr(editing?.typicalRange ?? '')}" maxlength="120" placeholder="e.g. 50K–80K" />
            </div>
            <div class="field">
              <label>${labels.actualScale}</label>
              <input class="input" id="f-actual" type="text" value="${escapeAttr(editing?.actualScale ?? '')}" maxlength="120" placeholder="e.g. 2.1M" />
            </div>
            <div class="field">
              <label>${labels.notes}</label>
              <textarea class="textarea" id="f-notes" rows="3" maxlength="2000">${escapeAttr(editing?.notes ?? '')}</textarea>
            </div>
            <div class="field">
              <label>${labels.adaptation}</label>
              <p class="hint-text">${labels.adaptationHint}</p>
              <textarea class="textarea" id="f-adaptation" rows="3" maxlength="2000">${escapeAttr(editing?.adaptation ?? '')}</textarea>
            </div>
            <button type="submit" class="btn btn-primary btn-block">Save</button>
          </form>`
              : ''
          }

          ${
            filtered.length === 0
              ? `<div class="empty-state">
            <h2>No entries yet</h2>
            <p>Log ${kind === 'outlier' ? 'videos that broke the pattern' : 'zeitgeist shifts'} and how you'd adapt them.</p>
          </div>`
              : filtered
                  .map(
                    (entry) => `
            <article class="entry-card">
              <h3>${escapeAttr(entry.title)}</h3>
              <p class="entry-meta">${escapeAttr(entry.channel)} · ${formatDate(entry.createdAt)}</p>
              <p class="entry-body">
                <strong>Typical:</strong> ${escapeAttr(entry.typicalRange || '—')} ·
                <strong>Actual:</strong> ${escapeAttr(entry.actualScale || '—')}
              </p>
              ${entry.notes ? `<p class="entry-body">${escapeAttr(entry.notes)}</p>` : ''}
              ${
                entry.adaptation
                  ? `<div class="entry-section">
                <h4>${labels.adaptation}</h4>
                <p class="entry-body">${escapeAttr(entry.adaptation)}</p>
              </div>`
                  : ''
              }
              <div class="entry-actions">
                <button type="button" class="btn btn-ghost btn-sm" data-edit="${entry.id}">Edit</button>
                <button type="button" class="btn btn-danger-ghost btn-sm" data-delete="${entry.id}">Delete</button>
              </div>
            </article>
          `,
                  )
                  .join('')
          }
        </main>
      </div>
    `

    root.querySelector('#btn-back')?.addEventListener('click', () => navigate({ name: 'home' }))
    root.querySelector('#tab-outliers')?.addEventListener('click', () =>
      navigate({ name: 'research', kind: 'outlier' }),
    )
    root.querySelector('#tab-trends')?.addEventListener('click', () =>
      navigate({ name: 'research', kind: 'trend' }),
    )

    root.querySelectorAll('[data-filter]').forEach((el) => {
      el.addEventListener('click', () => {
        filter = (el as HTMLElement).dataset.filter as ResearchFilter
        void render()
      })
    })

    root.querySelector('#btn-toggle-form')?.addEventListener('click', () => {
      if (editingId) {
        editingId = null
        showForm = false
      } else {
        showForm = !showForm
      }
      void render()
    })

    root.querySelectorAll('[data-edit]').forEach((el) => {
      el.addEventListener('click', () => {
        editingId = (el as HTMLElement).dataset.edit ?? null
        showForm = false
        void render()
      })
    })

    root.querySelectorAll('[data-delete]').forEach((el) => {
      el.addEventListener('click', async () => {
        const id = (el as HTMLElement).dataset.delete
        if (!id || !confirm('Delete this entry?')) return
        await deleteResearch(id)
        if (editingId === id) editingId = null
        void render()
      })
    })

    const form = root.querySelector<HTMLFormElement>('#entry-form')
    form?.addEventListener('submit', async (e) => {
      e.preventDefault()
      const title = root.querySelector<HTMLInputElement>('#f-title')!.value.trim()
      if (!title) return

      const fields = {
        title,
        channel: root.querySelector<HTMLInputElement>('#f-channel')!.value.trim(),
        typicalRange: root.querySelector<HTMLInputElement>('#f-typical')!.value.trim(),
        actualScale: root.querySelector<HTMLInputElement>('#f-actual')!.value.trim(),
        notes: root.querySelector<HTMLTextAreaElement>('#f-notes')!.value.trim(),
        adaptation: root.querySelector<HTMLTextAreaElement>('#f-adaptation')!.value.trim(),
      }

      if (editing) {
        await saveResearch({ ...editing, ...fields })
        editingId = null
      } else {
        await createResearch(kind, fields)
        showForm = false
      }
      void render()
    })
  }

  await render()
}
