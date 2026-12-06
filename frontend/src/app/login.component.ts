import { AfterViewInit, Component, ElementRef, inject, viewChild } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from './auth.service';
import { loadGoogleIdentity } from './google-sign-in';

/** Google Sign-In page, only reachable when GOOGLE_CLIENT_ID is configured. */
@Component({
  selector: 'my-login',
  templateUrl: './login.component.html',
})
export class LoginComponent implements AfterViewInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly button = viewChild.required<ElementRef<HTMLElement>>('googleButton');

  async ngAfterViewInit(): Promise<void> {
    if (this.auth.isLoggedIn()) {
      this.redirect();
      return;
    }
    const google = await loadGoogleIdentity();
    google.initialize({
      client_id: this.auth.googleClientId(),
      callback: ({ credential }) => {
        this.auth.signIn(credential);
        this.redirect();
      },
    });
    google.renderButton(this.button().nativeElement, { theme: 'filled_black' });
  }

  private redirect(): void {
    this.router.navigateByUrl(this.auth.redirectUrl);
  }
}
