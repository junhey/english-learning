import type { FeynmanNotes, ProgressState } from './types';

const STORAGE_KEY = 'feynman-speak-progress';

const DEFAULT_PROGRESS: ProgressState = {
  completedDayIds: [],
  streak: 0,
  lastCompletedDate: null,
  lastFeynmanNotes: {},
  selectedWeek: 1,
  selectedDayId: null,
  checkedMilestones: [],
  reviewDue: {},
};

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function yesterdayISO(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS, lastFeynmanNotes: {} };
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      completedDayIds: parsed.completedDayIds ?? [],
      lastFeynmanNotes: parsed.lastFeynmanNotes ?? {},
      checkedMilestones: parsed.checkedMilestones ?? [],
      reviewDue: parsed.reviewDue ?? {},
    };
  } catch {
    return { ...DEFAULT_PROGRESS, lastFeynmanNotes: {} };
  }
}

export function saveProgress(state: ProgressState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function markDayComplete(state: ProgressState, dayId: string): ProgressState {
  const completedDayIds = state.completedDayIds.includes(dayId)
    ? state.completedDayIds
    : [...state.completedDayIds, dayId];

  const today = todayISO();
  let streak = state.streak;
  if (state.lastCompletedDate === today) {
    // already counted today
  } else if (state.lastCompletedDate === yesterdayISO()) {
    streak += 1;
  } else {
    streak = 1;
  }

  return {
    ...state,
    completedDayIds,
    streak,
    lastCompletedDate: today,
  };
}

export function saveFeynmanNotes(
  state: ProgressState,
  dayId: string,
  notes: FeynmanNotes,
): ProgressState {
  return {
    ...state,
    lastFeynmanNotes: {
      ...state.lastFeynmanNotes,
      [dayId]: { ...state.lastFeynmanNotes[dayId], ...notes },
    },
  };
}

export function toggleMilestone(state: ProgressState, milestoneId: string): ProgressState {
  const has = state.checkedMilestones.includes(milestoneId);
  return {
    ...state,
    checkedMilestones: has
      ? state.checkedMilestones.filter((id) => id !== milestoneId)
      : [...state.checkedMilestones, milestoneId],
  };
}

/** ok=true → +3 days; ok=false → due tomorrow */
export function rateReview(state: ProgressState, chunkId: string, ok: boolean): ProgressState {
  const d = new Date();
  d.setDate(d.getDate() + (ok ? 3 : 1));
  const due = d.toISOString().slice(0, 10);
  return {
    ...state,
    reviewDue: { ...(state.reviewDue ?? {}), [chunkId]: due },
  };
}

export function exportProgress(state: ProgressState): string {
  return JSON.stringify(state, null, 2);
}

export function importProgress(raw: string): ProgressState | null {
  try {
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      completedDayIds: Array.isArray(parsed.completedDayIds) ? parsed.completedDayIds : [],
      lastFeynmanNotes: parsed.lastFeynmanNotes ?? {},
      checkedMilestones: Array.isArray(parsed.checkedMilestones) ? parsed.checkedMilestones : [],
      reviewDue: parsed.reviewDue ?? {},
      selectedWeek: typeof parsed.selectedWeek === 'number' ? parsed.selectedWeek : 1,
      selectedDayId: parsed.selectedDayId ?? null,
      streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      lastCompletedDate: parsed.lastCompletedDate ?? null,
    };
  } catch {
    return null;
  }
}

export const TOTAL_DAYS = 84;
