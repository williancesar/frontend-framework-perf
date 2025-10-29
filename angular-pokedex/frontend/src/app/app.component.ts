import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatDialogModule,
  ],
  template: `
    <mat-toolbar color="primary" class="navbar">
      <button mat-button routerLink="/" class="logo">
        <mat-icon>catching_pokemon</mat-icon>
        <span>Pokédex</span>
      </button>

      <span class="spacer"></span>

      <button mat-button routerLink="/">
        <mat-icon>home</mat-icon>
        <span>Home</span>
      </button>

      <button
        mat-button
        routerLink="/favorites"
        *ngIf="authService.isAuthenticated()"
      >
        <mat-icon>favorite</mat-icon>
        <span>Favorites</span>
      </button>

      <div *ngIf="authService.isAuthenticated(); else loginButton">
        <button mat-button [matMenuTriggerFor]="userMenu">
          <mat-icon>account_circle</mat-icon>
          <span>{{ authService.user()?.display_name || authService.user()?.email }}</span>
        </button>
        <mat-menu #userMenu="matMenu">
          <button mat-menu-item (click)="logout()">
            <mat-icon>logout</mat-icon>
            <span>Logout</span>
          </button>
        </mat-menu>
      </div>

      <ng-template #loginButton>
        <button mat-button (click)="openAuthDialog('login')">
          <mat-icon>login</mat-icon>
          <span>Login</span>
        </button>
        <button mat-raised-button color="accent" (click)="openAuthDialog('register')">
          Sign Up
        </button>
      </ng-template>
    </mat-toolbar>

    <main class="main-content">
      <router-outlet />
    </main>

    <footer class="footer">
      <p>&copy; 2025 Pokédex App. Built with Angular 18 & NestJS</p>
    </footer>
  `,
  styles: [`
    .navbar {
      position: sticky;
      top: 0;
      z-index: 1000;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .logo {
      font-size: 1.5rem;
      font-weight: 700;
    }

    .logo mat-icon {
      margin-right: 8px;
    }

    .spacer {
      flex: 1;
    }

    .navbar button {
      margin: 0 4px;
    }

    .navbar button span {
      margin-left: 4px;
    }

    .main-content {
      min-height: calc(100vh - 128px);
      padding-top: 24px;
    }

    .footer {
      background: var(--color-surface);
      padding: 24px;
      text-align: center;
      border-top: 1px solid var(--color-border);
      margin-top: 48px;
    }

    .footer p {
      margin: 0;
      color: var(--color-text-secondary);
    }

    @media (max-width: 768px) {
      .navbar button span {
        display: none;
      }
    }
  `]
})
export class AppComponent {
  authService = inject(AuthService);
  private router = inject(Router);
  private dialog = inject(MatDialog);

  logout(): void {
    this.authService.logout();
  }

  openAuthDialog(mode: 'login' | 'register'): void {
    // For simplicity, navigate to home
    // In a real app, you'd open a dialog with login/register form
    alert(`${mode === 'login' ? 'Login' : 'Register'} dialog would open here`);
  }
}
