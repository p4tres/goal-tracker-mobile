

import type { Entry } from "../models/entry";
import type { Goal } from "../models/goal";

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

export function hasEntryToday(entries: Entry[]): boolean{
    const today = startOfDay(new Date()).getTime();
    return entries.some((entry) => startOfDay(entry.date).getTime() === today);
}

export function monthKm(entries: Entry[]): number{
    const now = new Date();
    const currentMonthKm = entries.reduce((sum, entry) => {
        const entryDate = new Date(entry.date);
        const isSameMonth = 
            entryDate.getMonth() === now.getMonth() &&
            entryDate.getFullYear() === now.getFullYear();

        if (!isSameMonth) return sum;

        return sum + (entry.data.distance_km ?? 0)
    }, 0);
    return currentMonthKm;
}

export function runningPercent(goal: Goal, entries: Entry[]): number{
    const total = goal.config.target_km_per_month ?? 0;
    if (!total) return 0;

    return Math.round((monthKm(entries) / total) * 100);
}