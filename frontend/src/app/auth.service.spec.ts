import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { API_URL } from './api';
import { AuthService } from './auth.service';
import { fakeIdToken } from './testing';

describe('AuthService', () => {
  let auth: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  async function loadConfig(googleClientId: string): Promise<void> {
    const done = auth.loadConfig();
    http.expectOne(`${API_URL}/config.json`).flush({ googleClientId });
    await done;
  }

  it('lets everyone in when Google Sign-In is not configured', async () => {
    await loadConfig('');

    expect(auth.enabled()).toBe(false);
    expect(auth.isLoggedIn()).toBe(true);
    expect(auth.signedIn()).toBe(false);
  });

  it('disables login when the config request fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const done = auth.loadConfig();
    http.expectOne(`${API_URL}/config.json`).flush(null, { status: 500, statusText: 'Error' });
    await done;

    expect(auth.enabled()).toBe(false);
    expect(auth.isLoggedIn()).toBe(true);
  });

  it('requires a sign-in when a client id is configured', async () => {
    await loadConfig('client.apps.googleusercontent.com');

    expect(auth.enabled()).toBe(true);
    expect(auth.isLoggedIn()).toBe(false);
  });

  it('accepts an unexpired token and forgets it on sign-out', async () => {
    await loadConfig('client.apps.googleusercontent.com');

    auth.signIn(fakeIdToken(Date.now() / 1000 + 3600));
    expect(auth.isLoggedIn()).toBe(true);
    expect(auth.signedIn()).toBe(true);

    auth.signOut();
    expect(auth.isLoggedIn()).toBe(false);
    expect(sessionStorage.length).toBe(0);
  });

  it('rejects expired or malformed tokens', async () => {
    await loadConfig('client.apps.googleusercontent.com');

    auth.signIn(fakeIdToken(Date.now() / 1000 - 60));
    expect(auth.isLoggedIn()).toBe(false);

    auth.signIn('not-a-jwt');
    expect(auth.isLoggedIn()).toBe(false);
  });
});
