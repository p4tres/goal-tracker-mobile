import { GoalType } from "./goal";

export interface EntryData {
    pages_read?: number;
    status?: 'ok' | 'relapse';
}

export interface Entry{
    id: number;
    goalId: number;
    date: string;
    type: GoalType;
    data: EntryData;
}