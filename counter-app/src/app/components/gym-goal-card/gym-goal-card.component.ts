import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { IonCard, IonCardContent, IonCardHeader, IonCardTitle } from '@ionic/angular';

import type { Entry } from '../../models/entry';
import type { Goal } from '../../models/goal';

@Component({
  selector: 'app-gym-goal-card',
  templateUrl: './gym-goal-card.component.html',
  styleUrls: ['./gym-goal-card.component.scss'],
  imports: [DatePipe, IonCard, IonCardContent, IonCardHeader, IonCardTitle],
})
export class GymGoalCardComponent {
  readonly goal = input.required<Goal>();
  readonly entries = input.required<Entry[]>();
}
