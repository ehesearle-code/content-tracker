import { navigate } from '../router'
import type { DiagnosticStep } from '../types'

const STEP_CONTENT: Record<
  DiagnosticStep,
  {
    title: string
    body: string
    actions: { label: string; step: DiagnosticStep | 'home' | 'outliers' | 'trends' | 'format' | 'board' | 'metrics' }[]
  }
> = {
  start: {
    title: 'Views declining?',
    body: 'Before assuming something is broken, walk through what actually changed. Start with whether you recently tried something new.',
    actions: [
      { label: 'Yes — I tried something new', step: 'new-yes' },
      { label: 'No — same format, fewer views', step: 'new-no' },
    ],
  },
  'new-yes': {
    title: 'You tried something new',
    body: 'A format shift often causes a temporary dip. The question isn\'t whether views dropped — it\'s whether the new direction is worth the adjustment period.',
    actions: [
      { label: 'Stick it out', step: 'stick-out' },
      { label: 'Partially revert', step: 'partial-revert' },
    ],
  },
  'new-no': {
    title: 'Same format, fewer views',
    body: 'When you haven\'t changed anything, the likely culprit is audience fatigue — your core viewers have seen this shape of video before. This usually isn\'t a sign that something\'s broken. It\'s a signal to find a new angle.',
    actions: [
      { label: 'Check outlier log for angles', step: 'outliers' },
      { label: 'Check trend log for angles', step: 'trends' },
      { label: 'Back to start', step: 'start' },
    ],
  },
  'stick-out': {
    title: 'Stick it out',
    body: 'Give the new direction enough runway to find its audience. Set a clear checkpoint — e.g. 3 more videos — before re-evaluating. Note what you\'re testing so you can judge it fairly later.',
    actions: [
      { label: 'Open script board', step: 'board' },
      { label: 'Back to start', step: 'start' },
    ],
  },
  'partial-revert': {
    title: 'Partially revert',
    body: 'Keep what worked from the experiment and fold it back into your established format. You don\'t have to abandon the idea — blend the strongest element into what your audience already trusts.',
    actions: [
      { label: 'Review format reference', step: 'format' },
      { label: 'Back to start', step: 'start' },
    ],
  },
  fatigue: {
    title: 'Audience fatigue',
    body: 'Time to mine your research logs for fresh angles rather than tweaking thumbnails or titles on the same premise.',
    actions: [
      { label: 'Outlier log', step: 'outliers' },
      { label: 'Trend log', step: 'trends' },
    ],
  },
}

export async function renderDiagnostic(root: HTMLElement): Promise<void> {
  let step: DiagnosticStep = 'start'

  const render = () => {
    const content = STEP_CONTENT[step]

    root.innerHTML = `
      <div class="page diagnostic-page">
        <header class="topbar">
          <button type="button" class="btn btn-ghost btn-sm" id="btn-back">← Home</button>
          <h1 class="topbar-title">Views diagnostic</h1>
          <span class="topbar-spacer"></span>
        </header>

        <main class="diagnostic-panel">
          <h2>${content.title}</h2>
          <p>${content.body}</p>
          <div class="diagnostic-actions">
            ${content.actions
              .map(
                (a) =>
                  `<button type="button" class="btn ${a.step === 'start' ? 'btn-ghost' : 'btn-primary'} btn-block" data-step="${a.step}">${a.label}</button>`,
              )
              .join('')}
          </div>
        </main>
      </div>
    `

    root.querySelector('#btn-back')?.addEventListener('click', () => navigate({ name: 'home' }))

    root.querySelectorAll('[data-step]').forEach((el) => {
      el.addEventListener('click', () => {
        const target = (el as HTMLElement).dataset.step
        if (target === 'home') {
          navigate({ name: 'home' })
          return
        }
        if (target === 'outliers') {
          navigate({ name: 'research', kind: 'outlier' })
          return
        }
        if (target === 'trends') {
          navigate({ name: 'research', kind: 'trend' })
          return
        }
        if (target === 'format') {
          navigate({ name: 'format' })
          return
        }
        if (target === 'board') {
          navigate({ name: 'board' })
          return
        }
        if (target === 'metrics') {
          navigate({ name: 'metrics' })
          return
        }
        step = target as DiagnosticStep
        render()
      })
    })
  }

  render()
}
