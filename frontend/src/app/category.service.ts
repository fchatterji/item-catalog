import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import { API_URL, request } from './api';
import { Category } from './category';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly http = inject(HttpClient);

  getCategories(): Promise<Category[]> {
    return request(this.http.get<Category[]>(`${API_URL}/categories.json`));
  }

  create(name: string): Promise<Category> {
    return request(this.http.post<Category>(`${API_URL}/categories.json`, { name }));
  }

  delete(id: number): Promise<void> {
    return request(this.http.delete<void>(`${API_URL}/category/${id}.json`));
  }
}
