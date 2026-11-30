import { Entry } from "../models/entry";
import { Goal } from "../models/goal";

export function countPagesRead(entries: Entry[]): number{
    return entries.reduce((sum, entry) => sum + (entry.data.pages_read ?? 0), 0);
}

export function bookPercent (goal: Goal, entries: Entry[]): number{
    const total = goal.config.pages_total ?? 0;
    if (!total){
        return 0;
    }
    return Math.round((countPagesRead(entries) / total) * 100);
}

function startOfDay(date: string | Date): Date{
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
}

function daysBetween(from: string | Date, to: string | Date): number{
    const msPerDay = 24 * 60 * 60 * 1000;
    return Math.round((startOfDay(to).getTime() - startOfDay(from).getTime()) / msPerDay);
}

export function currentStreak(entries: Entry[]): number{
    const sorted = [...entries].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );

    if (sorted.length === 0) return 0;

    if(daysBetween(sorted[0].date, new Date()) > 1) return 0;

    let streak = 0;
    let previousDate = sorted[0].date;

    for (const entry of sorted){
        if (entry.data.status !== 'ok') break;
        if (daysBetween(entry.date, previousDate) > 1) break;

        streak++;
        previousDate = entry.date;
    }

    return streak;
}