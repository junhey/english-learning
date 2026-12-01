import type {
  CurriculumIndex,
  DayLesson,
  MilestonesData,
  VocabData,
  WeekData,
  WeekIndexEntry,
} from './types';

const BASE = `${import.meta.env.BASE_URL}curriculum`;

async function fetchJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${BASE}/${path}`);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function loadIndex(): Promise<CurriculumIndex | null> {
  return fetchJson<CurriculumIndex>('index.json');
}

/** Normalize either app schema or legacy { test, passCriteria } shape. */
export async function loadVocab(): Promise<VocabData | null> {
  return fetchJson<VocabData>('vocab/core.json');
}

export async function loadMilestones(): Promise<MilestonesData | null> {
  const raw = await fetchJson<Record<string, unknown>>('milestones.json');
  if (!raw || !Array.isArray(raw.months)) return null;

  const months = (raw.months as Record<string, unknown>[]).map((m, i) => {
    const month = Number(m.month ?? i + 1);
    const id = String(m.id ?? `m${month}`);
    const title = String(m.title ?? m.test ?? `Month ${month}`);
    const criteria = String(
      m.criteria ??
        (Array.isArray(m.passCriteria) ? (m.passCriteria as string[]).join('；') : '') ??
        '',
    );
    const weeks = Array.isArray(m.weeks) ? (m.weeks as number[]) : [];
    return { id, month, title, criteria, weeks };
  });

  return {
    months,
    dailyMinutes: raw.dailyMinutes as MilestonesData['dailyMinutes'],
    method: raw.method as MilestonesData['method'],
  };
}

export async function loadWeek(entry: WeekIndexEntry): Promise<WeekData | null> {
  return fetchJson<WeekData>(entry.file);
}

export async function loadWeekByNumber(
  index: CurriculumIndex,
  week: number,
): Promise<WeekData | null> {
  const entry = index.weeks.find((w) => w.week === week);
  if (!entry) return null;
  return loadWeek(entry);
}

export function findDay(week: WeekData | null, dayId: string | null): DayLesson | null {
  if (!week || !week.days.length) return null;
  if (dayId) {
    const found = week.days.find((d) => d.id === dayId);
    if (found) return found;
  }
  return week.days[0] ?? null;
}
