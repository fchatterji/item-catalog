import { Component, effect, inject, input, signal, untracked } from '@angular/core';
import { Router } from '@angular/router';

import { Category } from './category';
import { Item } from './item';
import { ItemService } from './item.service';

/** Items of the given category, or every item when no category is selected. */
@Component({
  selector: 'my-items',
  templateUrl: './items.component.html',
  styleUrl: './items.component.css',
})
export class ItemsComponent {
  private readonly router = inject(Router);
  private readonly itemService = inject(ItemService);

  readonly category = input<Category | null>(null);
  readonly items = signal<Item[]>([]);

  constructor() {
    effect(() => {
      const category = this.category();
      untracked(() => this.loadItems(category));
    });
  }

  private async loadItems(category: Category | null): Promise<void> {
    const items = category
      ? await this.itemService.getItemsByCategory(category.id)
      : await this.itemService.getItems();
    this.items.set(items);
  }

  addItem(): void {
    this.router.navigate(['/item']);
  }

  gotoDetail(item: Item): void {
    this.router.navigate(['/item', item.id]);
  }

  async delete(item: Item): Promise<void> {
    await this.itemService.delete(item.id!);
    this.items.update((items) => items.filter((i) => i !== item));
  }
}
