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