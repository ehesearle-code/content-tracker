import { listIdeas, updateIdeaColumn, updateShortsCheck } from '../db'
import { navigate } from '../router'
import {
  BOARD_COLUMNS,
  BOARD_COLUMN_LABELS,
  type BoardColumn,
  type ShortsBeatCheck,
} from '../types'
import { escapeAttr, SHORTS_BEAT_KEYS, SHORTS_BEAT_LABELS } from '../utils'

export async function renderBoard(root: HTMLElement): Promise<void> {
  let expandedId: string | null = null

  const render = async () => {
    const ideas = await listIdeas()

    const columnHtml = BOARD_COLUMNS.map((col) => {
      const cards = ideas.filter((i) => i.boardColumn === col)
      return `
        <div class="kanban-col">
          <div class="kanban-col-header">${BOARD_COLUMN_LABELS[col]} (${cards.length})</div>
          ${cards
            .map((idea) => {
              const expanded = expandedId === idea.id
              const beats = SHORTS_BEAT_KEYS.map((key, idx) => {
                const checked = idea.shortsClippability[key]
                return `
                  <label class="check-row">
                    <input type="checkbox" data-beat="${key}" data-idea="${idea.id}" ${checked ? 'checked' : ''} />
                    <span>${SHORTS_BEAT_LABELS[idx]}: self-contained setup & payoff (~1 min)</span>
                  </label>
                `
              }).join('')

              const prevCol = BOARD_COLUMNS[BOARD_COLUMNS.indexOf(col) - 1]
              const nextCol = BOARD_COLUMNS[BOARD_COLUMNS.indexOf(col) + 1]

              return `
                <div class="kanban-card ${expanded ? 'expanded' : ''}" data-card="${idea.id}">
                  <h4>${escapeAttr(idea.title)}</h4>
                  ${idea.note ? `<p>${escapeAttr(idea.note)}</p>` : ''}
                  <div class="kanban-card-actions">
                    <button type="button" class="btn btn-ghost btn-sm" data-expand="${idea.id}">
                      ${expanded ? 'Collapse' : 'Shorts checklist'}
                    </button>
                    ${prevCol ? `<button type="button" class="btn btn-ghost btn-sm" data-move="${idea.id}" data-col="${prevCol}">←</button>` : ''}
                    ${nextCol ? `<button type="button" class="btn btn-ghost btn-sm" data-move="${idea.id}" data-col="${nextCol}">→</button>` : ''}
                  </div>
                  ${
                    expanded
                      ? `<div class="shorts-checklist">
                    <h5>Shorts clippability — decide before filming</h5>
                    ${beats}
                  </div>`
                      : ''
                  }
                </div>
              `
            })
            .join('')}
        </div>
      `
    }).join('')

    root.innerHTML = `
      <div class="page board-page">
        <header class="topbar">
          <button type="button" class="btn btn-ghost btn-sm" id="btn-back">← Home</button>
          <h1 class="topbar-title">Script board</h1>
          <span class="topbar-spacer"></span>
        </header>

        <main class="main-content" style="padding-top: 0.75rem">
          <p class="hint-text" style="margin-bottom: 0.75rem">
            Ideas from your inbox flow through Idea → Scripting → Filmed → Edited → Posted. Expand a card in Scripting to check shorts clippability per beat.
          </p>
          ${
            ideas.length === 0
              ? `<div class="empty-state">
            <h2>No ideas yet</h2>
            <p>Capture ideas on the home screen — they'll appear here in the Idea column.</p>
          </div>`
              : `<div class="kanban">${columnHtml}</div>`
          }
        </main>
      </div>
    `

    root.querySelector('#btn-back')?.addEventListener('click', () => navigate({ name: 'home' }))

    root.querySelectorAll('[data-expand]').forEach((el) => {
      el.addEventListener('click', () => {
        const id = (el as HTMLElement).dataset.expand
        expandedId = expandedId === id ? null : (id ?? null)
        void render()
      })
    })

    root.querySelectorAll('[data-move]').forEach((el) => {
      el.addEventListener('click', async () => {
        const id = (el as HTMLElement).dataset.move
        const col = (el as HTMLElement).dataset.col as BoardColumn
        if (!id || !col) return
        await updateIdeaColumn(id, col)
        void render()
      })
    })

    root.querySelectorAll('[data-beat]').forEach((el) => {
      el.addEventListener('change', async () => {
        const input = el as HTMLInputElement
        const ideaId = input.dataset.idea
        const beatKey = input.dataset.beat as keyof ShortsBeatCheck
        if (!ideaId || !beatKey) return

        const ideasList = await listIdeas()
        const idea = ideasList.find((i) => i.id === ideaId)
        if (!idea) return

        const updated: ShortsBeatCheck = { ...idea.shortsClippability, [beatKey]: input.checked }
        await updateShortsCheck(ideaId, updated)
      })
    })
  }

  await render()
}
