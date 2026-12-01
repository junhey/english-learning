import type { MilestonesData, ProgressState } from '../types';
import { TOTAL_DAYS } from '../progress';

export interface ProgressHandlers {
  onToggleMilestone: (id: string) => void;
}

export function renderProgress(
  root: HTMLElement,
  opts: {
    progress: ProgressState;
    milestones: MilestonesData | null;
    handlers: ProgressHandlers;
  },
): void {
  const { progress, milestones, handlers } = opts;
  const done = progress.completedDayIds.length;

  const milestoneItems =
    milestones?.months
      .map((m) => {
        const checked = progress.checkedMilestones.includes(m.id) ? 'checked' : '';
        return `
          <li>
            <input type="checkbox" data-ms="${escapeHtml(m.id)}" ${checked} />
            <div>
              <strong>M${m.month} · ${escapeHtml(m.title)}</strong>
              <div class="muted">${escapeHtml(m.criteria)}</div>
            </div>
          </li>`;
      })
      .join('') ?? `<li class="muted">里程碑数据未加载（milestones.json）。</li>`;

  root.innerHTML = `
    <h2>进度</h2>
    <p class="muted">本地保存于 localStorage · <code>feynman-speak-progress</code></p>

    <div class="stat-row">
      <div class="stat">
        <div class="stat-value">${done}<span style="font-size:1rem;color:var(--slate-soft)"> / ${TOTAL_DAYS}</span></div>
        <div class="stat-label">已完成日课</div>
      </div>
      <div class="stat">
        <div class="stat-value">${progress.streak}</div>
        <div class="stat-label">连续天数</div>
      </div>
    </div>

    <div class="section">
      <h3>三月里程碑</h3>
      <ul class="milestone-list">${milestoneItems}</ul>
    </div>

    ${
      Object.keys(progress.lastFeynmanNotes).length
        ? `<div class="section">
            <h3>最近费曼缺口</h3>
            <ul class="phrase-list">
              ${Object.entries(progress.lastFeynmanNotes)
                .slice(-5)
                .reverse()
                .map(
                  ([id, n]) =>
                    `<li><div class="phrase-en">${escapeHtml(id)}</div><div class="phrase-zh">${escapeHtml(n.gapNotes?.trim() || '（无缺口笔记）')}</div></li>`,
                )
                .join('')}
            </ul>
          </div>`
        : ''
    }
  `;

  root.querySelectorAll<HTMLInputElement>('input[data-ms]').forEach((el) => {
    el.addEventListener('change', () => {
      const id = el.dataset.ms;
      if (id) handlers.onToggleMilestone(id);
    });
  });
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
