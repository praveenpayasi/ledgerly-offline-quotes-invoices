import { isValidEmail } from './dates';
import { AppData, Ctx, Customer, LIMITS, Result } from './types';

export interface CustomerForm {
  name: string;
  email: string;
  phone: string;
  address: string;
  notes: string;
}

export type CustomerErrors = Partial<Record<keyof CustomerForm, string>>;

export const emptyCustomerForm = (): CustomerForm => ({ name: '', email: '', phone: '', address: '', notes: '' });

export const customerToForm = (c: Customer): CustomerForm => ({
  name: c.name,
  email: c.email,
  phone: c.phone,
  address: c.address,
  notes: c.notes,
});

export function validateCustomer(form: CustomerForm): CustomerErrors {
  const e: CustomerErrors = {};
  const name = form.name.trim();
  if (!name) e.name = 'A client name is required';
  else if (name.length > LIMITS.text) e.name = `Keep the name under ${LIMITS.text} characters`;
  // Email is optional, but if it is present it has to look like an address.
  if (form.email.trim() && !isValidEmail(form.email.trim())) e.email = 'Enter a valid email address or leave it blank';
  if (form.phone.trim().length > 40) e.phone = 'Phone number is too long';
  if (form.address.length > LIMITS.address) e.address = `Keep the address under ${LIMITS.address} characters`;
  if (form.notes.length > LIMITS.notes) e.notes = `Notes are limited to ${LIMITS.notes} characters`;
  return e;
}

/**
 * Upsert by caller-supplied id. Same idempotence contract as documents: the screen
 * owns the id, so retries and double taps update instead of duplicating.
 */
export function saveCustomer(data: AppData, form: CustomerForm, id: string, ctx: Ctx): Result<{ data: AppData; customer: Customer }> {
  const errors = validateCustomer(form);
  const first = Object.values(errors)[0];
  if (first) return { ok: false, error: first };

  const existing = data.customers.find((c) => c.id === id);
  if (!existing && data.customers.length >= LIMITS.customers) {
    return { ok: false, error: `Client limit (${LIMITS.customers}) reached` };
  }

  const customer: Customer = {
    id,
    name: form.name.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    address: form.address.trim(),
    notes: form.notes.trim(),
    archived: existing?.archived ?? false,
    createdAt: existing?.createdAt ?? ctx.now,
  };
  const customers = existing
    ? data.customers.map((c) => (c.id === id ? customer : c))
    : [...data.customers, customer];
  return { ok: true, customer, data: { ...data, customers } };
}

/**
 * Archiving hides a client from pickers without touching documents.
 * Issued documents already hold their own snapshot, so their printed details never change.
 */
export function setCustomerArchived(data: AppData, id: string, archived: boolean): Result<{ data: AppData }> {
  const existing = data.customers.find((c) => c.id === id);
  if (!existing) return { ok: false, error: 'Client not found' };
  return { ok: true, data: { ...data, customers: data.customers.map((c) => (c.id === id ? { ...c, archived } : c)) } };
}

export const documentCountForCustomer = (data: AppData, id: string): number =>
  data.documents.filter((d) => d.customerId === id).length;

/** Deletion is only offered when no document references the client; otherwise archive. */
export function deleteCustomer(data: AppData, id: string): Result<{ data: AppData }> {
  const existing = data.customers.find((c) => c.id === id);
  if (!existing) return { ok: false, error: 'Client not found' };
  const used = documentCountForCustomer(data, id);
  if (used > 0) {
    return { ok: false, error: `This client is used by ${used} document${used === 1 ? '' : 's'}. Archive it instead.` };
  }
  return { ok: true, data: { ...data, customers: data.customers.filter((c) => c.id !== id) } };
}

export const activeCustomers = (data: AppData): Customer[] =>
  data.customers.filter((c) => !c.archived).sort((a, b) => a.name.localeCompare(b.name));

export const sortedCustomers = (data: AppData): Customer[] =>
  [...data.customers].sort((a, b) => Number(a.archived) - Number(b.archived) || a.name.localeCompare(b.name));
