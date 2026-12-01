import type { CurriculumIndex, DayLesson, ProgressState, WeekData } from '../types';

export interface TodayHandlers {
  onSelectWeek: (week: number) => void;
  onSelectDay: (dayId: string) => void;
  onStartFeynman: () => void;
  onMarkComplete: () => void;
}

export function renderToday(
  root: HTMLElement,
  opts: {
    index: CurriculumIndex | null;
    week: WeekData | null;
    day: DayLesson | null;
    progress: ProgressState;
    loadError: string | null;
    handlers: TodayHandlers;
  },
): void {
  const { index, week, day, progress, loadError, handlers } = opts;

  if (loadError) {
    root.innerHTML = `<div class="empty"><p>${escapeHtml(loadError)}</p></div>`;
    return;
  }

  if (!index) {
    root.innerHTML = `<div class="empty"><p>无法加载课程索引。请确认 <code>curriculum/index.json</code> 已部署。</p></div>`;
    return;
  }

  const weekOptions = index.weeks
    .map(
      (w) =>
        `<option value="${w.week}" ${w.week === progress.selectedWeek ? 'selected' : ''}>W${String(w.week).padStart(2, '0')} · ${escapeHtml(w.theme)}</option>`,
    )
    .join('');

  if (!week) {
    root.innerHTML = `
      <h2>今日课</h2>
      <p class="muted">选择周次后加载课程。若文件尚未生成，会显示空状态。</p>
      <div class="pickers">
        <label>周次
          <select id="week-select">${weekOptions}</select>
        </label>
      </div>
      <div class="empty"><p>第 ${progress.selectedWeek} 周数据暂不可用（<code>weeks/w${String(progress.selectedWeek).padStart(2, '0')}.json</code>）。</p></div>
    `;
    bindWeek(root, handlers);
    return;
  }

  if (!day) {
    root.innerHTML = `
      <h2>今日课</h2>
      <div class="pickers">
        <label>周次
          <select id="week-select">${weekOptions}</select>
        </label>
      </div>
      <div class="empty"><p>本周暂无课时。</p></div>
    `;
    bindWeek(root, handlers);
    return;
  }

  const dayOptions = week.days
    .map(
      (d) =>
        `<option value="${escapeHtml(d.id)}" ${d.id === day.id ? 'selected' : ''}>${escapeHtml(d.id)} · ${escapeHtml(d.title)}</option>`,
    )
    .join('');

  const done = progress.completedDayIds.includes(day.id);
  const phrases = day.phrases
    .map(
      (p) => `
      <li>
        <div class="phrase-en">${escapeHtml(p.en)}</div>
        <div class="phrase-zh">${escapeHtml(p.zh)}</div>
        ${p.tip ? `<span class="phrase-tip">${escapeHtml(p.tip)}</span>` : ''}
      </li>`,
    )
    .join('');

  root.innerHTML = `
    <h2>今日课</h2>
    <p class="muted">${escapeHtml(week.theme)} · ${escapeHtml(week.phase)} · 约 ${index.dailyMinutes.min}–${index.dailyMinutes.max} 分钟</p>
    ${week.goal ? `<p class="muted">本周目标：${escapeHtml(week.goal)}</p>` : ''}

    <div class="pickers">
      <label>周次
        <select id="week-select">${weekOptions}</select>
      </label>
      <label>日课
        <select id="day-select">${dayOptions}</select>
      </label>
    </div>

    <div class="section">
      <h3>${escapeHtml(day.title)}</h3>
      <p class="muted">场景：${escapeHtml(day.scene)}</p>
    </div>

    <div class="section">
      <h3>短语</h3>
      <ul class="phrase-list">${phrases}</ul>
    </div>

    <div class="section">
      <h3>Input · ${day.input.type === 'listen' ? '精听' : '跟读'}</h3>
      <p>${escapeHtml(day.input.prompt)}</p>
      <p class="muted">资源提示：${escapeHtml(day.input.resourceHint)}</p>
    </div>

    <div class="section">
      <h3>Speak</h3>
      <p>${escapeHtml(day.speakTask)}</p>
    </div>

    ${
      week.week >= 2
        ? `<div class="section">
            <h3>真人对话</h3>
            <p>本周至少 2–3 次真人开口（HelloTalk / iTalki / 英语角均可）。用今日场景聊 5–10 分钟；卡壳就改述，不要切中文。</p>
          </div>`
        : ''
    }

    <div class="btn-row">
      <button type="button" class="btn btn-primary" id="start-feynman">开始费曼练习</button>
      <button type="button" class="btn btn-ghost" id="mark-done">${done ? '已完成' : '标记本日完成'}</button>
    </div>
  `;

  bindWeek(root, handlers);
  root.querySelector('#day-select')?.addEventListener('change', (e) => {
    handlers.onSelectDay((e.target as HTMLSelectElement).value);
  });
  root.querySelector('#start-feynman')?.addEventListener('click', () => handlers.onStartFeynman());
  root.querySelector('#mark-done')?.addEventListener('click', () => handlers.onMarkComplete());
}

function bindWeek(root: HTMLElement, handlers: TodayHandlers): void {
  root.querySelector('#week-select')?.addEventListener('change', (e) => {
    handlers.onSelectWeek(Number((e.target as HTMLSelectElement).value));
  });
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
