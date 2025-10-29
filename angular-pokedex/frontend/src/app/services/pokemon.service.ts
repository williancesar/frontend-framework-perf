import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import {
  ApiResponse,
  PokemonSummary,
  PokemonDetail,
  PokemonListParams,
} from '../models/api.types';

@Injectable({
  providedIn: 'root',
})
export class PokemonService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/pokemon`;

  listPokemon(params?: PokemonListParams): Observable<ApiResponse<PokemonSummary[]>> {
    let httpParams = new HttpParams();

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }

    return this.http.get<ApiResponse<PokemonSummary[]>>(this.apiUrl, {
      params: httpParams,
    });
  }

  getPokemon(id: number): Observable<ApiResponse<PokemonDetail>> {
    return this.http.get<ApiResponse<PokemonDetail>>(`${this.apiUrl}/${id}`);
  }
}
