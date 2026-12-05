import { Component, inject, signal } from '@angular/core';
import type { NgForm } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import {
  IonApp,
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonRouterOutlet,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { FirebaseError } from 'firebase/app';

import { FirebaseAuthService } from './services/firebase-auth.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [
    FormsModule,
    IonApp,
    IonButton,
    IonContent,
    IonHeader,
    IonInput,
    IonRouterOutlet,
    IonSpinner,
    IonTitle,
    IonToolbar,
  ],
})
export class AppComponent {
  readonly auth = inject(FirebaseAuthService);
  readonly busy = signal(false);
  readonly errorMessage = signal('');
  registering = false;
  email = '';
  password = '';

  toggleMode(): void {
    this.registering = !this.registering;
    this.errorMessage.set('');
    this.password = '';
  }

  async submit(form: NgForm): Promise<void> {
    const email = this.email.trim();
    if (form.invalid || !email) {
      return;
    }

    await this.run(() =>
      this.registering ? this.auth.register(email, this.password) : this.auth.login(email, this.password),
    );
  }

  async loginWithGoogle(): Promise<void> {
    await this.run(() => this.auth.loginWithGoogle());
  }

  private async run(action: () => Promise<void>): Promise<void> {
    if (this.busy()) {
      return;
    }

    this.errorMessage.set('');
    this.busy.set(true);
    try {
      await action();
      this.password = '';
      this.registering = false;
    } catch (error) {
      this.errorMessage.set(this.messageFor(error));
    } finally {
      this.busy.set(false);
    }
  }

  private messageFor(error: unknown): string {
    const code = error instanceof FirebaseError ? error.code : '';
    switch (code) {
      case 'auth/invalid-email':
        return 'Zadaj platnú e-mailovú adresu.';
      case 'auth/invalid-credential':
      case 'auth/user-not-found':
      case 'auth/wrong-password':
        return 'Skontroluj e-mail a heslo.';
      case 'auth/email-already-in-use':
        return 'Účet sa nepodarilo vytvoriť. Ak ho už máš, prihlás sa.';
      case 'auth/weak-password':
      case 'auth/password-does-not-meet-requirements':
        return 'Heslo musí mať aspoň 6 znakov.';
      case 'auth/network-request-failed':
        return 'Skontroluj pripojenie na internet a skús to znova.';
      case 'auth/popup-closed-by-user':
        return 'Okno prihlásenia bolo zatvorené.';
      case 'auth/popup-blocked':
        return 'Prehliadač zablokoval okno prihlásenia.';
      case 'auth/account-exists-with-different-credential':
        return 'K tomuto e-mailu už existuje účet. Použi pôvodný spôsob prihlásenia.';
      default:
        return 'Akciu sa nepodarilo dokončiť.';
    }
  }
}
