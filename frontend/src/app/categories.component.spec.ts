import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CategoriesComponent } from './categories.component';
import { CategoryService } from './category.service';
import { ItemService } from './item.service';
import { flushPromises } from './testing';

describe('CategoriesComponent', () => {
  let fixture: ComponentFixture<CategoriesComponent>;
  let component: CategoriesComponent;
  let categoryService: {
    getCategories: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    categoryService = {
      getCategories: vi.fn().mockResolvedValue([
        { id: 1, name: 'Books' },
        { id: 2, name: 'Games' },
      ]),
      create: vi.fn().mockImplementation(async (name: string) => ({ id: 3, name })),
      delete: vi.fn().mockResolvedValue(undefined),
    };
    const itemService = {
      getItems: vi.fn().mockResolvedValue([]),
      getItemsByCategory: vi.fn().mockResolvedValue([]),
    };
    TestBed.configureTestingModule({
      imports: [CategoriesComponent],
      providers: [
        { provide: CategoryService, useValue: categoryService },
        { provide: ItemService, useValue: itemService },
      ],
    });
    fixture = TestBed.createComponent(CategoriesComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
    await flushPromises();
    await fixture.whenStable();
  });

  function names(): string[] {
    return Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('.categories .text'),
    ).map((el) => el.textContent?.trim() ?? '');
  }

  it('lists categories with a 1-based index', () => {
    expect(names()).toEqual(['Books', 'Games']);
    const index = (fixture.nativeElement as HTMLElement).querySelector('.categories .index');
    expect(index?.textContent?.trim()).toBe('1');
  });

  it('toggles the selected category on click', async () => {
    const first = (fixture.nativeElement as HTMLElement).querySelector('li') as HTMLElement;

    first.click();
    await fixture.whenStable();
    expect(component.selectedCategory()?.name).toBe('Books');
    expect(first.classList).toContain('selected');

    first.click();
    await fixture.whenStable();
    expect(component.selectedCategory()).toBeNull();
  });

  it('adds a trimmed category and ignores blank names', async () => {
    await component.add('   ');
    expect(categoryService.create).not.toHaveBeenCalled();

    await component.add('  Music ');
    await fixture.whenStable();

    expect(categoryService.create).toHaveBeenCalledWith('Music');
    expect(names()).toEqual(['Books', 'Games', 'Music']);
  });

  it('deletes a category and clears it if it was selected', async () => {
    const books = component.categories()[0];
    component.onSelect(books);

    await component.delete(books);
    await fixture.whenStable();

    expect(categoryService.delete).toHaveBeenCalledWith(1);
    expect(names()).toEqual(['Games']);
    expect(component.selectedCategory()).toBeNull();
  });
});
