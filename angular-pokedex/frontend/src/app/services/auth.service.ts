import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '@environments/environment';
import {
  ApiResponse,
  RegisterRequest,
  LoginRequest,
  AuthResponse,
  User,
} from '../models/api.types';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = `${environment.apiUrl}/auth`;

  // Signal-based state management
  private userSignal = signal<User | null>(null);
  private tokenSignal = signal<string | null>(null);

  // Computed signals
  user = this.userSignal.asReadonly();
  isAuthenticated = computed(() => this.userSignal() !== null);

  constructor() {
    // Load from localStorage on initialization
    this.loadFromStorage();
  }

  register(data: RegisterRequest): Observable<ApiResponse<AuthResponse>> {
    return this.http
      .post<ApiResponse<AuthResponse>>(`${this.apiUrl}/register`, data)
      .pipe(
        tap((response) => {
          if (response.success && response.data) {
            this.setAuth(response.data);
          }
        })
      );
  }

  login(data: LoginRequest): Observable<ApiResponse<AuthResponse>> {
    return this.http
      .post<ApiResponse<AuthResponse>>(`${this.apiUrl}/login`, data)
      .pipe(
        tap((response) => {
          if (response.success && response.data) {
            this.setAuth(response.data);
          }
        })
      );
  }

  logout(): void {
    // Call API to invalidate token (optional)
    this.http.post(`${this.apiUrl}/logout`, {}).subscribe();

    // Clear local state
    this.clearAuth();
    this.router.navigate(['/']);
  }

  getCurrentUser(): Observable<ApiResponse<User>> {
    return this.http.get<ApiResponse<User>>(`${this.apiUrl}/me`).pipe(
      tap((response) => {
        if (response.success && response.data) {
          this.userSignal.set(response.data);
        }
      })
    );
  }

  getToken(): string | null {
    return this.tokenSignal();
  }

  private setAuth(authData: AuthResponse): void {
    this.userSignal.set(authData.user);
    this.tokenSignal.set(authData.tokens.access_token);

    // Persist to localStorage
    localStorage.setItem('access_token', authData.tokens.access_token);
    localStorage.setItem('refresh_token', authData.tokens.refresh_token);
    localStorage.setItem('user', JSON.stringify(authData.user));
  }

  private clearAuth(): void {
    this.userSignal.set(null);
    this.tokenSignal.set(null);

    // Clear localStorage
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    localStorage.removeItem('user');
  }

  private loadFromStorage(): void {
    const token = localStorage.getItem('access_token');
    const userJson = localStorage.getItem('user');

    if (token && userJson) {
      try {
        const user = JSON.parse(userJson);
        this.tokenSignal.set(token);
        this.userSignal.set(user);
      } catch (error) {
        console.error('Error loading user from storage', error);
        this.clearAuth();
      }
    }
  }
}
