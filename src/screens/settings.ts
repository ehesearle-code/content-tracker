import { exportBackup, getSettings, importBackup, saveSettings } from '../db'
import { isAppInstalled, setupInstallButton } from '../install'
import { navigate } from '../router'
import type { BackupPayload } from '../types'
import { escapeAttr } from '../utils'

export async function renderSettings(root: HTMLElement): Promise<void> {
  const settings = await getSettings()

  root.innerHTML = `
    <div class="page settings-page">
      <header class="topbar">
        <button type="button" class="btn btn-ghost btn-sm" id="btn-back">← Home</button>
        <h1 class="topbar-title">Settings</h1>
        <span class="topbar-spacer"></span>
      </header>

      <main class="main-content">
        <section class="settings-section">
          <h2>Competitor channels</h2>
          <p class="hint-text">Name 2–3 channels for recurring competitor checks. A badge appears on home when a check is due.</p>
          <div class="label-grid">
            <input class="input" id="ch-1" value="${escapeAttr(settings.competitorChannels[0])}" maxlength="80" placeholder="Channel 1" />
            <input class="input" id="ch-2" value="${escapeAttr(settings.competitorChannels[1])}" maxlength="80" placeholder="Channel 2" />
            <input class="input" id="ch-3" value="${escapeAttr(settings.competitorChannels[2])}" maxlength="80" placeholder="Channel 3" />
          </div>
          <div class="field" style="margin-top: 0.65rem">
            <label for="check-interval">Check every (days)</label>
            <input class="input" id="check-interval" type="number" min="1" max="90" value="${settings.competitorCheckIntervalDays}" />
          </div>
          <button type="button" class="btn btn-primary btn-block" id="btn-save-channels" style="margin-top: 0.65rem">Save competitor settings</button>
        </section>

        <section class="settings-section">
          <h2>Backup &amp; restore</h2>
          <p class="hint-text">Export everything — ideas, logs, board, format reference — to a JSON file. Local-only storage means this is your actual backup.</p>
          <div class="settings-actions">
            <button type="button" class="btn btn-ghost btn-block" id="btn-export">Export backup</button>
            <label class="btn btn-ghost btn-block import-label">
              Import backup
              <input type="file" id="import-file" accept="application/json,.json" hidden />
            </label>
          </div>
          <p class="status-text" id="backup-status" hidden></p>
        </section>

        ${
          isAppInstalled()
            ? ''
            : `<section class="settings-section">
          <h2>Install</h2>
          <p class="hint-text">Add Content Strategy Tracker to your home screen for the full app experience.</p>
          <button type="button" class="btn btn-ghost btn-block" id="btn-install" hidden>Install app</button>
        </section>`
        }
      </main>
    </div>
  `

  setupInstallButton(root)

  const showStatus = (msg: string, error = false) => {
    const el = root.querySelector<HTMLElement>('#backup-status')
    if (!el) return
    el.textContent = msg
    el.hidden = false
    el.classList.toggle('error', error)
  }

  root.querySelector('#btn-back')?.addEventListener('click', () => navigate({ name: 'home' }))

  root.querySelector('#btn-save-channels')?.addEventListener('click', async () => {
    const updated = await getSettings()
    updated.competitorChannels = [
      root.querySelector<HTMLInputElement>('#ch-1')!.value.trim(),
      root.querySelector<HTMLInputElement>('#ch-2')!.value.trim(),
      root.querySelector<HTMLInputElement>('#ch-3')!.value.trim(),
    ]
    const days = parseInt(root.querySelector<HTMLInputElement>('#check-interval')!.value, 10)
    updated.competitorCheckIntervalDays = Math.min(90, Math.max(1, days || 14))
    await saveSettings(updated)
    showStatus('Competitor settings saved.')
  })

  root.querySelector('#btn-export')?.addEventListener('click', async () => {
    try {
      const payload = await exportBackup()
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `content-strategy-backup-${new Date().toISOString().slice(0, 10)}.json`
      a.click()
      URL.revokeObjectURL(url)
      showStatus('Backup downloaded.')
    } catch {
      showStatus('Export failed.', true)
    }
  })

  root.querySelector('#import-file')?.addEventListener('change', async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      const payload = JSON.parse(text) as BackupPayload
      if (payload.version !== 1 || !Array.isArray(payload.ideas) || !Array.isArray(payload.research) || !payload.settings) {
        throw new Error('Invalid backup file')
      }
      if (!confirm('Import will replace all your data. Continue?')) return
      await importBackup(payload)
      showStatus('Backup imported successfully.')
    } catch {
      showStatus('Import failed. Check the file format.', true)
    }
    ;(e.target as HTMLInputElement).value = ''
  })
}
