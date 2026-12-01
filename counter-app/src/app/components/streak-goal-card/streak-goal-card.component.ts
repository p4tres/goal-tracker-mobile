import { Component, input } from "@angular/core";
import { IonCard, IonCardHeader, IonCardTitle, IonCardContent } from "@ionic/angular";

import type { Entry } from "../../models/entry";
import type { Goal } from "../../models/goal";
import { currentStreak } from "../../utils/goal-stats";

@Component({
  selector: 'app-streak-goal-card',
  templateUrl: './streak-goal-card.component.html',
  styleUrls: ['./streak-goal-card.component.scss'],
  imports: [IonCard, IonCardHeader, IonCardTitle, IonCardContent],
})

export class StreakGoalCardComponent{
  readonly goal = input.required<Goal>();
  readonly entries = input.required<Entry[]>();

  current(): number{
    return currentStreak(this.entries());
  }
}