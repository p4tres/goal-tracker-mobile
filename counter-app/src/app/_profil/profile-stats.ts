import type { Entry } from '../models/entry';
import type { Goal } from '../models/goal';

export interface YearOverview {
  books: number;
  km: number;
  workouts: number;
  bestStreak: number;
  months: number[];
}

export interface GoalsOverview {
  active: number;
  completed: number;
  percent: number;
}

function inYear(entry: Entry, year: number): boolean {
  return new Date(entry.date).getFullYear() === year;
}

// poradové číslo dňa (lokálny čas), aby sa dali porovnať po sebe idúce dni
function dayNumber(date: string): number {
  const d = new Date(date);
  return Math.round(new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime() / 86_400_000);
}

export function longestStreak(entries: Entry[]): number {
  const days = [
    ...new Set(entries.filter((entry) => entry.data.status === 'ok').map((entry) => dayNumber(entry.date))),
  ].sort((a, b) => a - b);

  let best = 0;
  let run = 0;
  let previous: number | null = null;
  for (const day of days) {
    run = previous !== null && day - previous === 1 ? run + 1 : 1;
    best = Math.max(best, run);
    previous = day;
  }
  return best;
}

export function yearOverview(goals: Goal[], entries: Entry[], year: number): YearOverview {
  const ofYear = entries.filter((entry) => inYear(entry, year));
  const entriesOf = (goal: Goal): Entry[] => ofYear.filter((entry) => entry.goalId === goal.id);

  const books = goals.filter((goal) => goal.type === 'book' && !goal.active && entriesOf(goal).length > 0).length;
  const km = ofYear.reduce((sum, entry) => sum + (entry.data.distance_km ?? 0), 0);
  const workouts = ofYear.filter((entry) => entry.type === 'gym').length;
  const streaks = goals.filter((goal) => goal.type === 'streak').map((goal) => longestStreak(entriesOf(goal)));

  const months = Array.from({ length: 12 }, () => 0);
  for (const entry of ofYear) {
    months[new Date(entry.date).getMonth()]++;
  }

  return {
    books,
    km: Math.round(km * 10) / 10,
    workouts,
    bestStreak: Math.max(0, ...streaks),
    months,
  };
}

export function goalsOverview(goals: Goal[]): GoalsOverview {
  const completed = goals.filter((goal) => !goal.active).length;
  return {
    active: goals.length - completed,
    completed,
    percent: goals.length ? Math.round((completed / goals.length) * 100) : 0,
  };
}
