import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormField, FormRoot, form, required } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Router } from '@angular/router';


@Component({
  standalone: true,
  selector: 'app-login',
  imports: [
    FormField, FormRoot, MatButtonModule, MatCardModule,
    MatFormFieldModule, MatIconModule, MatInputModule,
  ],
  host: { class: 'karyawan-page' },
  templateUrl: './login.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrls: ['./login.scss']
})
export class Login {
  private readonly router = inject(Router);
  private readonly credentials = signal({ username: '', password: '' });
  protected readonly invalidLogin = signal(false);
  protected readonly passwordVisible = signal(false);

  protected readonly loginForm = form(this.credentials, fields => {
    required(fields.username, { message: 'Enter your username.' });
    required(fields.password, { message: 'Enter your password.' });
  }, {
    submission: { action: () => this.signIn() },
  });

  private async signIn(): Promise<void> {
    const { username, password } = this.credentials();

    if (username === 'admin' && password === '123456') {
      await this.router.navigate(['/employees']);
    } else {
      this.invalidLogin.set(true);
    }
  }
}
