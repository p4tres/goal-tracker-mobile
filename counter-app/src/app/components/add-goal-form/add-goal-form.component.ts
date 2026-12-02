import { Component, output } from "@angular/core";
import type { GoalConfig, GoalType, NewGoal } from "../../models/goal";
import { FormsModule } from '@angular/forms';
import {
  IonButton,
  IonInput,
  IonSelect,
  IonSelectOption,
  IonText,
} from '@ionic/angular';

@Component({
  selector: 'app-add-goal-form',
  templateUrl: './add-goal-form.component.html',
  styleUrls: ['./add-goal-form.component.scss'],
    imports: [
    FormsModule,
    IonButton,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonText,
  ],
})

export class AddGoalFormComponent{
  readonly saved = output<NewGoal>();

  name = '';
  type: GoalType = 'book';
  pagesTotal: number | null = null;
  habitName = '';
  targetKm: number | null = null;

  errorMessage = '';

  save(): void {
    const name = this.name.trim();

    if (!name){
      this.errorMessage = 'Zadaj nazov ciela.';
      return;
    }

    if (this.type === 'book' && (!this.pagesTotal || this.pagesTotal <= 0)){
      this.errorMessage = 'Zadaj platný počet strán (väčší ako 0).';
      return;
    }

    if (this.type === 'streak' && !this.habitName.trim()){
      this.errorMessage = 'Zadaj názov návyku.';
      return;
    }

    if (this.type === 'running' && (!this.targetKm || this.targetKm <= 0)){
      this.errorMessage = 'Zadaj platný mesačný cieľ (väčší ako 0).';
      return;
    }

    let config: GoalConfig = {};
    if (this.type === 'book') config = {pages_total: this.pagesTotal! };
    if (this.type === 'streak') config = { habit_name: this.habitName.trim() };
    if (this.type === 'running') config = { target_km_per_month: this.targetKm! };

    this.saved.emit({ name, type: this.type, config });

    this.name = '';
    this.pagesTotal = null;
    this.habitName = '';
    this.targetKm = null;
    this.errorMessage = '';
  }
}