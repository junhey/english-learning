import { findDay, loadIndex, loadMilestones, loadVocab, loadWeekByNumber } from './curriculum';
import {
  exportProgress,
  importProgress,
  loadProgress,
  markDayComplete,
  rateReview,
  saveFeynmanNotes,
  saveProgress,
  toggleMilestone,
} from './progress';
import type {
  CurriculumIndex,
  DayLesson,
  MilestonesData,
  ProgressState,
  ViewId,
  VocabChunk,
  WeekData,
} from './types';
import { renderFeynman, type FeynmanStep } from './views/feynman';
import { renderProgress } from './views/progress';
import { pickNext, renderReview } from './views/review';
import { renderToday } from './views/today';

export class App {
  private root: HTMLElement;
  private view: ViewId = 'today';
  private progress: ProgressState = loadProgress();
  private index: CurriculumIndex | null = null;
  private week: WeekData | null = null;
  private day: DayLesson | null = null;
  private milestones: MilestonesData | null = null;
  private chunks: VocabChunk[] = [];
  private loadError: string | null = null;
  private feynmanStep: FeynmanStep = 'bound';
  private reviewMonth: number | 'all' = 'all';
  private reviewCurrent: VocabChunk | null = null;
  private reviewRevealed = false;
  private mainEl!: HTMLElement;

  constructor(root: HTMLElement) {
    this.root = root;
  }

  async start(): Promise<void> {
    this.mountShell();
    this.index = await loadIndex();
    this.milestones = await loadMilestones();
    const vocab = await loadVocab();
    this.chunks = vocab?.chunks ?? [];

    if (!this.index) {
      this.loadError =
        '无法加载 curriculum/index.json。请先运行 npm run build 或确认 public/curriculum 已复制。';
    } else {
      if (!this.progress.selectedDayId) {
        this.progress.selectedDayId = null;
      }
      await this.refreshWeek();
    }

    this.refreshReviewCard();
    this.render();
  }

  private mountShell(): void {
    this.root.innerHTML = `
      <header class="site-header">
        <h1 class="brand">Feynman Speak</h1>
        <p class="tagline">三个月口语到可对话 · 费曼四步外化练习</p>
      </header>
      <nav class="nav" role="navigation" aria-label="主导航">
        <button type="button" data-view="today">今日课</button>
        <button type="button" data-view="feynman">费曼</button>
        <button type="button" data-view="review">复习</button>
        <button type="button" data-view="progress">进度</button>
      </nav>
      <main id="view"></main>
      <footer class="site-footer">无后端 · 进度仅存本机</footer>
    `;
    this.mainEl = this.root.querySelector('#view')!;
    this.root.querySelectorAll<HTMLButtonElement>('.nav button').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.view = btn.dataset.view as ViewId;
        if (this.view === 'feynman') this.feynmanStep = 'bound';
        if (this.view === 'review') {
          this.reviewRevealed = false;
          this.refreshReviewCard();
        }
        this.render();
      });
    });
  }

  private filteredChunks(): VocabChunk[] {
    if (this.reviewMonth === 'all') return this.chunks;
    return this.chunks.filter((c) => c.month === this.reviewMonth);
  }

  private refreshReviewCard(): void {
    this.reviewCurrent = pickNext(this.filteredChunks(), this.progress);
    this.reviewRevealed = false;
  }

  private async refreshWeek(): Promise<void> {
    if (!this.index) return;
    this.week = await loadWeekByNumber(this.index, this.progress.selectedWeek);
    this.day = findDay(this.week, this.progress.selectedDayId);
    if (this.day) {
      this.progress.selectedDayId = this.day.id;
      saveProgress(this.progress);
    }
  }

  private persist(): void {
    saveProgress(this.progress);
  }

  private render(): void {
    this.root.querySelectorAll<HTMLButtonElement>('.nav button').forEach((btn) => {
      if (btn.dataset.view === this.view) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    if (this.view === 'today') {
      renderToday(this.mainEl, {
        index: this.index,
        week: this.week,
        day: this.day,
        progress: this.progress,
        loadError: this.loadError,
        handlers: {
          onSelectWeek: async (week) => {
            this.progress.selectedWeek = week;
            this.progress.selectedDayId = null;
            this.persist();
            await this.refreshWeek();
            this.render();
          },
          onSelectDay: (dayId) => {
            this.progress.selectedDayId = dayId;
            this.day = findDay(this.week, dayId);
            this.persist();
            this.render();
          },
          onStartFeynman: () => {
            this.view = 'feynman';
            this.feynmanStep = 'bound';
            this.render();
          },
          onMarkComplete: () => {
            if (!this.day) return;
            this.progress = markDayComplete(this.progress, this.day.id);
            this.persist();
            this.render();
          },
        },
      });
      return;
    }

    if (this.view === 'feynman') {
      renderFeynman(this.mainEl, {
        day: this.day,
        progress: this.progress,
        step: this.feynmanStep,
        handlers: {
          onStep: (step) => {
            this.feynmanStep = step;
            this.render();
          },
          onSave: (notes, markComplete) => {
            if (!this.day) return;
            this.progress = saveFeynmanNotes(this.progress, this.day.id, notes);
            if (markComplete) {
              this.progress = markDayComplete(this.progress, this.day.id);
            }
            this.persist();
            this.render();
          },
          onBackToday: () => {
            this.view = 'today';
            this.render();
          },
        },
      });
      return;
    }

    if (this.view === 'review') {
      renderReview(this.mainEl, {
        chunks: this.filteredChunks(),
        progress: this.progress,
        current: this.reviewCurrent,
        revealed: this.reviewRevealed,
        monthFilter: this.reviewMonth,
        handlers: {
          onReveal: () => {
            this.reviewRevealed = true;
            this.render();
          },
          onRate: (id, ok) => {
            this.progress = rateReview(this.progress, id, ok);
            this.persist();
            this.refreshReviewCard();
            this.render();
          },
          onNext: () => {
            this.refreshReviewCard();
            this.render();
          },
          onPickMonth: (m) => {
            this.reviewMonth = m;
            this.refreshReviewCard();
            this.render();
          },
        },
      });
      return;
    }

    renderProgress(this.mainEl, {
      progress: this.progress,
      milestones: this.milestones,
      handlers: {
        onToggleMilestone: (id) => {
          this.progress = toggleMilestone(this.progress, id);
          this.persist();
          this.render();
        },
        onExport: () => {
          const blob = new Blob([exportProgress(this.progress)], {
            type: 'application/json',
          });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `feynman-speak-progress-${new Date().toISOString().slice(0, 10)}.json`;
          a.click();
          URL.revokeObjectURL(url);
        },
        onImport: (raw) => {
          const next = importProgress(raw);
          if (!next) {
            window.alert('导入失败：JSON 格式不正确。');
            return;
          }
          this.progress = next;
          this.persist();
          void this.refreshWeek().then(() => {
            this.refreshReviewCard();
            this.render();
          });
        },
        onReset: () => {
          this.progress = importProgress('{}')!;
          this.persist();
          void this.refreshWeek().then(() => {
            this.refreshReviewCard();
            this.render();
          });
        },
      },
    });
  }
}
