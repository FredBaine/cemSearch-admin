import { Injectable, signal, computed, inject, runInInjectionContext, Injector } from '@angular/core';
import { Auth, User, authState, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, updateProfile } from '@angular/fire/auth';
import { Observable } from 'rxjs';

export interface AuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private auth = inject(Auth);
  private injector = inject(Injector);
  
  // Signals for reactive state management
  private user = signal<AuthUser | null>(null);
  private loading = signal(true);

  // Computed values
  isAuthenticated = computed(() => !!this.user());
  currentUser = computed(() => this.user());
  isLoading = computed(() => this.loading());

  constructor() {
    // Listen to auth state changes
    runInInjectionContext(this.injector, () => {
      authState(this.auth).subscribe((user: User | null) => {
        if (user) {
          this.user.set({
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL
          });
        } else {
          this.user.set(null);
        }
        this.loading.set(false);
      });
    });
  }

  // Sign in with email and password
  async signIn(email: string, password: string): Promise<void> {
    return runInInjectionContext(this.injector, async () => {
      try {
        await signInWithEmailAndPassword(this.auth, email, password);
      } catch (error) {
        console.error('Sign in error:', error);
        throw error;
      }
    });
  }

  // Create new user account
  async signUp(email: string, password: string, displayName?: string): Promise<void> {
    return runInInjectionContext(this.injector, async () => {
      try {
        const credential = await createUserWithEmailAndPassword(this.auth, email, password);
        if (displayName && credential.user) {
          await updateProfile(credential.user, { displayName });
        }
      } catch (error) {
        console.error('Sign up error:', error);
        throw error;
      }
    });
  }

  // Sign out
  async signOut(): Promise<void> {
    return runInInjectionContext(this.injector, async () => {
      try {
        await signOut(this.auth);
      } catch (error) {
        console.error('Sign out error:', error);
        throw error;
      }
    });
  }

  // Get auth state as observable (for guards)
  getAuthState(): Observable<User | null> {
    return runInInjectionContext(this.injector, () => {
      return authState(this.auth);
    });
  }
}