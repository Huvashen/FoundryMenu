import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AdminAuthService } from '../../../../core/services/admin-auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class AdminLogin {
  private readonly authService = inject(AdminAuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly demoCredentials = this.authService.demoCredentials;
  protected loginError = '';
  protected credentials = {
    username: this.demoCredentials.username,
    password: this.demoCredentials.password
  };

  constructor() {
    if (this.route.snapshot.queryParamMap.get('expired') === '1') {
      this.loginError = 'Your admin session expired after the backend restarted. Please sign in again.';
    }
  }

  protected async submit() {
    const authenticated = await this.authService.login(
      this.credentials.username,
      this.credentials.password
    );

    if (!authenticated) {
      this.loginError = 'Invalid admin credentials.';
      return;
    }

    this.loginError = '';
    void this.router.navigate(['/admin/dashboard']);
  }
}
