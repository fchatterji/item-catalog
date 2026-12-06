import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';

import { authGuard } from './auth.guard';
import { AuthService } from './auth.service';

describe('authGuard', () => {
  let auth: { isLoggedIn: ReturnType<typeof vi.fn>; redirectUrl: string };

  beforeEach(() => {
    auth = { isLoggedIn: vi.fn(), redirectUrl: '/categories' };
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: auth }],
    });
  });

  function runGuard(url: string) {
    return TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot),
    );
  }

  it('allows navigation when the user may use the app', () => {
    auth.isLoggedIn.mockReturnValue(true);

    expect(runGuard('/item/3')).toBe(true);
  });

  it('redirects to /login and remembers the requested URL', () => {
    auth.isLoggedIn.mockReturnValue(false);

    const result = runGuard('/item/3');

    expect(result).toBeInstanceOf(UrlTree);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/login');
    expect(auth.redirectUrl).toBe('/item/3');
  });
});
