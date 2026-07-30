const INSTALLED_KEY = 'content-strategy-pwa-installed'
const INSTALL_CHANGED = 'content-strategy-install-changed'

let deferredPrompt: BeforeInstallPromptEvent | null = null
let installSuppressed = false

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

function notifyInstallChanged(): void {
  document.dispatchEvent(new CustomEvent(INSTALL_CHANGED))
}

export function isAppInstalled(): boolean {
  if (installSuppressed) return true
  if (localStorage.getItem(INSTALLED_KEY) === '1') return true
  if (window.matchMedia('(display-mode: standalone)').matches) return true
  if (window.matchMedia('(display-mode: minimal-ui)').matches) return true
  if (window.matchMedia('(display-mode: fullscreen)').matches) return true
  if ((navigator as Navigator & { standalone?: boolean }).standalone === true) return true
  return false
}

export function canShowInstallButton(): boolean {
  return !isAppInstalled() && deferredPrompt !== null
}

function markInstalled(): void {
  installSuppressed = true
  deferredPrompt = null
  localStorage.setItem(INSTALLED_KEY, '1')
  notifyInstallChanged()
}

async function detectInstalledRelatedApps(): Promise<void> {
  if (!('getInstalledRelatedApps' in navigator)) return
  try {
    const apps = await (navigator as Navigator & { getInstalledRelatedApps: () => Promise<unknown[]> }).getInstalledRelatedApps()
    if (apps.length > 0) markInstalled()
  } catch {
    // Unsupported or blocked — ignore.
  }
}

export function captureInstallPrompt(): void {
  if (isAppInstalled()) {
    installSuppressed = true
    localStorage.setItem(INSTALLED_KEY, '1')
  }

  void detectInstalledRelatedApps()

  window.addEventListener('beforeinstallprompt', (e) => {
    if (isAppInstalled()) return
    e.preventDefault()
    deferredPrompt = e as BeforeInstallPromptEvent
    notifyInstallChanged()
  })

  window.addEventListener('appinstalled', () => {
    markInstalled()
  })
}

export function setupInstallButton(root: HTMLElement, selector = '#btn-install'): () => void {
  const btn = root.querySelector<HTMLButtonElement>(selector)
  if (!btn) return () => {}

  const sync = () => {
    btn.hidden = !canShowInstallButton()
  }

  sync()

  const onUpdate = () => sync()
  document.addEventListener(INSTALL_CHANGED, onUpdate)

  btn.addEventListener('click', async () => {
    if (!deferredPrompt || isAppInstalled()) return
    await deferredPrompt.prompt()
    const choice = await deferredPrompt.userChoice
    deferredPrompt = null
    if (choice.outcome === 'accepted') {
      markInstalled()
    } else {
      notifyInstallChanged()
    }
  })

  return () => {
    document.removeEventListener(INSTALL_CHANGED, onUpdate)
  }
}
