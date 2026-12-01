import type { VocabChunk, ProgressState } from '../types';

export interface ReviewHandlers {
  onRate: (id: string, ok: boolean) => void;
  onNext: () => void;
}

export function renderReview(
  root: HTMLElement,
  opts: {
    chunks: VocabChunk[];
    progress: ProgressState;
    current: VocabChunk | null;
    revealed: boolean;
    handlers: ReviewHandlers & { onReveal: () => void; onPickMonth: (m: number | 'all') => void };
    monthFilter: number | 'all';
  },
): void {
  const { chunks, current, revealed, handlers, monthFilter, progress } = opts;
  const dueCount = chunks.filter((c) => isDue(progress, c.id)).length;

  const monthBtns = [1, 2, 3]
    .map(
      (m) =>
        `<button type="button" class="btn btn-ghost" data-month="${m}" ${monthFilter === m ? 'aria-current="true"' : ''}>Month ${m}</button>`,
    )
    .join('');

  if (!current) {
    root.innerHTML = `
      <h2>复习</h2>
      <p class="muted">间隔复习口语块 · 今日待复习 ${dueCount} / 本池 ${chunks.length}</p>
      <div class="btn-row" style="margin-bottom:1rem">
        <button type="button" class="btn btn-ghost" data-month="all" ${monthFilter === 'all' ? 'aria-current="true"' : ''}>全部</button>
        ${monthBtns}
      </div>
      <div class="empty"><p>本池暂无词块，或课程 vocab 未加载。</p></div>
    `;
    bindMonth(root, handlers);
    return;
  }

  root.innerHTML = `
    <h2>复习</h2>
    <p class="muted">看到英文 → 心里说出中文与用法 → 翻开对照 · 今日待复习约 ${dueCount}</p>
    <div class="btn-row" style="margin-bottom:1rem">
      <button type="button" class="btn btn-ghost" data-month="all" ${monthFilter === 'all' ? 'aria-current="true"' : ''}>全部</button>
      ${monthBtns}
    </div>
    <div class="section review-card">
      <div class="phrase-en" style="font-size:1.35rem">${escapeHtml(current.en)}</div>
      ${
        revealed
          ? `<div class="phrase-zh" style="margin-top:0.75rem">${escapeHtml(current.zh)}</div>
             <div class="muted" style="margin-top:0.35rem">${(current.tags ?? []).map(escapeHtml).join(' · ')}</div>`
          : `<p class="muted" style="margin-top:0.75rem">先说出来，再翻开。</p>`
      }
    </div>
    <div class="btn-row">
      ${
        revealed
          ? `<button type="button" class="btn btn-ghost" id="rate-again">还陌生</button>
             <button type="button" class="btn btn-primary" id="rate-good">记住了</button>`
          : `<button type="button" class="btn btn-primary" id="reveal">翻开</button>`
      }
    </div>
  `;

  bindMonth(root, handlers);
  root.querySelector('#reveal')?.addEventListener('click', () => handlers.onReveal());
  root.querySelector('#rate-again')?.addEventListener('click', () => handlers.onRate(current.id, false));
  root.querySelector('#rate-good')?.addEventListener('click', () => handlers.onRate(current.id, true));
}

export function isDue(progress: ProgressState, id: string): boolean {
  const due = progress.reviewDue?.[id];
  if (!due) return true;
  return due <= new Date().toISOString().slice(0, 10);
}

export function pickNext(
  chunks: VocabChunk[],
  progress: ProgressState,
  preferDue = true,
): VocabChunk | null {
  if (!chunks.length) return null;
  const due = chunks.filter((c) => isDue(progress, c.id));
  const pool = preferDue && due.length ? due : chunks;
  return pool[Math.floor(Math.random() * pool.length)] ?? null;
}

function bindMonth(
  root: HTMLElement,
  handlers: { onPickMonth: (m: number | 'all') => void },
): void {
  root.querySelectorAll<HTMLButtonElement>('[data-month]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const v = btn.dataset.month;
      if (v === 'all') handlers.onPickMonth('all');
      else handlers.onPickMonth(Number(v));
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
