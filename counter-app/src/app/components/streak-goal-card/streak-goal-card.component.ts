import { Component, computed, input, signal } from '@angular/core';
import { IonButton, IonCard, IonCardContent, IonCardHeader, IonCardTitle } from '@ionic/angular';

import type { Entry } from '../../models/entry';
import type { Goal } from '../../models/goal';
import { currentStreak } from '../../utils/goal-stats';
import { buildMonth } from '../../utils/streak-calendar';

function currentMonth(): { year: number, month: number }{
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() };
}

@Component({
  selector: 'app-streak-goal-card',
  templateUrl: './streak-goal-card.component.html',
  styleUrls: ['./streak-goal-card.component.scss'],
  imports: [IonButton, IonCard, IonCardHeader, IonCardTitle, IonCardContent],
})

export class StreakGoalCardComponent{
  readonly goal = input.required<Goal>();
  readonly entries = input.required<Entry[]>();

  readonly weekdays = ['Po', 'Ut', 'St', 'Št', 'Pi', 'So', 'Ne'];

  private readonly viewed = signal(currentMonth());

  readonly month = computed(() => buildMonth(this.entries(), this.viewed().year, this.viewed().month));
  readonly blanks = computed(() => Array.from({ length: this.month().leadingBlanks }));

  current(): number{
    return currentStreak(this.entries());
  }

  previousMonth(): void{
    this.viewed.update(({ year, month }) => 
    month === 0 ? { year: year - 1, month: 11 } : { year, month: month - 1},);
  }

  nextMonth(): void{
    this.viewed.update(({ year, month }) => 
    month === 11 ? { year: year + 1, month: 0 } : { year, month: month + 1 },);
  }
}