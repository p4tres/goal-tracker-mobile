import { describe, expect, it } from 'vitest';

import type { Entry } from '../models/entry';

import { buildMonth } from './streak-calendar';

function at(year: number, month: number, day: number, hour = 12): string {
  return new Date(year, month - 1, day, hour).toISOString();
}

function streakEntry(date: string, status: 'ok' | 'relapse'): Entry {
  return { id: crypto.randomUUID(), goalId: 'g1', date, type: 'streak', data: { status } };
}

const today = new Date(2026, 11, 10, 15);

describe('buildMonth', () => {
  it('december 2026 má 31 dní a začína v utorok', () => {
    const month = buildMonth([], 2026, 11, today);

    expect(month.days).toHaveLength(31);
    expect(month.leadingBlanks).toBe(1);
  });

  it('február 2026 má 28 dní a začína v nedeľu', () => {
    const month = buildMonth([], 2026, 1, today);

    expect(month.days).toHaveLength(28);
    expect(month.leadingBlanks).toBe(6);
  });

  it('vyfarbí dni podľa záznamov a budúce dni označí ako future', () => {
    const entries = [streakEntry(at(2026, 12, 3), 'ok'), streakEntry(at(2026, 12, 4, 23), 'relapse')];

    const days = buildMonth(entries, 2026, 11, today).days;

    expect(days[2].status).toBe('ok');
    expect(days[3].status).toBe('relapse');
    expect(days[4].status).toBe('none');
    expect(days[10].status).toBe('future');
  });

  it('označí dnešný deň', () => {
    const days = buildMonth([], 2026, 11, today).days;

    expect(days[9].isToday).toBe(true);
    expect(days.filter((d) => d.isToday)).toHaveLength(1);
  });

  it('spočíta OK a relapse dni iba v danom mesiaci', () => {
    const entries = [
      streakEntry(at(2026, 12, 1), 'ok'),
      streakEntry(at(2026, 12, 2), 'ok'),
      streakEntry(at(2026, 12, 5), 'relapse'),
      streakEntry(at(2026, 11, 30), 'ok'),
    ];

    const month = buildMonth(entries, 2026, 11, today);

    expect(month.okCount).toBe(2);
    expect(month.relapseCount).toBe(1);
  });
});
