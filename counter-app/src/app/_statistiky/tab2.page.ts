import type { OnInit } from '@angular/core';
import { Component, computed, inject } from '@angular/core';
import { IonContent, IonHeader, IonIcon, IonSpinner, IonTitle, IonToolbar } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { barbellOutline, bookOutline, flameOutline, walkOutline } from 'ionicons/icons';

import { ChartComponent } from '../components/chart/chart.component';
import { GoalsService } from '../services/goals.service';
import type { ChartSeries } from '../utils/chart-data';
import { gymPerWeek } from '../utils/chart-data';
import { monthlyOverview } from '../utils/goal-stats';

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  imports: [IonContent, IonHeader, IonIcon, IonSpinner, IonTitle, IonToolbar, ChartComponent],
})
export class Tab2Page implements OnInit {
  private readonly goalsService = inject(GoalsService);

  readonly loaded = this.goalsService.initialized;

  readonly overview = computed(() => monthlyOverview(this.goalsService.goals(), this.goalsService.entries()));

  readonly weeklySeries = computed<ChartSeries>(() => {
    const series = gymPerWeek(this.goalsService.entries());
    return { labels: series.labels.slice(-6), values: series.values.slice(-6) };
  });

  readonly monthLabel = new Date().toLocaleDateString('sk-SK', { month: 'long', year: 'numeric' });

  readonly chartColor =
    getComputedStyle(document.documentElement).getPropertyValue('--ion-color-primary').trim() || '#3880ff';

  constructor() {
    addIcons({ bookOutline, walkOutline, barbellOutline, flameOutline });
  }

  async ngOnInit(): Promise<void> {
    await this.goalsService.initialize();
  }
}
