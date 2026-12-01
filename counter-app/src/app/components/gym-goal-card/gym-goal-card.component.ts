import { Component, input } from "@angular/core";
import { DatePipe } from "@angular/common";
import { IonCard, IonCardContent, IonCardHeader, IonCardTitle } from "@ionic/angular";
import { Goal } from "../../models/goal";
import { Entry } from "../../models/entry";

@Component({
  selector: 'app-gym-goal-card',
  templateUrl: './gym-goal-card.component.html',
  styleUrls: ['./gym-goal-card.component.scss'],
  imports: [DatePipe, IonCard, IonCardContent, IonCardHeader, IonCardTitle]
})

export class GymGoalCardComponent{
  readonly goal = input.required<Goal>();
  readonly entries = input.required<Entry[]>();
}