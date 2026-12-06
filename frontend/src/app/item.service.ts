import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';

import { API_URL, request } from './api';
import { Item } from './item';

@Injectable({ providedIn: 'root' })
export class ItemService {
  private readonly http = inject(HttpClient);

  getItems(): Promise<Item[]> {
    return request(this.http.get<Item[]>(`${API_URL}/items.json`));
  }

  /** Resolves to undefined for unknown ids, so the form falls back to "new item". */
  async getItem(id: number): Promise<Item | undefined> {
    const items = await this.getItems();
    return items.find((item) => item.id === id);
  }

  async getItemsByCategory(categoryId: number): Promise<Item[]> {
    const items = await this.getItems();
    return items.filter((item) => item.category === categoryId);
  }

  create(item: Item): Promise<Item> {
    return request(this.http.post<Item>(`${API_URL}/items/`, item));
  }

  update(item: Item): Promise<Item> {
    return request(this.http.put<Item>(`${API_URL}/item/${item.id}.json`, item));
  }

  delete(id: number): Promise<void> {
    return request(this.http.delete<void>(`${API_URL}/item/${id}.json`));
  }
}
