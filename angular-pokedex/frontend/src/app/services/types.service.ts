import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@environments/environment';
import { ApiResponse, Type } from '../models/api.types';

@Injectable({
  providedIn: 'root',
})
export class TypesService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/types`;

  listTypes(): Observable<ApiResponse<Type[]>> {
    return this.http.get<ApiResponse<Type[]>>(this.apiUrl);
  }
}
