import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { SessionService } from '../../../services/session.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {
  email = '';
  firstName = '';
  lastName = '';
  password = '';
  error = '';

  constructor(
    private authService: AuthService,
    private sessionService: SessionService,
    private router: Router
  ) {}

  onSubmit(): void {
    this.error = '';
    this.authService.register({
      email: this.email,
      firstName: this.firstName,
      lastName: this.lastName,
      password: this.password
    }).subscribe({
      next: (response) => {
        localStorage.setItem('token', response.token);
        this.authService.me().subscribe({
          next: (user) => {
            this.sessionService.logIn(user);
            this.router.navigate(['/chat']);
          },
          error: () => {
            this.error = 'Erreur lors de la recuperation du profil';
          }
        });
      },
      error: (err) => {
        this.error = err.error?.message || 'Erreur lors de l\'inscription';
      }
    });
  }
}
