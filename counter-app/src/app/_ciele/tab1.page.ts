import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import {
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
  IonButton,
  IonButtons,
  IonModal,
} from '@ionic/angular';

import { BookGoalCardComponent } from "../components/book-goal-card/book-goal-card.component";
import { RunningGoalCardComponent } from "../components/running-goal-card/running-goal-card.component";
import { StreakGoalCardComponent } from "../components/streak-goal-card/streak-goal-card.component";
import { GymGoalCardComponent } from "../components/gym-goal-card/gym-goal-card.component";
import { AddGoalFormComponent } from "../components/add-goal-form/add-goal-form.component";
import { AddEntryFormComponent } from "../components/add-entry-form/add-entry-form.component";
import type { Entry, NewEntry } from "../models/entry";
import type { Goal, GoalType, NewGoal } from '../models/goal';


function daysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString();
}


@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  imports: [
    FormsModule,
    IonContent,
    IonHeader,
    IonLabel,
    IonSegment,
    IonSegmentButton,
    IonTitle,
    IonToolbar,
    IonList,
    IonItem,
    BookGoalCardComponent,
    StreakGoalCardComponent,
    RunningGoalCardComponent,
    GymGoalCardComponent,
    IonButton,
    IonButtons,
    IonModal,
    AddGoalFormComponent,
    AddEntryFormComponent,
  ],
})

export class Tab1Page {
  selectedType: GoalType = 'book';
  isAddGoalOpen = false;
  entryModalGoal: Goal | null = null;

  goals: Goal[] = [
    { id: 1, name: 'Duna', type: 'book', active: true, config: { pages_total: 412 } },
    { id: 2, name: 'Pán prsteňov', type: 'book', active: true, config: { pages_total: 1200 } },
    { id: 3, name: 'Bez cukru', type: 'streak', active: true, config: { habit_name: 'Žiadny cukor' } },
    { id: 4, name: '100 km v decembri', type: 'running', active: true, config: { target_km_per_month: 100 } },
    { id: 5, name: 'Cecky', type: 'gym', active: true, config: {} },
  ];

  entries: Entry[] = [
    { id: 1, goalId: 1, date: '2026-11-20', type: 'book', data: { pages_read: 30 } },
    { id: 2, goalId: 1, date: '2026-11-22', type: 'book', data: { pages_read: 45 } },
    { id: 3, goalId: 2, date: '2026-10-01', type: 'book', data: { pages_read: 1200 } },
    { id: 4, goalId: 3, date: daysAgo(0), type: 'streak', data: { status: 'ok' } },
    { id: 5, goalId: 3, date: daysAgo(1), type: 'streak', data: { status: 'relapse' } },
    { id: 6, goalId: 3, date: daysAgo(2), type: 'streak', data: { status: 'ok' } },
    { id: 7, goalId: 3, date: daysAgo(3), type: 'streak', data: { status: 'relapse' } },
    { id: 8, goalId: 3, date: daysAgo(4), type: 'streak', data: { status: 'ok' } },
    { id: 9, goalId: 4, date: daysAgo(0), type: 'running', data: { name: 'Ranný beh', distance_km: 5.2, pace: '5:30' } },
    { id: 10, goalId: 4, date: daysAgo(2), type: 'running', data: { name: 'Dlhý beh', distance_km: 12, pace: '6:05' } },
    { id: 11, goalId: 4, date: daysAgo(40), type: 'running', data: { name: 'Starý beh', distance_km: 8 } },
    { id: 12, goalId: 5, date: daysAgo(1), type: 'gym', data: { name: 'Push', exercises: [
      { name: 'Bench press', sets: [
        { reps: 8, weight: 80 }, { reps: 7, weight: 90 }, { reps: 6, weight: 90 }, { reps: 6, weight: 80 },
      ] },
      { name: 'Tlaky na ramená', sets: [
        { reps: 10, weight: 30 }, { reps: 10, weight: 35 }, { reps: 9, weight: 35 },
      ] },
    ] } },
    { id: 13, goalId: 5, date: daysAgo(3), type: 'gym', data: { name: 'Nohy', exercises: [
      { name: 'Drep', sets: [
        { reps: 8, weight: 100 }, { reps: 5, weight: 120 }, { reps: 5, weight: 120 },
        { reps: 5, weight: 130 }, { reps: 4, weight: 130 },
      ] },
    ] } },
  ];

  entriesFor(goal: Goal): Entry[] {
    return this.entries.filter((entry) => entry.goalId === goal.id);
  }

  activeGoals(): Goal[] {
    return this.goals.filter(
      (goal) => goal.active && goal.type === this.selectedType,
    );
  }

  onGoalAdded(newGoal: NewGoal): void{
    const nextId = Math.max(0, ...this.goals.map((goal) => goal.id)) + 1;

    this.goals.unshift({ ...newGoal, id: nextId, active:true});
    this.selectedType = newGoal.type;
    this.isAddGoalOpen = false;
  }

  onEntryAdded(newEntry: NewEntry):void{
    if (!this.entryModalGoal) return;

    const nextId = Math.max(0, ...this.entries.map((entry) => entry.id)) + 1;

    this.entries.push({
      ...newEntry,
      id: nextId,
      goalId: this.entryModalGoal.id,
      date: new Date().toISOString(),
    });
    this.entryModalGoal = null;
  }
}