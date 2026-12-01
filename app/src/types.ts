export type Phase = 'foundation' | 'expansion' | 'mastery';

export type InputType = 'listen' | 'shadow';

export interface Phrase {
  en: string;
  zh: string;
  tip?: string;
}

export interface DayInput {
  type: InputType;
  prompt: string;
  resourceHint: string;
}

export interface FeynmanBlock {
  bound: string;
  teachPrompt: string;
  gapChecklist: string[];
  modelExplain: string;
  rebuildPrompt: string;
}

export interface DayLesson {
  id: string;
  day?: number;
  title: string;
  scene: string;
  phrases: Phrase[];
  input: DayInput;
  feynman: FeynmanBlock;
  speakTask: string;
}

export interface WeekData {
  week: number;
  phase: Phase;
  theme: string;
  goal?: string;
  days: DayLesson[];
}

export interface WeekIndexEntry {
  week: number;
  file: string;
  phase: Phase;
  theme: string;
}

export interface CurriculumIndex {
  name: string;
  goal: string;
  dailyMinutes: { min: number; max: number };
  method: string[];
  weeks: WeekIndexEntry[];
}

export interface MonthMilestone {
  id: string;
  month: number;
  title: string;
  criteria: string;
  weeks: number[];
}

export interface MilestonesData {
  months: MonthMilestone[];
  dailyMinutes?: { min: number; max: number };
  method?: string[];
}

export interface FeynmanNotes {
  teach?: string;
  gapChecked?: boolean[];
  gapNotes?: string;
  rebuild?: string;
  submittedAt?: string;
}

export interface ProgressState {
  completedDayIds: string[];
  streak: number;
  lastCompletedDate: string | null;
  lastFeynmanNotes: Record<string, FeynmanNotes>;
  selectedWeek: number;
  selectedDayId: string | null;
  checkedMilestones: string[];
  /** ISO date when chunk becomes due again */
  reviewDue?: Record<string, string>;
}

export interface VocabChunk {
  id: string;
  en: string;
  zh: string;
  month: number;
  tags?: string[];
}

export interface VocabData {
  version: number;
  chunks: VocabChunk[];
}

export type ViewId = 'today' | 'feynman' | 'progress' | 'review';
