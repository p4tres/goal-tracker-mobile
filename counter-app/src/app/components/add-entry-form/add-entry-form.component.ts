import { Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonButton, IonInput, IonText } from '@ionic/angular';

import type { Entry, EntryData, NewEntry } from '../../models/entry';
import type { Goal } from '../../models/goal';
import { hasEntryToday } from '../../utils/goal-stats';

interface SetForm {
  reps: number | null;
  weight: number | null;
}

interface ExerciseForm {
  name: string;
  sets: SetForm[];
}

function emptySet(): SetForm {
  return { reps: null, weight: null };
}

function emptyExercise(): ExerciseForm {
  return { name: '', sets: [emptySet()] };
}

@Component({
  selector: 'app-add-entry-form',
  templateUrl: './add-entry-form.component.html',
  styleUrls: ['./add-entry-form.component.scss'],
  imports: [FormsModule, IonButton, IonInput, IonText],
})
export class AddEntryFormComponent {
  readonly goal = input.required<Goal>();
  readonly entries = input.required<Entry[]>();
  readonly saved = output<NewEntry>();

  pagesRead: number | null = null;

  runName = '';
  distanceKm: number | null = null;
  durationMin: number | null = null;
  durationSec: number | null = null;
  durationCs: number | null = null;
  pace = '';
  avgHeartRate: number | null = null;
  elevationGain: number | null = null;

  trainingName = '';
  exercises: ExerciseForm[] = [emptyExercise()];

  errorMessage = '';

  streakDoneToday(): boolean {
    return this.goal().type === 'streak' && hasEntryToday(this.entries());
  }

  save(): void {
    const type = this.goal().type;

    if (type === 'book' && (!this.pagesRead || this.pagesRead <= 0)) {
      this.errorMessage = 'Zadaj platný počet prečítaných strán.';
      return;
    }

    if (type === 'running' && (!this.distanceKm || this.distanceKm <= 0)) {
      this.errorMessage = 'Zadaj platnú vzdialenosť.';
      return;
    }
    if (type === 'gym') {
      const invalid = this.exercises.some(
        (exercise) =>
          !exercise.name.trim() ||
          exercise.sets.some((set) => !set.reps || set.reps <= 0 || set.weight === null || set.weight < 0),
      );

      if (invalid) {
        this.errorMessage = 'Vyplň názov cviku a pri každej sérii opakovania a váhu.';
        return;
      }
    }

    let data: EntryData = {};
    if (type === 'book') data = { pages_read: this.pagesRead! };

    if (type === 'running') {
      data = {
        name: this.runName.trim() || 'Beh',
        distance_km: this.distanceKm!,
      };

      const duration = this.formatDuration();
      if (duration) data.duration = duration;
      if (this.pace.trim()) data.pace = this.pace.trim();
      if (this.avgHeartRate !== null) data.avg_heart_rate = this.avgHeartRate;
      if (this.elevationGain !== null) data.elevation_gain = this.elevationGain;
    }

    if (type === 'gym') {
      data = {
        name: this.trainingName.trim() || 'Tréning',
        exercises: this.exercises.map((exercise) => ({
          name: exercise.name.trim(),
          sets: exercise.sets.map((set) => ({
            reps: set.reps!,
            weight: set.weight!,
          })),
        })),
      };
    }

    this.saved.emit({ type, data });

    this.pagesRead = null;
    this.errorMessage = '';

    this.runName = '';
    this.distanceKm = null;
    this.durationMin = null;
    this.durationSec = null;
    this.durationCs = null;
    this.pace = '';
    this.avgHeartRate = null;
    this.elevationGain = null;

    this.trainingName = '';
    this.exercises = [emptyExercise()];
  }

  saveStreak(status: 'ok' | 'relapse'): void {
    this.saved.emit({ type: 'streak', data: { status } });
  }

  addExercise(): void {
    this.exercises.push(emptyExercise());
  }

  removeExercise(index: number): void {
    this.exercises.splice(index, 1);
  }

  addSet(exercise: ExerciseForm): void {
    const last = exercise.sets[exercise.sets.length - 1];
    exercise.sets.push({ ...last });
  }

  removeSet(exercise: ExerciseForm, index: number): void {
    exercise.sets.splice(index, 1);
  }

  private formatDuration(): string {
    if (!this.durationMin && !this.durationSec && !this.durationCs) return '';

    const twoDigits = (value: number | null) => String(value ?? 0).padStart(2, '0');
    return `${this.durationMin ?? 0}:${twoDigits(this.durationSec)}:${twoDigits(this.durationCs)}`;
  }
}
