import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { SessionService } from '../../../services/session.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent {
  email = '';
  password = '';
  error = '';

  constructor(
    private authService: AuthService,
    private sessionService: SessionService,
    private router: Router
  ) {}

  onSubmit(): void {
    this.error = '';
    this.authService.login({ email: this.email, password: this.password }).subscribe({
      next: (response) => {
        localStorage.setItem('token', response.token);
        this.authService.me().subscribe({
          next: (user) => {
            this.sessionService.logIn(user);
            if (user.role === 'SUPPORT') {
              this.router.navigate(['/support']);
            } else {
              this.router.navigate(['/chat']);
            }
          },
          error: () => {
            this.error = 'Erreur lors de la recuperation du profil';
          }
        });
      },
      error: (err) => {
        this.error = err.error?.message || 'Erreur de connexion';
      }
    });
  }
}
