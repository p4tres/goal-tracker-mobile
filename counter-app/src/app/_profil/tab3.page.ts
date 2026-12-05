import type { OnInit } from '@angular/core';
import { Component, inject, signal } from '@angular/core';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';

import { FirebaseAuthService } from '../services/firebase-auth.service';

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  imports: [IonHeader, IonToolbar, IonTitle, IonContent],
})
export class Tab3Page implements OnInit {
  readonly auth = inject(FirebaseAuthService);
  readonly authError = signal('');

  async ngOnInit(): Promise<void> {
    try {
      await this.auth.initialize();
    } catch (error) {
      console.error(error);
      this.authError.set('Prihlásenie sa nepodarilo. Skontroluj konfiguráciu.');
    }
  }
}
