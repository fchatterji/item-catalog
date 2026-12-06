import { Component, OnInit, inject, signal } from '@angular/core';

import { Category } from './category';
import { CategoryService } from './category.service';
import { ItemsComponent } from './items.component';

/** Home page: the list of categories next to the items of the selected one. */
@Component({
  selector: 'my-categories',
  imports: [ItemsComponent],
  templateUrl: './categories.component.html',
  styleUrl: './categories.component.css',
})
export class CategoriesComponent implements OnInit {
  private readonly categoryService = inject(CategoryService);

  readonly categories = signal<Category[]>([]);
  readonly selectedCategory = signal<Category | null>(null);

  async ngOnInit(): Promise<void> {
    this.categories.set(await this.categoryService.getCategories());
  }

  /** Clicking a category selects it; clicking it again shows all items. */
  onSelect(category: Category): void {
    this.selectedCategory.update((selected) => (selected === category ? null : category));
  }

  async add(name: string): Promise<void> {
    name = name.trim();
    if (!name) {
      return;
    }
    const category = await this.categoryService.create(name);
    this.categories.update((categories) => [...categories, category]);
    this.selectedCategory.set(null);
  }

  async delete(category: Category): Promise<void> {
    await this.categoryService.delete(category.id);
    this.categories.update((categories) => categories.filter((c) => c !== category));
    if (this.selectedCategory() === category) {
      this.selectedCategory.set(null);
    }
  }
}
