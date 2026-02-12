import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet } from '@angular/router';
import { SessionService } from './services/session.service';
import { AuthService } from './services/auth.service';
import { WebSocketService } from './services/websocket.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit {

  constructor(
    public sessionService: SessionService,
    private authService: AuthService,
    private wsService: WebSocketService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const token = localStorage.getItem('token');
    if (token) {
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
          localStorage.removeItem('token');
          this.router.navigate(['/login']);
        }
      });
    }
  }

  logout(): void {
    this.wsService.disconnect();
    this.sessionService.logOut();
    this.router.navigate(['/login']);
  }

  getRoleLabel(): string {
    return this.sessionService.user?.role === 'SUPPORT' ? 'Support' : 'Client';
  }
}
