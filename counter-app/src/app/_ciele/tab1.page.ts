import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Goal, GoalType } from '../models/goal';
import { Entry } from "../models/entry";
import { BookGoalCardComponent } from "../components/book-goal-card/book-goal-card.component";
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
} from '@ionic/angular';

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
  ],
})

export class Tab1Page {
  selectedType: GoalType = 'book';

  goals: Goal[] = [
    { id: 1, name: 'Duna', type: 'book', active: true, config: { pages_total: 412 } },
    { id: 2, name: 'Pán prsteňov', type: 'book', active: false, config: { pages_total: 1200 } },
    { id: 3, name: 'Bez cukru', type: 'streak', active: true, config: { habit_name: 'Žiadny cukor' } },
    { id: 4, name: '100 km v decembri', type: 'running', active: true, config: { target_km_per_month: 100 } },
    { id: 5, name: 'Cecky', type: 'gym', active: true, config: {} },
  ];

  entries: Entry[] = [
    { id: 1, goalId: 1, date: '2026-11-20', type: 'book', data: { pages_read: 30 } },
    { id: 2, goalId: 1, date: '2026-11-22', type: 'book', data: { pages_read: 45 } },
    { id: 3, goalId: 2, date: '2026-10-01', type: 'book', data: { pages_read: 1200 } },
  ];

  entriesFor(goal: Goal): Entry[] {
    return this.entries.filter((entry) => entry.goalId === goal.id);
  }

  activeGoals(): Goal[] {
    return this.goals.filter(
      (goal) => goal.active && goal.type === this.selectedType,
    );
  }
}