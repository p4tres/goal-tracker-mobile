import { Injectable, signal } from "@angular/core";

import { TEST_GOALS, TEST_ENTRIES } from "../data/test-data";
import type { Entry, NewEntry } from "../models/entry";
import type { Goal, NewGoal } from "../models/goal";

@Injectable({
    providedIn: 'root',
})
export class GoalsService {
    private readonly goalsState = signal<Goal[]>(TEST_GOALS);
    private readonly entriesState = signal<Entry[]>(TEST_ENTRIES);

    readonly goals = this.goalsState.asReadonly();
    readonly entries = this.entriesState.asReadonly();

    async addGoal(newGoal: NewGoal): Promise<void>{
        const goal: Goal = {
            ...newGoal,
            id: crypto.randomUUID(),
            active: true,
        };

        this.goalsState.update((goals) => [goal, ...goals]);
    }

    async addEntry(goalId: string, newEntry: NewEntry): Promise<void>{
        const entry: Entry = {
            ...newEntry,
            id: crypto.randomUUID(),
            goalId,
            date: new Date().toISOString(),
        };

        this.entriesState.update((entries) => [...entries, entry]);
    }
}