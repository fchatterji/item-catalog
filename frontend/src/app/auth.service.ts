import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { API_URL } from './api';

interface FrontendConfig {
  googleClientId: string;
}

const TOKEN_KEY = 'item-catalog.google-id-token';

/**
 * Optional Google Sign-In. When the backend has no GOOGLE_CLIENT_ID the app
 * runs without a login step; otherwise a Google ID token must be present.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly token = signal<string | null>(sessionStorage.getItem(TOKEN_KEY));

  readonly googleClientId = signal('');
  readonly enabled = computed(() => this.googleClientId() !== '');
  readonly signedIn = computed(() => this.enabled() && isUnexpired(this.token()));

  // URL to return to after logging in.
  redirectUrl = '/categories';

  async loadConfig(): Promise<void> {
    try {
      const config = await firstValueFrom(
        this.http.get<FrontendConfig>(`${API_URL}/config.json`),
      );
      this.googleClientId.set(config.googleClientId ?? '');
    } catch (error) {
      console.error('Could not load frontend config; Google Sign-In disabled.', error);
      this.googleClientId.set('');
    }
  }

  isLoggedIn(): boolean {
    return !this.enabled() || this.signedIn();
  }

  signIn(idToken: string): void {
    sessionStorage.setItem(TOKEN_KEY, idToken);
    this.token.set(idToken);
  }

  signOut(): void {
    sessionStorage.removeItem(TOKEN_KEY);
    this.token.set(null);
  }
}

/** True when the JWT's `exp` claim is in the future. */
function isUnexpired(jwt: string | null): boolean {
  if (!jwt) {
    return false;
  }
  try {
    const payload = jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const { exp } = JSON.parse(atob(payload)) as { exp?: number };
    return typeof exp === 'number' && exp * 1000 > Date.now();
  } catch {
    return false;
  }
}
