import type { Entry } from '../models/entry';
import type { Goal, GoalType } from '../models/goal';

export function countPagesRead(entries: Entry[]): number {
  return entries.reduce((sum, entry) => sum + (entry.data.pages_read ?? 0), 0);
}

export function bookPercent(goal: Goal, entries: Entry[]): number {
  const total = goal.config.pages_total ?? 0;
  if (!total) {
    return 0;
  }
  return Math.round((countPagesRead(entries) / total) * 100);
}

function startOfDay(date: string | Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function daysBetween(from: string | Date, to: string | Date): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / msPerDay);
}

export function currentStreak(entries: Entry[]): number {
  const sorted = [...entries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (sorted.length === 0) return 0;

  if (daysBetween(sorted[0].date, new Date()) > 1) return 0;

  let streak = 0;
  let previousDate = sorted[0].date;

  for (const entry of sorted) {
    if (entry.data.status !== 'ok') break;
    if (daysBetween(entry.date, previousDate) > 1) break;

    streak++;
    previousDate = entry.date;
  }

  return streak;
}

export function hasEntryToday(entries: Entry[]): boolean {
  const today = startOfDay(new Date()).getTime();
  return entries.some((entry) => startOfDay(entry.date).getTime() === today);
}

export function monthKm(entries: Entry[]): number {
  const now = new Date();
  const currentMonthKm = entries.reduce((sum, entry) => {
    const entryDate = new Date(entry.date);
    const isSameMonth = entryDate.getMonth() === now.getMonth() && entryDate.getFullYear() === now.getFullYear();

    if (!isSameMonth) return sum;

    return sum + (entry.data.distance_km ?? 0);
  }, 0);
  return currentMonthKm;
}

export function runningPercent(goal: Goal, entries: Entry[]): number {
  const total = goal.config.target_km_per_month ?? 0;
  if (!total) return 0;

  return Math.round((monthKm(entries) / total) * 100);
}

export interface GoalSummary {
  percent: number | null;
  count: number | null;
  label: string;
}

const TYPE_LABELS: Record<GoalType, string> = {
  book: 'Kniha',
  running: 'Beh',
  gym: 'Gym',
  streak: 'Streak',
};

function plural(n: number, one: string, few: string, many: string): string {
  if (n === 1) return one;
  if (n >= 2 && n <= 4) return few;
  return many;
}

export function monthWorkouts(entries: Entry[]): number {
  const now = new Date();
  return entries.filter((entry) => {
    const entryDate = new Date(entry.date);
    return entryDate.getMonth() === now.getMonth() && entryDate.getFullYear() === now.getFullYear();
  }).length;
}

export function goalSummary(goal: Goal, entries: Entry[]): GoalSummary {
  const type = TYPE_LABELS[goal.type];

  switch (goal.type) {
    case 'book': {
      const percent = bookPercent(goal, entries);
      return { percent, count: null, label: `${type} · ${percent} %` };
    }
    case 'running': {
      const percent = runningPercent(goal, entries);
      return { percent, count: null, label: `${type} · ${percent} %` };
    }
    case 'streak': {
      const days = currentStreak(entries);
      return { percent: null, count: days, label: `${type} · ${days} ${plural(days, 'deň', 'dni', 'dní')}` };
    }
    case 'gym': {
      const workouts = monthWorkouts(entries);
      const word = plural(workouts, 'tréning', 'tréningy', 'tréningov');
      return { percent: null, count: workouts, label: `${type} · ${workouts} ${word} tento mesiac` };
    }
  }
}

export interface MonthlyOverview {
  pages: number;
  km: number;
  workouts: number;
  bestStreak: number;
  active: number;
  completed: number;
}

export function monthlyOverview(goals: Goal[], entries: Entry[]): MonthlyOverview {
  const now = new Date();
  const offType = (type: GoalType): Entry[] => entries.filter((entry) => entry.type === type);

  const bookThisMonth = offType('book').filter((entry) => {
    const entryDate = new Date(entry.date);
    return entryDate.getMonth() === now.getMonth() && entryDate.getFullYear() === now.getFullYear();
  });

  const streaks = goals
    .filter((goal) => goal.type === 'streak' && goal.active)
    .map((goal) => currentStreak(entries.filter((entry) => entry.goalId === goal.id)));

  return {
    pages: countPagesRead(bookThisMonth),
    km: Math.round(monthKm(offType('running')) * 10) / 10,
    workouts: monthWorkouts(offType('gym')),
    bestStreak: Math.max(0, ...streaks),
    active: goals.filter((goal) => goal.active).length,
    completed: goals.filter((goal) => !goal.active).length,
  };
}
