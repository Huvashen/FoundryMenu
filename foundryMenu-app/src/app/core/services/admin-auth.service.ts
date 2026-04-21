import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom, timeout } from 'rxjs';
import { User } from '../models/user.model';

interface AdminCredentials {
  username: string;
  password: string;
}

interface LoginResponse {
  token: string;
  user: User;
}

const USER_KEY = 'foundry-menu-admin-user';
const TOKEN_KEY = 'foundry-menu-admin-token';

@Injectable({ providedIn: 'root' })
export class AdminAuthService {
  private readonly http = inject(HttpClient);
  private readonly currentUserState = signal<User | null>(this.loadStoredUser());
  private readonly tokenState = signal<string | null>(this.loadStoredToken());

  readonly currentUser = computed(() => this.currentUserState());
  readonly token = computed(() => this.tokenState());
  readonly isAuthenticated = computed(() => !!this.tokenState());
  readonly demoCredentials: AdminCredentials = {
    username: 'admin',
    password: 'foundry123'
  };

  constructor() {
    if (this.tokenState()) {
      void this.validateStoredSession();
    }
  }

  async login(username: string, password: string) {
    try {
      const response = await firstValueFrom(
        this.http.post<LoginResponse>('/api/auth/login', { username, password })
          .pipe(timeout(15000))
      );

      const user = { ...response.user, token: response.token };
      this.currentUserState.set(user);
      this.tokenState.set(response.token);
      this.persistSession(user, response.token);
      return true;
    } catch {
      return false;
    }
  }

  logout() {
    this.currentUserState.set(null);
    this.tokenState.set(null);

    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(USER_KEY);
      window.localStorage.removeItem(TOKEN_KEY);
    }
  }

  private async validateStoredSession() {
    try {
      const user = await firstValueFrom(
        this.http.get<User>('/api/auth/me').pipe(timeout(15000))
      );
      this.currentUserState.set(user);
      this.persistSession(user, this.tokenState()!);
    } catch {
      this.logout();
    }
  }

  private loadStoredUser(): User | null {
    if (typeof window === 'undefined') {
      return null;
    }

    const rawUser = window.localStorage.getItem(USER_KEY);

    if (!rawUser) {
      return null;
    }

    try {
      return JSON.parse(rawUser) as User;
    } catch {
      return null;
    }
  }

  private loadStoredToken(): string | null {
    if (typeof window === 'undefined') {
      return null;
    }

    return window.localStorage.getItem(TOKEN_KEY);
  }

  private persistSession(user: User, token: string) {
    if (typeof window === 'undefined') {
      return;
    }

    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
    window.localStorage.setItem(TOKEN_KEY, token);
  }
}
