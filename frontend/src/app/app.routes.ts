import { Routes } from '@angular/router';
import { authGuard, unauthGuard, customerGuard, supportGuard } from './guards/auth.guard';
import { LoginComponent } from './features/auth/login/login.component';
import { RegisterComponent } from './features/auth/register/register.component';
import { CustomerChatComponent } from './features/chat/customer/customer-chat.component';
import { SupportDashboardComponent } from './features/chat/support/support-dashboard.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent, canActivate: [unauthGuard] },
  { path: 'register', component: RegisterComponent, canActivate: [unauthGuard] },
  { path: 'chat', component: CustomerChatComponent, canActivate: [authGuard, customerGuard] },
  { path: 'support', component: SupportDashboardComponent, canActivate: [authGuard, supportGuard] },
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: '**', redirectTo: 'login' }
];
