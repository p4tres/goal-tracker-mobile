import { NgTemplateOutlet } from '@angular/common';
import type { OnInit } from '@angular/core';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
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
  IonSpinner,
  IonAccordion,
  IonAccordionGroup,
  AlertController,
} from '@ionic/angular';

import { AddEntryFormComponent } from '../components/add-entry-form/add-entry-form.component';
import { AddGoalFormComponent } from '../components/add-goal-form/add-goal-form.component';
import { BookGoalCardComponent } from '../components/book-goal-card/book-goal-card.component';
import { GymGoalCardComponent } from '../components/gym-goal-card/gym-goal-card.component';
import { RunningGoalCardComponent } from '../components/running-goal-card/running-goal-card.component';
import { StreakGoalCardComponent } from '../components/streak-goal-card/streak-goal-card.component';
import type { Entry, NewEntry } from '../models/entry';
import type { Goal, GoalType, NewGoal } from '../models/goal';
import { GoalsService } from '../services/goals.service';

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
    IonSpinner,
    AddGoalFormComponent,
    AddEntryFormComponent,
    IonAccordion,
    IonAccordionGroup,
    NgTemplateOutlet,
  ],
})
export class Tab1Page implements OnInit {
  private readonly alertController = inject(AlertController);

  async ngOnInit(): Promise<void> {
    await this.goalsService.initialize();
  }

  loaded(): boolean {
    return this.goalsService.initialized();
  }
  private readonly goalsService = inject(GoalsService);

  selectedType: GoalType = 'book';
  isAddGoalOpen = false;
  entryModalGoal: Goal | null = null;

  entriesFor(goal: Goal): Entry[] {
    return this.goalsService.entries().filter((entry) => entry.goalId === goal.id);
  }

  activeGoals(): Goal[] {
    return this.goalsService.goals().filter((goal) => goal.active && goal.type === this.selectedType);
  }

  completedGoals(): Goal[] {
    return this.goalsService.goals().filter((goal) => !goal.active && goal.type === this.selectedType);
  }

  async onGoalAdded(newGoal: NewGoal): Promise<void> {
    this.isAddGoalOpen = false;
    this.selectedType = newGoal.type;
    await this.goalsService.addGoal(newGoal);
  }

  async onEntryAdded(newEntry: NewEntry): Promise<void> {
    if (!this.entryModalGoal) return;

    const goalId = this.entryModalGoal.id;
    this.entryModalGoal = null;
    await this.goalsService.addEntry(goalId, newEntry);
  }

  async confirmDelete(goal: Goal): Promise<void> {
    const alert = await this.alertController.create({
      header: 'Zmazať cieľ?',
      message: `Cieľ „${goal.name}“ aj všetky jeho záznamy sa natvrvalo zmažú.`,
      buttons: [
        { text: 'Zrušiť', role: 'cancel' },
        { text: 'Zmazať', role: 'destructive' },
      ],
    });

    await alert.present();
    const { role } = await alert.onDidDismiss();

    if (role === 'destructive') {
      await this.goalsService.deleteGoal(goal.id);
    }
  }
}
