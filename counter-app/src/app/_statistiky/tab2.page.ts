import type { OnInit } from '@angular/core';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonSelect, IonSelectOption, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular';

import { ChartComponent } from '../components/chart/chart.component';
import type { Goal } from '../models/goal';
import { GoalsService } from '../services/goals.service';
import { bookProgress, gymPerWeek, runningDistances, runningPaces } from '../utils/chart-data';
import { currentStreak } from '../utils/goal-stats';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  imports: [
    FormsModule,
    IonContent,
    IonHeader,
    IonSelect,
    IonSelectOption,
    IonSpinner,
    IonTitle,
    IonToolbar,
    ChartComponent,
  ],
})
export class Tab2Page implements OnInit {
  private readonly goalsService = inject(GoalsService);

  readonly goals = this.goalsService.goals;
  readonly loaded = this.goalsService.initialized;
  readonly selectedGoalId = signal<string | null>(null);

  readonly selectedGoal = computed<Goal | null>(() => {
    const goals = this.goals();
    return goals.find((goal) => goal.id === this.selectedGoalId()) ?? goals[0] ?? null;
  });

  readonly selectedEntries = computed(() => {
    const goal = this.selectedGoal();
    return goal ? this.goalsService.entries().filter((entry) => entry.goalId === goal.id) : [];
  });

  readonly bookSeries = computed(() => bookProgress(this.selectedEntries()));
  readonly distanceSeries = computed(() => runningDistances(this.selectedEntries()));
  readonly paceSeries = computed(() => runningPaces(this.selectedEntries()));
  readonly gymSeries = computed(() => gymPerWeek(this.selectedEntries()));
  readonly streak = computed(() => currentStreak(this.selectedEntries()));

  async ngOnInit(): Promise<void> {
    await this.goalsService.initialize();
  }
}
