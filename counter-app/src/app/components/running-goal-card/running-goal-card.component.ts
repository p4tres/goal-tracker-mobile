import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { IonCard, IonCardHeader, IonCardTitle, IonCardContent } from '@ionic/angular';

import type { Entry } from '../../models/entry';
import type { Goal } from '../../models/goal';
import { monthKm, runningPercent } from '../../utils/goal-stats';

@Component({
  selector: 'app-running-goal-card',
  templateUrl: './running-goal-card.component.html',
  styleUrls: ['./running-goal-card.component.scss'],
  imports: [IonCard, IonCardHeader, IonCardTitle, IonCardContent, DatePipe],
})
export class RunningGoalCardComponent {
  readonly goal = input.required<Goal>();
  readonly entries = input.required<Entry[]>();

  kmThisMonth(): number {
    return Math.round(monthKm(this.entries()) * 10) / 10;
  }

  percent(): number {
    return runningPercent(this.goal(), this.entries());
  }
}
