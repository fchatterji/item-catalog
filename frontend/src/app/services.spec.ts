import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { API_URL } from './api';
import { CategoryService } from './category.service';
import { Item } from './item';
import { ItemService } from './item.service';

const items: Item[] = [
  { id: 1, name: 'Dune', description: 'Novel', category: 10, category_name: 'Books' },
  { id: 2, name: 'Chess', description: 'Game', category: 20, category_name: 'Games' },
];

describe('API services', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  describe('CategoryService', () => {
    let service: CategoryService;

    beforeEach(() => (service = TestBed.inject(CategoryService)));

    it('lists categories', async () => {
      const result = service.getCategories();
      http.expectOne(`${API_URL}/categories.json`).flush([{ id: 1, name: 'Books' }]);

      expect(await result).toEqual([{ id: 1, name: 'Books' }]);
    });

    it('creates a category by name', async () => {
      const result = service.create('Music');
      const req = http.expectOne(`${API_URL}/categories.json`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ name: 'Music' });
      req.flush({ id: 3, name: 'Music' });

      expect(await result).toEqual({ id: 3, name: 'Music' });
    });

    it('deletes a category', async () => {
      const result = service.delete(3);
      const req = http.expectOne(`${API_URL}/category/3.json`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null, { status: 204, statusText: 'No Content' });

      await expect(result).resolves.toBeNull();
    });

    it('logs and rethrows API errors', async () => {
      const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
      const result = service.getCategories();
      http
        .expectOne(`${API_URL}/categories.json`)
        .flush(null, { status: 500, statusText: 'Server Error' });

      await expect(result).rejects.toMatchObject({ status: 500 });
      expect(log).toHaveBeenCalled();
    });
  });

  describe('ItemService', () => {
    let service: ItemService;

    beforeEach(() => (service = TestBed.inject(ItemService)));

    it('finds a single item by id', async () => {
      const result = service.getItem(2);
      http.expectOne(`${API_URL}/items.json`).flush(items);

      expect(await result).toEqual(items[1]);
    });

    it('resolves unknown ids to undefined', async () => {
      const result = service.getItem(99);
      http.expectOne(`${API_URL}/items.json`).flush(items);

      expect(await result).toBeUndefined();
    });

    it('filters items by category', async () => {
      const result = service.getItemsByCategory(10);
      http.expectOne(`${API_URL}/items.json`).flush(items);

      expect(await result).toEqual([items[0]]);
    });

    it('creates items with POST /items/', async () => {
      const draft: Item = { name: 'Go', description: 'Game', category: 20 };
      const result = service.create(draft);
      const req = http.expectOne(`${API_URL}/items/`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(draft);
      req.flush({ ...draft, id: 3, category_name: 'Games' });

      expect((await result).id).toBe(3);
    });

    it('updates items with PUT /item/:id.json', async () => {
      const result = service.update(items[0]);
      const req = http.expectOne(`${API_URL}/item/1.json`);
      expect(req.request.method).toBe('PUT');
      req.flush(items[0]);

      expect(await result).toEqual(items[0]);
    });

    it('deletes items', async () => {
      const result = service.delete(2);
      const req = http.expectOne(`${API_URL}/item/2.json`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null, { status: 204, statusText: 'No Content' });

      await expect(result).resolves.toBeNull();
    });
  });
});
