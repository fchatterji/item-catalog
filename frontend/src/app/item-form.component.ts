import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { Category } from './category';
import { CategoryService } from './category.service';
import { Item } from './item';
import { ItemService } from './item.service';

/** Shows an item for editing (/item/:id) or an empty form to create one (/item). */
@Component({
  selector: 'my-item-form',
  imports: [FormsModule],
  templateUrl: './item-form.component.html',
  styleUrl: './item-form.component.css',
})
export class ItemFormComponent implements OnInit {
  private readonly itemService = inject(ItemService);
  private readonly categoryService = inject(CategoryService);
  private readonly route = inject(ActivatedRoute);

  readonly categories = signal<Category[]>([]);
  readonly item = signal<Item>(emptyItem());

  async ngOnInit(): Promise<void> {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    const [categories, item] = await Promise.all([
      this.categoryService.getCategories(),
      id ? this.itemService.getItem(id) : Promise.resolve(undefined),
    ]);
    this.categories.set(categories);
    if (item) {
      this.item.set({ ...item });
    }
  }

  async submit(): Promise<void> {
    const item = this.item();
    await (item.id === undefined ? this.itemService.create(item) : this.itemService.update(item));
    this.goBack();
  }

  goBack(): void {
    window.history.back();
  }
}

function emptyItem(): Item {
  return { name: '', description: '', category: null };
}
