import { computed, effect, inject, Injectable, signal } from '@angular/core';
import type { CollectionReference } from 'firebase/firestore';
import { addDoc, collection, doc, onSnapshot, orderBy, query, updateDoc, writeBatch } from 'firebase/firestore';

import { firestore } from '../firebase.client';
import type { Entry, NewEntry } from '../models/entry';
import type { Goal, NewGoal } from '../models/goal';
import { bookPercent } from '../utils/goal-stats';

import { FirebaseAuthService } from './firebase-auth.service';

@Injectable({
  providedIn: 'root',
})
export class GoalsService {
  private readonly auth = inject(FirebaseAuthService);

  // komu patria práve načítané dáta (CV9 3.1)
  private readonly owner = signal<string | null>(null);
  private readonly goalsState = signal<Goal[]>([]);
  private readonly entriesState = signal<Entry[]>([]);
  private readonly goalsLoaded = signal(false);
  private readonly entriesLoaded = signal(false);
  private readonly errorState = signal('');

  readonly initialized = computed(
    () => this.owner() === this.auth.userId() && this.goalsLoaded() && this.entriesLoaded(),
  );
  readonly goals = computed(() => (this.initialized() ? this.goalsState() : []));
  readonly entries = computed(() => (this.initialized() ? this.entriesState() : []));
  readonly errorMessage = computed(() => (this.owner() === this.auth.userId() ? this.errorState() : ''));

  // pri zmene účtu odpojí starých posluchačov a pripojí nových (CV8 6 + CV9 3.1)
  constructor() {
    effect((onCleanup) => {
      const uid = this.auth.userId();
      this.owner.set(uid);
      this.goalsState.set([]);
      this.entriesState.set([]);
      this.errorState.set('');

      if (uid === null) {
        this.goalsLoaded.set(true);
        this.entriesLoaded.set(true);
        return;
      }

      this.goalsLoaded.set(false);
      this.entriesLoaded.set(false);

      const stopGoals = onSnapshot(
        query(this.goalsRef(uid), orderBy('createdAt', 'desc')),
        (snapshot) => {
          this.goalsState.set(snapshot.docs.map((item) => ({ ...item.data(), id: item.id }) as Goal));
          this.goalsLoaded.set(true);
        },
        (error) => {
          console.error(error);
          this.errorState.set('Ciele sa nepodarilo načítať.');
          this.goalsLoaded.set(true);
        },
      );

      const stopEntries = onSnapshot(
        query(this.entriesRef(uid), orderBy('date', 'asc')),
        (snapshot) => {
          this.entriesState.set(snapshot.docs.map((item) => ({ ...item.data(), id: item.id }) as Entry));
          this.entriesLoaded.set(true);
        },
        (error) => {
          console.error(error);
          this.errorState.set('Záznamy sa nepodarilo načítať.');
          this.entriesLoaded.set(true);
        },
      );

      onCleanup(() => {
        stopGoals();
        stopEntries();
      });
    });
  }

  // Tab1 a Tab2 ju volajú z CV4; dáta teraz načítava posluchač podľa prihláseného účtu.
  initialize(): Promise<void> {
    return Promise.resolve();
  }

  async addGoal(newGoal: NewGoal): Promise<void> {
    await this.write('Cieľ sa nepodarilo uložiť.', async (uid) => {
      await addDoc(this.goalsRef(uid), { ...newGoal, active: true, createdAt: new Date().toISOString() });
    });
  }

  async addEntry(goalId: string, newEntry: NewEntry): Promise<void> {
    await this.write('Záznam sa nepodarilo uložiť.', async (uid) => {
      const data = { ...newEntry, goalId, date: new Date().toISOString() };
      const ref = await addDoc(this.entriesRef(uid), data);

      // kniha na 100 % sa dokončí sama (ako pred CV8)
      const goal = this.goalsState().find((item) => item.id === goalId);
      if (goal?.type === 'book' && goal.active) {
        const others = this.entriesState().filter((item) => item.goalId === goalId && item.id !== ref.id);
        if (bookPercent(goal, [...others, { ...data, id: ref.id }]) >= 100) {
          await updateDoc(doc(this.goalsRef(uid), goalId), { active: false });
        }
      }
    });
  }

  async completeGoal(goalId: string): Promise<void> {
    await this.write('Cieľ sa nepodarilo dokončiť.', async (uid) => {
      await updateDoc(doc(this.goalsRef(uid), goalId), { active: false });
    });
  }

  // zmaže cieľ aj všetky jeho záznamy naraz (CV8 5 + bonus writeBatch)
  async deleteGoal(goalId: string): Promise<void> {
    await this.write('Cieľ sa nepodarilo zmazať.', async (uid) => {
      const batch = writeBatch(firestore);
      batch.delete(doc(this.goalsRef(uid), goalId));
      for (const entry of this.entriesState().filter((item) => item.goalId === goalId)) {
        batch.delete(doc(this.entriesRef(uid), entry.id));
      }
      await batch.commit();
    });
  }

  // spoločná obsluha zápisu: iba pre prihláseného, chyba iba pre aktuálny účet (CV9 3.3)
  private async write(message: string, action: (uid: string) => Promise<void>): Promise<void> {
    const uid = this.auth.userId();
    if (uid === null) {
      return;
    }

    this.errorState.set('');
    try {
      await action(uid);
    } catch (error) {
      console.error(error);
      if (this.auth.userId() === uid) {
        this.errorState.set(message);
      }
    }
  }

  private goalsRef(uid: string): CollectionReference {
    return collection(firestore, 'users', uid, 'goals');
  }

  private entriesRef(uid: string): CollectionReference {
    return collection(firestore, 'users', uid, 'entries');
  }
}
