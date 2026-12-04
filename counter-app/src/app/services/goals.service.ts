import { Injectable, signal } from "@angular/core";
import { Preferences } from "@capacitor/preferences";

import { bookPercent } from "../utils/goal-stats";
import { TEST_GOALS, TEST_ENTRIES } from "../data/test-data";
import type { Entry, NewEntry } from "../models/entry";
import type { Goal, NewGoal } from "../models/goal";

@Injectable({
    providedIn: 'root',
})
export class GoalsService {
    private readonly goalsKey = 'goals';
    private readonly entriesKey = 'entries';

    private readonly goalsState = signal<Goal[]>([]);
    private readonly entriesState = signal<Entry[]>([]);
    private readonly initializedState = signal(false);
    private initializationPromise: Promise<void> | null = null;

    readonly goals = this.goalsState.asReadonly();
    readonly entries = this.entriesState.asReadonly();
    readonly initialized = this.initializedState.asReadonly();

    initialize(): Promise<void> {
        this.initializationPromise ??= this.load();
        return this.initializationPromise;
    }

    async addGoal(newGoal: NewGoal): Promise<void>{
        await this.initialize();

        const goal: Goal = {
            ...newGoal,
            id: crypto.randomUUID(),
            active: true,
        };

        this.goalsState.update((goals) => [goal, ...goals]);
        await this.persist();
    }

    async addEntry(goalId: string, newEntry: NewEntry): Promise<void>{
        await this.initialize();

        const entry: Entry = {
            ...newEntry,
            id: crypto.randomUUID(),
            goalId,
            date: new Date().toISOString(),
        };

        this.entriesState.update((entries) => [...entries, entry]);
        const goal = this.goalsState().find((item) => item.id === goalId);
        if (goal?.type === 'book' && goal.active){
            const goalEntries = this.entriesState().filter((item) => item.goalId === goalId);
            if (bookPercent(goal, goalEntries) >= 100){
                this.markCompleted(goalId);
            }
        }
        await this.persist();
    }

    async completeGoal(goalId: string): Promise<void>{
        await this.initialize();
        this.markCompleted(goalId);
        await this.persist();
    }

    async deleteGoal(goalId: string): Promise<void> {
        await this.initialize();

        this.goalsState.update((goals) => goals.filter((goal) => goal.id !== goalId));
        this.entriesState.update((entries) => entries.filter((entry) => entry.goalId !== goalId));


        await this.persist();
    }

    private markCompleted(goalId: string): void {
        this.goalsState.update((goals) => 
            goals.map((goal) => (goal.id === goalId ? { ...goal, active: false} : goal)),
        );
    }

    private async load(): Promise<void> {
        try {
            const goals = await this.readArray<Goal>(this.goalsKey);
            const entries = await this.readArray<Entry>(this.entriesKey);

            this.goalsState.set(goals ?? TEST_GOALS);
            this.entriesState.set(entries ?? TEST_ENTRIES);
        } catch (error){
            console.error('Ciele sa nepodarilo načítať.', error);
            this.goalsState.set([]);
            this.entriesState.set([]);
        } finally{
            this.initializedState.set(true);
        }
    }

    private async readArray<T>(key: string): Promise<T[] | null> {
        const { value } = await Preferences.get({ key });

        if (value === null) return null;

        const parsed: unknown = JSON.parse(value);

        if (!Array.isArray(parsed)){
            throw new Error(`Uložené dáta pod kľúčom "${key}" nie sú pole.`);
        }

        return parsed as T[];
    }

    private async persist(): Promise<void> {
        await Preferences.set({
            key: this.goalsKey,
            value: JSON.stringify(this.goalsState()),
        });
        await Preferences.set({
            key: this.entriesKey,
            value: JSON.stringify(this.entriesState()),
        });
    }
}