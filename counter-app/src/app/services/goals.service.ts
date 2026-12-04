import { Injectable, signal } from "@angular/core";
import { Preferences } from "@capacitor/preferences";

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
        await this.persist();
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