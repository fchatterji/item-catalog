// Mirrors ItemSerializer in the Django backend. category_name is read-only.
export interface Item {
  id?: number;
  name: string;
  description: string;
  category: number | null;
  category_name?: string;
}
