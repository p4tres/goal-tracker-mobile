import type { ElementRef, OnDestroy } from '@angular/core';
import { afterRenderEffect, Component, input, viewChild } from '@angular/core';
import { Chart, registerables } from 'chart.js';

import type { ChartSeries } from '../../utils/chart-data';

Chart.register(...registerables);

@Component({
  selector: 'app-chart',
  templateUrl: './chart.component.html',
  styleUrls: ['./chart.component.scss'],
})
export class ChartComponent implements OnDestroy {
  readonly type = input.required<'line' | 'bar'>();
  readonly series = input.required<ChartSeries>();
  readonly label = input('');
  readonly color = input('#3880ff');
  readonly reverseY = input(false);

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private chart: Chart | null = null;

  constructor() {
    afterRenderEffect(() => {
      const series = this.series();
      const color = this.color();
      const reverseY = this.reverseY();

      this.chart?.destroy();
      this.chart = new Chart(this.canvas().nativeElement, {
        type: this.type(),
        data: {
          labels: series.labels,
          datasets: [
            {
              label: this.label(),
              data: series.values,
              backgroundColor: color,
              borderColor: color,
              tension: 0.3,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: { y: { reverse: reverseY, beginAtZero: !reverseY } },
        },
      });
    });
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }
}
