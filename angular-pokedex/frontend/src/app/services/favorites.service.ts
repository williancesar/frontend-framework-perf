import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '@environments/environment';
import {
  ApiResponse,
  Favorite,
  AddFavoriteRequest,
} from '../models/api.types';

@Injectable({
  providedIn: 'root',
})
export class FavoritesService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/favorites`;

  // Signal for favorites state
  private favoritesSignal = signal<Favorite[]>([]);
  favorites = this.favoritesSignal.asReadonly();

  listFavorites(): Observable<ApiResponse<Favorite[]>> {
    return this.http.get<ApiResponse<Favorite[]>>(this.apiUrl).pipe(
      tap((response) => {
        if (response.success && response.data) {
          this.favoritesSignal.set(response.data);
        }
      })
    );
  }

  addFavorite(
    pokemonId: number,
    data?: AddFavoriteRequest
  ): Observable<ApiResponse<Favorite>> {
    return this.http
      .post<ApiResponse<Favorite>>(`${this.apiUrl}/${pokemonId}`, data || {})
      .pipe(
        tap((response) => {
          if (response.success && response.data) {
            // Add to local state
            this.favoritesSignal.update((favorites) => [
              response.data,
              ...favorites,
            ]);
          }
        })
      );
  }

  removeFavorite(pokemonId: number): Observable<ApiResponse<{ message: string }>> {
    return this.http
      .delete<ApiResponse<{ message: string }>>(`${this.apiUrl}/${pokemonId}`)
      .pipe(
        tap((response) => {
          if (response.success) {
            // Remove from local state
            this.favoritesSignal.update((favorites) =>
              favorites.filter((fav) => fav.pokemon_id !== pokemonId)
            );
          }
        })
      );
  }

  isFavorite(pokemonId: number): boolean {
    return this.favoritesSignal().some((fav) => fav.pokemon_id === pokemonId);
  }

  clearFavorites(): void {
    this.favoritesSignal.set([]);
  }
}
