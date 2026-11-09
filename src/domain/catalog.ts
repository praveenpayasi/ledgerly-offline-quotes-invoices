import { parseMoney } from './money';
import { AppData, CatalogItem, LIMITS, Result } from './types';

export interface CatalogForm {
  name: string;
  description: string;
  unitPrice: string;
}

export type CatalogErrors = Partial<Record<keyof CatalogForm, string>>;

export const emptyCatalogForm = (): CatalogForm => ({ name: '', description: '', unitPrice: '0.00' });

export const catalogToForm = (item: CatalogItem): CatalogForm => ({
  name: item.name,
  description: item.description,
  unitPrice: (item.unitPriceCents / 100).toFixed(2),
});

export function validateCatalog(form: CatalogForm): CatalogErrors {
  const e: CatalogErrors = {};
  const name = form.name.trim();
  if (!name) e.name = 'A service or item name is required';
  else if (name.length > LIMITS.text) e.name = `Keep the name under ${LIMITS.text} characters`;
  if (form.description.length > LIMITS.text) e.description = `Keep the description under ${LIMITS.text} characters`;
  if (parseMoney(form.unitPrice) === null) e.unitPrice = 'Price: a number with up to 2 decimals';
  return e;
}

export function saveCatalogItem(data: AppData, form: CatalogForm, id: string): Result<{ data: AppData; item: CatalogItem }> {
  const errors = validateCatalog(form);
  const first = Object.values(errors)[0];
  if (first) return { ok: false, error: first };

  const existing = data.catalog.find((c) => c.id === id);
  if (!existing && data.catalog.length >= LIMITS.catalog) {
    return { ok: false, error: `Catalog limit (${LIMITS.catalog}) reached` };
  }
  const item: CatalogItem = {
    id,
    name: form.name.trim(),
    description: form.description.trim(),
    unitPriceCents: parseMoney(form.unitPrice) ?? 0,
  };
  const catalog = existing ? data.catalog.map((c) => (c.id === id ? item : c)) : [...data.catalog, item];
  return { ok: true, item, data: { ...data, catalog } };
}

/**
 * Catalog rows are templates copied into a document at insert time, never referenced,
 * so deleting one can never alter an existing document's amounts.
 */
export function deleteCatalogItem(data: AppData, id: string): Result<{ data: AppData }> {
  if (!data.catalog.some((c) => c.id === id)) return { ok: false, error: 'Catalog item not found' };
  return { ok: true, data: { ...data, catalog: data.catalog.filter((c) => c.id !== id) } };
}

export const sortedCatalog = (data: AppData): CatalogItem[] =>
  [...data.catalog].sort((a, b) => a.name.localeCompare(b.name));
