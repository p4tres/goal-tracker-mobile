import type { OnInit } from '@angular/core';
import { Component, computed, inject, input } from '@angular/core';
import { IonBackButton, IonButtons, IonContent, IonHeader, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular';

import { BookGoalCardComponent } from '../../components/book-goal-card/book-goal-card.component';
import { GymGoalCardComponent } from '../../components/gym-goal-card/gym-goal-card.component';
import { RunningGoalCardComponent } from '../../components/running-goal-card/running-goal-card.component';
import { StreakGoalCardComponent } from '../../components/streak-goal-card/streak-goal-card.component';
import type { Entry } from '../../models/entry';
import type { Goal } from '../../models/goal';
import { GoalsService } from '../../services/goals.service';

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
  ],
})
export class GoalDetailPage implements OnInit {
  private readonly goalService = inject(GoalsService);
  readonly id = input.required<string>();

  readonly loaded = this.goalService.initialized;

  readonly goal = computed<Goal | null>(() => this.goalService.goals().find((goal) => goal.id === this.id()) ?? null);

  readonly entries = computed<Entry[]>(() => this.goalService.entries().filter((entry) => entry.goalId === this.id()));

  async ngOnInit(): Promise<void> {
    await this.goalService.initialize();
  }
}
