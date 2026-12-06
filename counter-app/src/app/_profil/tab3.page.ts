import { Component, computed, inject, signal } from '@angular/core';
import { IonButton, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';

import { FirebaseAuthService } from '../services/firebase-auth.service';
import { GoalsService } from '../services/goals.service';

import { goalsOverview, yearOverview } from './profile-stats';

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  imports: [IonButton, IonContent, IonHeader, IonTitle, IonToolbar],
})
export class Tab3Page {
  readonly auth = inject(FirebaseAuthService);
  private readonly goalsService = inject(GoalsService);

  readonly year = new Date().getFullYear();
  readonly currentMonth = new Date().getMonth();
  readonly monthLabels = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];

  readonly overview = computed(() => yearOverview(this.goalsService.goals(), this.goalsService.entries(), this.year));
  readonly goalsSummary = computed(() => goalsOverview(this.goalsService.goals()));

  // výška stĺpca v % podľa najsilnejšieho mesiaca
  readonly monthBars = computed(() => {
    const months = this.overview().months;
    const max = Math.max(...months, 1);
    return months.map((count, index) => ({
      count,
      label: this.monthLabels[index],
      height: Math.round((count / max) * 100),
      current: index === this.currentMonth,
    }));
  });

  readonly signingOut = signal(false);
  readonly logoutError = signal('');

  readonly profile = computed(() => {
    const user = this.auth.user();
    if (!user) {
      return null;
    }

    const name = user.displayName || user.email?.split('@')[0] || 'Používateľ';
    const initials = name
      .split(/[\s._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('');
    const created = user.metadata.creationTime ? new Date(user.metadata.creationTime) : null;

    return {
      name,
      initials,
      email: user.email ?? '',
      photo: user.photoURL,
      provider: user.providerData[0]?.providerId === 'google.com' ? 'Google' : 'E-mail',
      since: created ? created.toLocaleDateString('sk-SK', { month: 'long', year: 'numeric' }) : '',
    };
  });

  async logout(): Promise<void> {
    if (this.signingOut()) {
      return;
    }

    this.logoutError.set('');
    this.signingOut.set(true);
    try {
      await this.auth.logout();
    } catch {
      this.logoutError.set('Odhlásenie sa nepodarilo. Skús to znova.');
    } finally {
      this.signingOut.set(false);
    }
  }
}
