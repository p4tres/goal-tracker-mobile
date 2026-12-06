import { describe, expect, it } from 'vitest';

import type { Entry, EntryData } from '../models/entry';
import type { Goal, GoalType } from '../models/goal';

import { goalsOverview, longestStreak, yearOverview } from './profile-stats';

function entry(goalId: string, type: GoalType, date: string, data: EntryData): Entry {
  return { id: crypto.randomUUID(), goalId, type, date, data };
}

function goal(id: string, type: GoalType, active: boolean): Goal {
  return { id, type, active, name: id, config: {} };
}

describe('longestStreak', () => {
  it('spočíta najdlhší rad po sebe idúcich ok dní', () => {
    const entries = [
      entry('s', 'streak', '2025-03-01T08:00:00', { status: 'ok' }),
      entry('s', 'streak', '2025-03-02T08:00:00', { status: 'ok' }),
      entry('s', 'streak', '2025-03-03T08:00:00', { status: 'ok' }),
      entry('s', 'streak', '2025-03-05T08:00:00', { status: 'ok' }),
    ];
    expect(longestStreak(entries)).toBe(3);
  });

  it('relapse preruší sériu', () => {
    const entries = [
      entry('s', 'streak', '2025-03-01T08:00:00', { status: 'ok' }),
      entry('s', 'streak', '2025-03-02T08:00:00', { status: 'relapse' }),
      entry('s', 'streak', '2025-03-03T08:00:00', { status: 'ok' }),
    ];
    expect(longestStreak(entries)).toBe(1);
  });

  it('dva záznamy v ten istý deň sa rátajú raz', () => {
    const entries = [
      entry('s', 'streak', '2025-03-01T08:00:00', { status: 'ok' }),
      entry('s', 'streak', '2025-03-01T20:00:00', { status: 'ok' }),
      entry('s', 'streak', '2025-03-02T08:00:00', { status: 'ok' }),
    ];
    expect(longestStreak(entries)).toBe(2);
  });

  it('bez záznamov je 0', () => {
    expect(longestStreak([])).toBe(0);
  });
});

describe('yearOverview', () => {
  const goals = [
    goal('b1', 'book', false),
    goal('b2', 'book', true),
    goal('r', 'running', true),
    goal('g', 'gym', true),
    goal('s', 'streak', true),
  ];
  const entries = [
    entry('b1', 'book', '2025-02-10T10:00:00', { pages_read: 100 }),
    entry('b2', 'book', '2025-02-11T10:00:00', { pages_read: 50 }),
    entry('r', 'running', '2025-04-01T10:00:00', { distance_km: 5.25 }),
    entry('r', 'running', '2025-04-03T10:00:00', { distance_km: 3.1 }),
    entry('r', 'running', '2024-12-31T10:00:00', { distance_km: 10 }),
    entry('g', 'gym', '2025-04-02T10:00:00', { exercises: [] }),
    entry('s', 'streak', '2025-05-01T10:00:00', { status: 'ok' }),
    entry('s', 'streak', '2025-05-02T10:00:00', { status: 'ok' }),
  ];

  it('spočíta knihy, km, tréningy a sériu iba za daný rok', () => {
    const overview = yearOverview(goals, entries, 2025);
    expect(overview.books).toBe(1);
    expect(overview.km).toBe(8.4);
    expect(overview.workouts).toBe(1);
    expect(overview.bestStreak).toBe(2);
  });

  it('rozdelí záznamy do 12 mesiacov', () => {
    const { months } = yearOverview(goals, entries, 2025);
    expect(months).toHaveLength(12);
    expect(months[1]).toBe(2);
    expect(months[3]).toBe(3);
    expect(months[4]).toBe(2);
    expect(months[11]).toBe(0);
  });

  it('prázdne dáta dajú nuly', () => {
    expect(yearOverview([], [], 2025)).toEqual({
      books: 0,
      km: 0,
      workouts: 0,
      bestStreak: 0,
      months: Array(12).fill(0),
    });
  });
});

describe('goalsOverview', () => {
  it('spočíta aktívne, dokončené a percento', () => {
    expect(
      goalsOverview([
        goal('a', 'book', true),
        goal('b', 'book', false),
        goal('c', 'gym', true),
        goal('d', 'gym', false),
      ]),
    ).toEqual({
      active: 2,
      completed: 2,
      percent: 50,
    });
  });

  it('bez cieľov je 0 %', () => {
    expect(goalsOverview([])).toEqual({ active: 0, completed: 0, percent: 0 });
  });
});
