import type { OnInit } from '@angular/core';
import { Component, computed, inject, input } from '@angular/core';
import {
  AlertController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonModal,
  IonSpinner,
  IonTitle,
  IonToolbar,
  NavController,
} from '@ionic/angular';

import { AddEntryFormComponent } from '../../components/add-entry-form/add-entry-form.component';
import { BookGoalCardComponent } from '../../components/book-goal-card/book-goal-card.component';
import { ChartComponent } from '../../components/chart/chart.component';
import { GymGoalCardComponent } from '../../components/gym-goal-card/gym-goal-card.component';
import { RunningGoalCardComponent } from '../../components/running-goal-card/running-goal-card.component';
import { StreakGoalCardComponent } from '../../components/streak-goal-card/streak-goal-card.component';
import type { Entry, NewEntry } from '../../models/entry';
import type { Goal } from '../../models/goal';
import { GoalsService } from '../../services/goals.service';
import { bookProgress, gymPerWeek, runningDistances, runningPaces } from '../../utils/chart-data';

@Component({
  selector: 'app-goal-detail',
  templateUrl: 'goal-detail.page.html',
  styleUrls: ['goal-detail.page.scss'],
  imports: [
    IonBackButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonSpinner,
    IonTitle,
    IonToolbar,
    BookGoalCardComponent,
    GymGoalCardComponent,
    RunningGoalCardComponent,
    StreakGoalCardComponent,
    IonButton,
    IonModal,
    AddEntryFormComponent,
    ChartComponent,
  ],
})
export class GoalDetailPage implements OnInit {
  private readonly goalService = inject(GoalsService);
  private readonly alertController = inject(AlertController);
  private readonly navController = inject(NavController);

  isEntryOpen = false;
  readonly id = input.required<string>();

  readonly loaded = this.goalService.initialized;

  readonly goal = computed<Goal | null>(() => this.goalService.goals().find((goal) => goal.id === this.id()) ?? null);

  readonly entries = computed<Entry[]>(() => this.goalService.entries().filter((entry) => entry.goalId === this.id()));

  readonly bookSeries = computed(() => bookProgress(this.entries()));
  readonly distanceSeries = computed(() => runningDistances(this.entries()));
  readonly paceSeries = computed(() => runningPaces(this.entries()));
  readonly gymSeries = computed(() => gymPerWeek(this.entries()));

  readonly typeColor = computed(() => {
    const goal = this.goal();
    if (!goal) return '#3880ff';
    return getComputedStyle(document.documentElement).getPropertyValue(`--color-${goal.type}`).trim();
  });

  async onEntryAdded(newEntry: NewEntry): Promise<void> {
    this.isEntryOpen = false;
    await this.goalService.addEntry(this.id(), newEntry);
  }

  async confirmDelete(goal: Goal): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Zmazať cieľ?',
      message: `Cieľ „${goal.name}“ aj všetky jeho záznamy sa natrvalo zmažú.`,
      buttons: [
        { text: 'Zrušiť', role: 'cancel' },
        { text: 'Zmazať', role: 'destructive' },
      ],
    });

    await alert.present();
    const { role } = await alert.onDidDismiss();

    if (role === 'destructive') {
      await this.goalService.deleteGoal(goal.id);
      await this.navController.navigateBack('/tabs/tab1');
    }
  }
  async ngOnInit(): Promise<void> {
    await this.goalService.initialize();
  }
}
