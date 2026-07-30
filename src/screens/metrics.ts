import { navigate } from '../router'

export async function renderMetrics(root: HTMLElement): Promise<void> {
  root.innerHTML = `
    <div class="page metrics-page">
      <header class="topbar">
        <button type="button" class="btn btn-ghost btn-sm" id="btn-back">← Home</button>
        <h1 class="topbar-title">Metrics guide</h1>
        <span class="topbar-spacer"></span>
      </header>

      <main class="main-content">
        <p class="hint-text" style="margin-bottom: 1rem">
          Glance at this before deciding what to optimize on a given video. No live data — just the mapping between goals and metrics.
        </p>

        <div class="metrics-grid">
          <article class="metric-card">
            <h3>Growing reach</h3>
            <p>Optimize for <strong>views</strong>. New eyes discovering your content — breadth over depth.</p>
          </article>
          <article class="metric-card">
            <h3>Deepening the relationship</h3>
            <p>Optimize for <strong>watch time</strong> and <strong>retention</strong>. Existing viewers staying longer and coming back.</p>
          </article>
          <article class="metric-card">
            <h3>Broad audience, real connection</h3>
            <p>Optimize for <strong>subscribers</strong>. People who want more of what you make, not just one viral hit.</p>
          </article>
          <article class="metric-card">
            <h3>Selling ad space reliably</h3>
            <p>Optimize for <strong>view consistency</strong>. Predictable inventory matters more than occasional spikes.</p>
          </article>
        </div>
      </main>
    </div>
  `

  root.querySelector('#btn-back')?.addEventListener('click', () => navigate({ name: 'home' }))
}
