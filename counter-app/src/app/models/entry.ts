import type { GoalType } from "./goal";

export interface EntryData {
    pages_read?: number;
    status?: 'ok' | 'relapse';
    name?: string;
    distance_km?: number;
    duration?: string;
    pace?: string;
    avg_heart_rate?: number;
    elevation_gain?: number;
}

export interface Entry{
    id: number;
    goalId: number;
    date: string;
    type: GoalType;
    data: EntryData;
}