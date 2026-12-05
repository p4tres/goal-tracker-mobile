import { describe, expect, it } from "vitest";

import type { Entry, EntryData } from "../models/entry";
import {
    bookProgress,
    gymPerWeek,
    paceToMinutes,
    runningDistances,
    runningPaces,
    weekNumber,
} from './chart-data'

function at(year: number, month: number, day: number): string{
    return new Date(year, month - 1, day, 12).toISOString();
}

function entry(date: string, data: EntryData): Entry{
    return { id: crypto.randomUUID(), goalId: 'g1', date, type: 'book', data}
}

describe('bookProgress', () => {
    it('sčítava strany postupne a zoradí záznamy podľa dátumu', () => {
        const entries = [
            entry(at(2026, 11, 22), { pages_read: 45 }),
            entry(at(2026, 11, 20), { pages_read: 30 }),
            entry(at(2026, 11, 25), { pages_read: 25 }),
        ];

        const series = bookProgress(entries);

        expect(series.values).toEqual([30, 75, 100]);
        expect(series.labels).toHaveLength(3);
    });
});

describe('runningDistances', () =>{
    it('chýbajúcu vzdialenosť berie ako 0', () =>{
        const entries = [entry(at(2026, 12, 1), { distance_km: 5.2 }), entry(at(2026, 12, 2), {})];
        expect(runningDistances(entries).values).toEqual([5.2, 0]);
    });
});

describe('paceToMinutes', () => {
    it('prevedie min:sek na desatinné minúty', () => {
        expect(paceToMinutes('5:30')).toBe(5.5);
        expect(paceToMinutes('6:05')).toBe(6.08);
    });

    it('pri chýbajúcom alebo zlom tempe vráti null', () => {
        expect(paceToMinutes(undefined)).toBeNull();
        expect(paceToMinutes('5')).toBeNull();
        expect(paceToMinutes('5:ab')).toBeNull();
    });
});

describe('runningPaces', () => {
    it('vynechá behy bez tempa', () => {
        const entries = [
            entry(at(2026, 12, 1), { pace: '5:30' }),
            entry(at(2026, 12, 2), {}),
            entry(at(2026, 12, 3), { pace: '6:00' }),
        ];

        expect(runningPaces(entries).values).toEqual([5.5, 6]);
    });
});

describe('weekNumber', () => {
    it('1. január je 1. týždeň', () => {
        expect(weekNumber(at(2026, 1, 1))).toBe(1);
    });

    it('pondelok 5.1.2026 začína 2. týždeň', () =>{
        expect(weekNumber(at(2026, 1, 5))).toBe(2);
    });
});

describe('gymPerWeek', () => {
    it('spočíta tréningy v každom týždni', () => {
        const entries = [
            entry(at(2026, 1, 5), {}),
            entry(at(2026, 1, 7), {}),
            entry(at(2026, 1, 12), {}),
        ];

        expect(gymPerWeek(entries)).toEqual({ labels: ['T2', 'T3'], values: [2, 1] });
    });

    it('nezlúči rovnaký týždeň z rôznych rokov', () => {
        const entries = [entry(at(2025, 1, 2), {}), entry(at(2026, 1, 1), {})];

        expect(gymPerWeek(entries)).toEqual({ labels: ['T1', 'T1'], values: [1, 1] });
    });
});