import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';

import { CategoryService } from './category.service';
import { Item } from './item';
import { ItemFormComponent } from './item-form.component';
import { ItemService } from './item.service';
import { flushPromises } from './testing';

const dune: Item = {
  id: 1,
  name: 'Dune',
  description: 'Novel',
  category: 10,
  category_name: 'Books',
};

describe('ItemFormComponent', () => {
  let fixture: ComponentFixture<ItemFormComponent>;
  let itemService: {
    getItem: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
  };

  async function setup(id: string | null): Promise<ItemFormComponent> {
    itemService = {
      getItem: vi
        .fn()
        .mockImplementation(async (itemId: number) => (itemId === 1 ? dune : undefined)),
      create: vi.fn().mockResolvedValue({ ...dune, id: 5 }),
      update: vi.fn().mockResolvedValue(dune),
    };
    TestBed.configureTestingModule({
      imports: [ItemFormComponent],
      providers: [
        { provide: ItemService, useValue: itemService },
        {
          provide: CategoryService,
          useValue: {
            getCategories: vi.fn().mockResolvedValue([
              { id: 10, name: 'Books' },
              { id: 20, name: 'Games' },
            ]),
          },
        },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap(id ? { id } : {}) } },
        },
      ],
    });
    fixture = TestBed.createComponent(ItemFormComponent);
    vi.spyOn(fixture.componentInstance, 'goBack').mockImplementation(() => undefined);
    await fixture.whenStable();
    await flushPromises();
    await fixture.whenStable();
    return fixture.componentInstance;
  }

  function input(id: string): HTMLInputElement {
    return (fixture.nativeElement as HTMLElement).querySelector(`#${id}`) as HTMLInputElement;
  }

  it('loads an existing item into the form', async () => {
    await setup('1');

    expect(itemService.getItem).toHaveBeenCalledWith(1);
    expect(input('name').value).toBe('Dune');
    expect(input('description').value).toBe('Novel');
    const options = (fixture.nativeElement as HTMLElement).querySelectorAll('option');
    expect(Array.from(options).map((o) => o.textContent)).toEqual(['Books', 'Games']);
  });

  it('updates an existing item and goes back', async () => {
    const component = await setup('1');
    component.item.update((item) => ({ ...item, name: 'Dune Messiah' }));

    await component.submit();

    expect(itemService.update).toHaveBeenCalledWith(
      expect.objectContaining({ id: 1, name: 'Dune Messiah' }),
    );
    expect(itemService.create).not.toHaveBeenCalled();
    expect(component.goBack).toHaveBeenCalled();
  });

  it('creates a new item when the id is missing or unknown', async () => {
    const component = await setup('99');
    expect(input('name').value).toBe('');

    component.item.set({ name: 'Go', description: 'Board game', category: 20 });
    await component.submit();

    expect(itemService.create).toHaveBeenCalledWith({
      name: 'Go',
      description: 'Board game',
      category: 20,
    });
    expect(itemService.update).not.toHaveBeenCalled();
  });

  it('disables submit until the required fields are filled', async () => {
    await setup(null);
    await fixture.whenStable();

    const submit = (fixture.nativeElement as HTMLElement).querySelector(
      'button[type=submit]',
    ) as HTMLButtonElement;
    expect(submit.disabled).toBe(true);
  });
});
