import { Component, inject } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';

import { AuthService } from './auth.service';
import { disableGoogleAutoSelect } from './google-sign-in';

@Component({
  selector: 'my-app',
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  signOut(event: Event): void {
    event.preventDefault();
    this.auth.signOut();
    disableGoogleAutoSelect();
    this.router.navigateByUrl('/login');
  }
}
