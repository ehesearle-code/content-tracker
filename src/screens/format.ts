import { getSettings, saveSettings } from '../db'
import { navigate } from '../router'

export async function renderFormat(root: HTMLElement): Promise<void> {
  const settings = await getSettings()

  root.innerHTML = `
    <div class="page format-page">
      <header class="topbar">
        <button type="button" class="btn btn-ghost btn-sm" id="btn-back">← Home</button>
        <h1 class="topbar-title">Format reference</h1>
        <span class="topbar-spacer"></span>
      </header>

      <main class="main-content">
        <p class="hint-text" style="margin-bottom: 0.75rem">
          Your single source of truth for what "on format" means — six-beat structure, hook style, brand palette, repeatable elements.
        </p>
        <textarea
          class="textarea format-editor"
          id="format-content"
          placeholder="Define your format here…

Example beats:
1. Hook — ...
2. Setup — ...
3. ...

Hook style: ...
Brand palette: Onyx #0F0F0F, Champagne #C5A059
"
        ></textarea>
        <button type="button" class="btn btn-primary btn-block" id="btn-save" style="margin-top: 0.75rem">Save</button>
        <p class="status-text" id="status" hidden></p>
      </main>
    </div>
  `

  // Fix textarea content - innerHTML approach breaks for textarea, need different approach
  const textarea = root.querySelector<HTMLTextAreaElement>('#format-content')
  if (textarea) textarea.value = settings.formatReference

  root.querySelector('#btn-back')?.addEventListener('click', () => navigate({ name: 'home' }))

  const statusEl = root.querySelector<HTMLElement>('#status')
  root.querySelector('#btn-save')?.addEventListener('click', async () => {
    const content = root.querySelector<HTMLTextAreaElement>('#format-content')!.value
    const updated = await getSettings()
    updated.formatReference = content
    await saveSettings(updated)
    if (statusEl) {
      statusEl.textContent = 'Format reference saved.'
      statusEl.hidden = false
      statusEl.classList.remove('error')
    }
  })
}
