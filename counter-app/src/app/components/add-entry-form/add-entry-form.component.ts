import { Component, input, output } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { IonButton, IonInput, IonText } from "@ionic/angular";

import type { Entry, EntryData, NewEntry} from "../../models/entry";
import type { Goal } from "../../models/goal";
import { hasEntryToday } from "../../utils/goal-stats";

@Component({
  selector: 'app-add-entry-form',
  templateUrl: './add-entry-form.component.html',
  styleUrls: ['./add-entry-form.component.scss'],
  imports: [FormsModule, IonButton, IonInput, IonText],
})
export class AddEntryFormComponent{
  readonly goal = input.required<Goal>();
  readonly entries = input.required<Entry[]>();
  readonly saved = output<NewEntry>();

  pagesRead: number | null = null;

  errorMessage = '';

  streakDoneToday(): boolean{
    return this.goal().type === 'streak' && hasEntryToday(this.entries());
  }

  save(): void{
    const type = this.goal().type;

    if (type === 'book' && (!this.pagesRead || this.pagesRead <= 0)){
      this.errorMessage = 'Zadaj platný počet prečítaných strán.';
      return;
    }

    let data: EntryData = {};
    if (type === 'book') data = {pages_read: this.pagesRead! };

    this.saved.emit({ type, data });

    this.pagesRead = null;
    this.errorMessage = '';
  }

  saveStreak(status: 'ok' | 'relapse'): void{
    this.saved.emit({ type: 'streak', data: { status }});
  }
}