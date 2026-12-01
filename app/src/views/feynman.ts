import type { DayLesson, FeynmanNotes, ProgressState } from '../types';

export type FeynmanStep = 'bound' | 'teach' | 'gap' | 'rebuild';

export interface FeynmanHandlers {
  onStep: (step: FeynmanStep) => void;
  onSave: (notes: FeynmanNotes, markComplete: boolean) => void;
  onBackToday: () => void;
}

const STEPS: { id: FeynmanStep; label: string }[] = [
  { id: 'bound', label: '1 定界' },
  { id: 'teach', label: '2 外化' },
  { id: 'gap', label: '3 诊断' },
  { id: 'rebuild', label: '4 重构' },
];

export function renderFeynman(
  root: HTMLElement,
  opts: {
    day: DayLesson | null;
    progress: ProgressState;
    step: FeynmanStep;
    handlers: FeynmanHandlers;
  },
): void {
  const { day, progress, step, handlers } = opts;

  if (!day) {
    root.innerHTML = `
      <h2>费曼练习</h2>
      <div class="empty">
        <p>请先在「今日课」选择一课。</p>
        <div class="btn-row">
          <button type="button" class="btn btn-ghost" id="back-today">返回今日课</button>
        </div>
      </div>
    `;
    root.querySelector('#back-today')?.addEventListener('click', () => handlers.onBackToday());
    return;
  }

  const notes = progress.lastFeynmanNotes[day.id] ?? {};
  const stepNav = STEPS.map(
    (s) =>
      `<button type="button" data-step="${s.id}" ${s.id === step ? 'aria-current="step"' : ''}>${s.label}</button>`,
  ).join('');

  let body = '';
  if (step === 'bound') {
    body = `
      <h3>Bound · 定界</h3>
      <p>${escapeHtml(day.feynman.bound)}</p>
      <p class="muted">今天只盯这一件事，讲清即可。</p>
      <div class="btn-row">
        <button type="button" class="btn btn-primary" id="next-teach">下一步：外化</button>
      </div>
    `;
  } else if (step === 'teach') {
    body = `
      <h3>Teach · 外化</h3>
      <p>${escapeHtml(day.feynman.teachPrompt)}</p>
      <label style="margin-top:0.75rem">用简单英语写下来
        <textarea id="teach-text" placeholder="Pretend you're teaching a 12-year-old…">${escapeHtml(notes.teach ?? '')}</textarea>
      </label>
      ${
        notes.teach?.trim()
          ? `<div class="model-box"><strong>示范讲解</strong>${escapeHtml(day.feynman.modelExplain)}</div>`
          : `<p class="muted">提交外化内容后，会显示示范讲解对照。</p>`
      }
      <div class="btn-row">
        <button type="button" class="btn btn-primary" id="submit-teach">提交并看示范</button>
        <button type="button" class="btn btn-ghost" id="next-gap">下一步：诊断</button>
      </div>
    `;
  } else if (step === 'gap') {
    const checks = day.feynman.gapChecklist
      .map((item, i) => {
        const checked = notes.gapChecked?.[i] ? 'checked' : '';
        return `<li><input type="checkbox" data-gap="${i}" ${checked} /><span>${escapeHtml(item)}</span></li>`;
      })
      .join('');
    body = `
      <h3>Gap · 诊断</h3>
      <p class="muted">对照 checklist，标出卡住的一点，并写下缺口笔记。</p>
      <ul class="checklist">${checks}</ul>
      <label>缺口笔记
        <textarea id="gap-notes" placeholder="哪里卡住？缺哪个词/结构？">${escapeHtml(notes.gapNotes ?? '')}</textarea>
      </label>
      <div class="btn-row">
        <button type="button" class="btn btn-primary" id="save-gap">保存诊断</button>
        <button type="button" class="btn btn-ghost" id="next-rebuild">下一步：重构</button>
      </div>
    `;
  } else {
    body = `
      <h3>Rebuild · 重构</h3>
      <p>${escapeHtml(day.feynman.rebuildPrompt)}</p>
      <label style="margin-top:0.75rem">换情境再讲一遍
        <textarea id="rebuild-text" placeholder="Same idea, new situation…">${escapeHtml(notes.rebuild ?? '')}</textarea>
      </label>
      <div class="btn-row">
        <button type="button" class="btn btn-primary" id="save-all">保存并完成本日</button>
        <button type="button" class="btn btn-ghost" id="back-today">返回今日课</button>
      </div>
    `;
  }

  root.innerHTML = `
    <h2>费曼练习</h2>
    <p class="muted">${escapeHtml(day.id)} · ${escapeHtml(day.title)}</p>
    <div class="step-nav">${stepNav}</div>
    <div class="section">${body}</div>
  `;

  root.querySelectorAll<HTMLButtonElement>('.step-nav button').forEach((btn) => {
    btn.addEventListener('click', () => handlers.onStep(btn.dataset.step as FeynmanStep));
  });

  root.querySelector('#next-teach')?.addEventListener('click', () => handlers.onStep('teach'));
  root.querySelector('#next-gap')?.addEventListener('click', () => handlers.onStep('gap'));
  root.querySelector('#next-rebuild')?.addEventListener('click', () => {
    persistPartial();
    handlers.onStep('rebuild');
  });
  root.querySelector('#back-today')?.addEventListener('click', () => handlers.onBackToday());

  root.querySelector('#submit-teach')?.addEventListener('click', () => {
    const teach = (root.querySelector('#teach-text') as HTMLTextAreaElement | null)?.value ?? '';
    handlers.onSave({ teach, submittedAt: new Date().toISOString() }, false);
  });

  root.querySelector('#save-gap')?.addEventListener('click', () => {
    persistPartial();
  });

  root.querySelector('#save-all')?.addEventListener('click', () => {
    const rebuild = (root.querySelector('#rebuild-text') as HTMLTextAreaElement | null)?.value ?? '';
    const gapChecked = collectChecks();
    const gapNotes =
      (root.querySelector('#gap-notes') as HTMLTextAreaElement | null)?.value ?? notes.gapNotes ?? '';
    const teach =
      (root.querySelector('#teach-text') as HTMLTextAreaElement | null)?.value ?? notes.teach ?? '';
    handlers.onSave({ teach, gapChecked, gapNotes, rebuild, submittedAt: new Date().toISOString() }, true);
  });

  function collectChecks(): boolean[] {
    return day!.feynman.gapChecklist.map((_, i) => {
      const el = root.querySelector<HTMLInputElement>(`input[data-gap="${i}"]`);
      return el?.checked ?? notes.gapChecked?.[i] ?? false;
    });
  }

  function persistPartial(): void {
    const teach =
      (root.querySelector('#teach-text') as HTMLTextAreaElement | null)?.value ?? notes.teach;
    const rebuild =
      (root.querySelector('#rebuild-text') as HTMLTextAreaElement | null)?.value ?? notes.rebuild;
    const gapNotes =
      (root.querySelector('#gap-notes') as HTMLTextAreaElement | null)?.value ?? notes.gapNotes;
    const gapChecked =
      root.querySelector('input[data-gap]') != null ? collectChecks() : notes.gapChecked;
    handlers.onSave({ teach, rebuild, gapNotes, gapChecked }, false);
  }
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
