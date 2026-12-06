import { NgTemplateOutlet } from '@angular/common';
import type { OnInit } from '@angular/core';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  IonAccordion,
  IonAccordionGroup,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonRouterLink,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';

import { AddGoalFormComponent } from '../components/add-goal-form/add-goal-form.component';
import type { Entry } from '../models/entry';
import type { Goal, GoalType, NewGoal } from '../models/goal';
import { GoalsService } from '../services/goals.service';
import type { GoalSummary } from '../utils/goal-stats';
import { goalSummary } from '../utils/goal-stats';

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  imports: [
    FormsModule,
    NgTemplateOutlet,
    RouterLink,
    IonRouterLink,
    IonAccordion,
    IonAccordionGroup,
    IonButton,
    IonButtons,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonModal,
    IonSegment,
    IonSegmentButton,
    IonSpinner,
    IonTitle,
    IonToolbar,
    AddGoalFormComponent,
  ],
})
export class Tab1Page implements OnInit {
  private readonly goalsService = inject(GoalsService);

  selectedType: GoalType = 'book';
  isAddGoalOpen = false;

  async ngOnInit(): Promise<void> {
    await this.goalsService.initialize();
  }

  loaded(): boolean {
    return this.goalsService.initialized();
  }

  entriesFor(goal: Goal): Entry[] {
    return this.goalsService.entries().filter((entry) => entry.goalId === goal.id);
  }

  activeGoals(): Goal[] {
    return this.goalsService.goals().filter((goal) => goal.active && goal.type === this.selectedType);
  }

  completedGoals(): Goal[] {
    return this.goalsService.goals().filter((goal) => !goal.active && goal.type === this.selectedType);
  }

  summaryFor(goal: Goal): GoalSummary {
    return goalSummary(goal, this.entriesFor(goal));
  }

  ringPercent(percent: number): number {
    return Math.min(percent, 100);
  }

  async onGoalAdded(newGoal: NewGoal): Promise<void> {
    this.isAddGoalOpen = false;
    this.selectedType = newGoal.type;
    await this.goalsService.addGoal(newGoal);
  }
}
