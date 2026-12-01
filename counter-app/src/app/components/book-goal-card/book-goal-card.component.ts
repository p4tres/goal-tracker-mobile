import { Component, input } from "@angular/core";
import { IonCard, IonCardHeader, IonCardTitle, IonCardContent } from "@ionic/angular";

import type { Entry } from "../../models/entry";
import type { Goal } from "../../models/goal";
import { bookPercent, countPagesRead } from "../../utils/goal-stats";


@Component({
  selector: 'app-book-goal-card',
  templateUrl: './book-goal-card.component.html',
  styleUrls: ['./book-goal-card.component.scss'],
  imports: [IonCard, IonCardHeader, IonCardTitle, IonCardContent],
})

export class BookGoalCardComponent {
  readonly goal = input.required<Goal>();
  readonly entries = input.required<Entry[]>();

  pagesRead(): number{
    return countPagesRead(this.entries());
  }

  percent(): number{
    return bookPercent(this.goal(), this.entries());
  }
}
