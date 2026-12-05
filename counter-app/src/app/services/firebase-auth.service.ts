import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import type { User } from 'firebase/auth';
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';

import { firebaseAuth } from '../firebase.client';

@Injectable({ providedIn: 'root' })
export class FirebaseAuthService {
  private readonly userState = signal<User | null>(null);
  private readonly readyState = signal(false);

  readonly user = this.userState.asReadonly();
  readonly ready = this.readyState.asReadonly();
  readonly userId = computed(() => this.user()?.uid ?? null);

  constructor() {
    const unsubscribe = onAuthStateChanged(firebaseAuth, (user) => {
      this.userState.set(user?.isAnonymous ? null : user);
      this.readyState.set(true);
    });
    inject(DestroyRef).onDestroy(unsubscribe);
  }

  async register(email: string, password: string): Promise<void> {
    await createUserWithEmailAndPassword(firebaseAuth, email, password);
  }

  async login(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(firebaseAuth, email, password);
  }

  async loginWithGoogle(): Promise<void> {
    await signInWithPopup(firebaseAuth, new GoogleAuthProvider());
  }

  async logout(): Promise<void> {
    await signOut(firebaseAuth);
  }
}
