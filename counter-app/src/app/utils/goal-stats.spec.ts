import { describe, expect, it } from 'vitest';

import type { Entry, EntryData } from '../models/entry';
import type { Goal } from '../models/goal';

import {
  bookPercent,
  countPagesRead,
  currentStreak,
  hasEntryToday,
  monthKm,
  runningPercent,
  goalSummary,
  monthWorkouts,
  monthlyOverview,
} from './goal-stats';

function daysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}

function entry(days: number, data: EntryData): Entry {
  return { id: crypto.randomUUID(), goalId: 'g1', date: daysAgo(days), type: 'book', data };
}

const book: Goal = { id: 'g1', name: 'Duna', type: 'book', active: true, config: { pages_total: 412 } };
const run: Goal = { id: 'g2', name: 'Beh', type: 'running', active: true, config: { target_km_per_month: 100 } };

describe('countPagesRead a bookPercent', () => {
  it('sčíta strany zo všetkých záznamov', () => {
    const entries = [entry(2, { pages_read: 30 }), entry(1, { pages_read: 45 })];
    expect(countPagesRead(entries)).toBe(75);
  });

  it('záznam bez pages_read počíta ako 0', () => {
    expect(countPagesRead([entry(0, {})])).toBe(0);
  });

  it('vypočíta zaokrúhlené percentá', () => {
    expect(bookPercent(book, [entry(0, { pages_read: 75 })])).toBe(18);
  });

  it('pri nulovom počte strán vráti 0 a nedelí nulou', () => {
    const noPages: Goal = { ...book, config: {} };
    expect(bookPercent(noPages, [entry(0, { pages_read: 10 })])).toBe(0);
  });
});

describe('currentStreak', () => {
  it('bez záznamov je séria 0', () => {
    expect(currentStreak([])).toBe(0);
  });

  it('počíta ok dni za sebou až po relapse', () => {
    const entries = [
      entry(0, { status: 'ok' }),
      entry(1, { status: 'ok' }),
      entry(2, { status: 'relapse' }),
      entry(3, { status: 'ok' }),
    ];
    expect(currentStreak(entries)).toBe(2);
  });

  it('dnešný relapse vynuluje sériu', () => {
    expect(currentStreak([entry(0, { status: 'relapse' }), entry(1, { status: 'ok' })])).toBe(0);
  });

  it('včerajší ok záznam sériu ešte drží', () => {
    expect(currentStreak([entry(1, { status: 'ok' })])).toBe(1);
  });

  it('posledný záznam spred 2 dní sériu vynuluje', () => {
    expect(currentStreak([entry(2, { status: 'ok' }), entry(3, { status: 'ok' })])).toBe(0);
  });

  it('vynechaný deň preruší sériu', () => {
    expect(currentStreak([entry(0, { status: 'ok' }), entry(2, { status: 'ok' })])).toBe(1);
  });

  it('nezáleží na poradí záznamov v poli', () => {
    const entries = [entry(2, { status: 'ok' }), entry(0, { status: 'ok' }), entry(1, { status: 'ok' })];
    expect(currentStreak(entries)).toBe(3);
  });
});

describe('hasEntryToday', () => {
  it('nájde dnešný záznam', () => {
    expect(hasEntryToday([entry(1, {}), entry(0, {})])).toBe(true);
  });

  it('bez dnešného záznamu vráti false', () => {
    expect(hasEntryToday([entry(1, {}), entry(5, {})])).toBe(false);
  });
});

describe('monthKm a runningPercent', () => {
  it('sčíta iba behy z aktuálneho mesiaca', () => {
    const entries = [entry(0, { distance_km: 5.5 }), entry(40, { distance_km: 8 })];
    expect(monthKm(entries)).toBe(5.5);
  });

  it('vypočíta percentá z mesačného cieľa', () => {
    expect(runningPercent(run, [entry(0, { distance_km: 25 })])).toBe(25);
  });
});

describe('goalSummary', () => {
  it('kniha: percento a text', () => {
    expect(goalSummary(book, [entry(0, { pages_read: 75 })])).toEqual({
      percent: 18,
      count: null,
      label: 'Kniha · 18 %',
    });
  });

  it('beh: percento z km v tomto mesiaci', () => {
    expect(goalSummary(run, [entry(0, { distance_km: 17 })]).label).toBe('Beh · 17 %');
  });

  it('streak: číslo série a správny tvar slova', () => {
    const streak: Goal = { id: 'g3', name: 'Bez cukru', type: 'streak', active: true, config: {} };
    const three = [entry(0, { status: 'ok' }), entry(1, { status: 'ok' }), entry(2, { status: 'ok' })];

    expect(goalSummary(streak, three)).toEqual({ percent: null, count: 3, label: 'Streak · 3 dni' });
    expect(goalSummary(streak, [entry(0, { status: 'ok' })]).label).toBe('Streak · 1 deň');
    expect(goalSummary(streak, []).label).toBe('Streak · 0 dní');
  });

  it('gym: počíta iba tréningy v tomto mesiaci', () => {
    const gym: Goal = { id: 'g4', name: 'Posilka', type: 'gym', active: true, config: {} };
    const old = { ...entry(0, {}), date: new Date(2000, 0, 1).toISOString() };

    expect(monthWorkouts([entry(0, {}), old])).toBe(1);
    expect(goalSummary(gym, [entry(0, {})]).label).toBe('Gym · 1 tréning tento mesiac');
  });
});

describe('monthlyOverview', () => {
  const streakGoal: Goal = { id: 's1', name: 'Bez cukru', type: 'streak', active: true, config: {} };
  const doneBook: Goal = { ...book, id: 'b2', active: false };
  const old = new Date(2000, 0, 1).toISOString();

  it('sčíta tento mesiac podľa typu a spočíta ciele', () => {
    const entries: Entry[] = [
      entry(0, { pages_read: 30 }),
      { ...entry(0, { pages_read: 99 }), date: old },
      { ...entry(0, { distance_km: 4.36 }), type: 'running' },
      { ...entry(0, {}), type: 'gym' },
      { ...entry(0, { status: 'ok' }), type: 'streak', goalId: 's1' },
      { ...entry(1, { status: 'ok' }), type: 'streak', goalId: 's1' },
    ];

    expect(monthlyOverview([book, run, streakGoal, doneBook], entries)).toEqual({
      pages: 30,
      km: 4.4,
      workouts: 1,
      bestStreak: 2,
      active: 3,
      completed: 1,
    });
  });

  it('bez cieľov a záznamov vráti nuly', () => {
    expect(monthlyOverview([], [])).toEqual({
      pages: 0,
      km: 0,
      workouts: 0,
      bestStreak: 0,
      active: 0,
      completed: 0,
    });
  });
});
