import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';

import { Item } from './item';
import { ItemService } from './item.service';
import { ItemsComponent } from './items.component';
import { flushPromises } from './testing';

const dune: Item = {
  id: 1,
  name: 'Dune',
  description: 'Novel',
  category: 10,
  category_name: 'Books',
};
const chess: Item = {
  id: 2,
  name: 'Chess',
  description: 'Game',
  category: 20,
  category_name: 'Games',
};

describe('ItemsComponent', () => {
  let fixture: ComponentFixture<ItemsComponent>;
  let itemService: {
    getItems: ReturnType<typeof vi.fn>;
    getItemsByCategory: ReturnType<typeof vi.fn>;
    delete: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    itemService = {
      getItems: vi.fn().mockResolvedValue([dune, chess]),
      getItemsByCategory: vi.fn().mockResolvedValue([dune]),
      delete: vi.fn().mockResolvedValue(undefined),
    };
    TestBed.configureTestingModule({
      imports: [ItemsComponent],
      providers: [provideRouter([]), { provide: ItemService, useValue: itemService }],
    });
    fixture = TestBed.createComponent(ItemsComponent);
  });

  async function settle(): Promise<void> {
    await fixture.whenStable();
    await flushPromises();
    await fixture.whenStable();
  }

  function titles(): string[] {
    return Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.panel-title')).map(
      (el) => el.textContent?.replace(/\s+/g, ' ').trim() ?? '',
    );
  }

  it('shows every item with its category when no category is selected', async () => {
    await settle();

    expect(itemService.getItems).toHaveBeenCalled();
    expect(titles()).toEqual(['Dune / Books x', 'Chess / Games x']);
  });

  it('shows only the items of the selected category', async () => {
    fixture.componentRef.setInput('category', { id: 10, name: 'Books' });
    await settle();

    expect(itemService.getItemsByCategory).toHaveBeenCalledWith(10);
    expect(titles()).toEqual(['Dune / Books x']);
  });

  it('deletes an item without opening it', async () => {
    await settle();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');

    const remove = (fixture.nativeElement as HTMLElement).querySelector('.delete') as HTMLElement;
    remove.click();
    await settle();

    expect(itemService.delete).toHaveBeenCalledWith(1);
    expect(navigate).not.toHaveBeenCalled();
    expect(titles()).toEqual(['Chess / Games x']);
  });

  it('opens the item form for an existing or a new item', async () => {
    await settle();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const element = fixture.nativeElement as HTMLElement;

    (element.querySelector('.items') as HTMLElement).click();
    expect(navigate).toHaveBeenCalledWith(['/item', 1]);

    (element.querySelector('.glyphicon-plus') as HTMLElement).click();
    expect(navigate).toHaveBeenCalledWith(['/item']);
  });
});
