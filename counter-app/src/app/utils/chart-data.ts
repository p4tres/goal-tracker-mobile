import type { Entry } from "../models/entry";

export interface ChartSeries {
    labels: string[];
    values: number[];
}

function byDateAsc(entries: Entry[]): Entry[] {
    return [...entries].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

function shortDate(date: string): string {
    return new Date(date).toLocaleDateString('sk-SK', { day: 'numeric', month: 'numeric' });
}

export function bookProgress(entries: Entry[]): ChartSeries {
    const sorted = byDateAsc(entries);
    let total = 0;

    return {
        labels: sorted.map((entry) => shortDate(entry.date)),
        values: sorted.map((entry) => (total += entry.data.pages_read ?? 0)),
    };
}

export function runningDistances(entries: Entry[]): ChartSeries {
    const sorted = byDateAsc(entries);

    return {
        labels: sorted.map((entry) => shortDate(entry.date)),
        values: sorted.map((entry) => entry.data.distance_km ?? 0),
    };
}

export function paceToMinutes(pace: string | undefined): number | null {
    if (!pace || !pace.includes(':')){
        return null;
    }

    const [min, sec] = pace.split(':').map(Number);
    if (Number.isNaN(min) || Number.isNaN(sec)){
        return null;
    }

    return Math.round((min + sec / 60) * 100) / 100;
}

export function runningPaces(entries: Entry[]): ChartSeries {
    const withPace = byDateAsc(entries).filter((entry) => paceToMinutes(entry.data.pace) !== null);

    return {
        labels: withPace.map((entry) => shortDate(entry.date)),
        values: withPace.map((entry) => paceToMinutes(entry.data.pace)!),
    };
}

export function weekNumber(date: string): number {
    const d = new Date(date);
    const firstDayOfYear = new Date(d.getFullYear(), 0, 1);
    const pastDays = (d.getTime() - firstDayOfYear.getTime()) / ( 24 * 60 * 60 * 1000);
    return Math.ceil((pastDays + firstDayOfYear.getDay() + 1) / 7);
}

export function gymPerWeek(entries: Entry[]): ChartSeries {
    const counts = new Map<string, number>();

    for (const entry of byDateAsc(entries)){
        const key = `${new Date(entry.date).getFullYear()}-T${weekNumber(entry.date)}`;
        counts.set(key, (counts.get(key) ?? 0) + 1);
    }

    return {
        labels: [...counts.keys()].map((key) => key.split('-')[1]),
        values: [...counts.values()],
    };
}
