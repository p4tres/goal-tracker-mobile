import { Component, computed, inject, signal } from '@angular/core';
import { IonButton, IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';

import { FirebaseAuthService } from '../services/firebase-auth.service';

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  imports: [IonButton, IonContent, IonHeader, IonTitle, IonToolbar],
})
export class Tab3Page {
  readonly auth = inject(FirebaseAuthService);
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
