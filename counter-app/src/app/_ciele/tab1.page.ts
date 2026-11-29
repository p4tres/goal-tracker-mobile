import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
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
} from '@ionic/angular';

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
  ],
})

export class Tab1Page{
  selectedType = 'book';

  goals = [
    {id : 1, name: 'Duna', type: 'book', active: true},
    {id : 2, name: 'Pan prstenov', type: 'book', active: false},
    {id : 1, name: 'Bez cukru', type: 'streak', active: true},
    {id : 1, name: '100 km v decembri', type: 'running', active: true},
    {id : 1, name: 'Cecky', type: 'gym', active: true},
  ]

  activeGoals(){
    return this.goals.filter(
      (goal) => goal.active && goal.type === this.selectedType,
    );
  }
}