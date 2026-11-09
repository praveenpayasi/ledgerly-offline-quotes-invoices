import { isValidEmail } from './dates';
import { AppData, BusinessProfile, CURRENCIES, Currency, LIMITS, Result, ThemeMode } from './types';

export interface ProfileForm {
  name: string;
  email: string;
  address: string;
  currency: Currency;
  invoicePrefix: string;
  estimatePrefix: string;
  nextInvoiceNumber: string;
  nextEstimateNumber: string;
}

export type ProfileErrors = Partial<Record<keyof ProfileForm, string>>;

export const profileToForm = (p: BusinessProfile): ProfileForm => ({
  name: p.name,
  email: p.email,
  address: p.address,
  currency: p.currency,
  invoicePrefix: p.invoicePrefix,
  estimatePrefix: p.estimatePrefix,
  nextInvoiceNumber: String(p.nextInvoiceNumber),
  nextEstimateNumber: String(p.nextEstimateNumber),
});

const PREFIX_RE = /^[A-Za-z0-9][A-Za-z0-9-]{0,9}$/;
const MAX_SEQ = 999_999;

const parseSeq = (s: string): number | null => {
  if (!/^\d{1,6}$/.test(s.trim())) return null;
  const n = Number(s.trim());
  return n >= 1 && n <= MAX_SEQ ? n : null;
};

export function validateProfile(form: ProfileForm): ProfileErrors {
  const e: ProfileErrors = {};
  if (!form.name.trim()) e.name = 'A business name is required';
  else if (form.name.trim().length > LIMITS.text) e.name = `Keep the name under ${LIMITS.text} characters`;
  if (form.email.trim() && !isValidEmail(form.email.trim())) e.email = 'Enter a valid email address or leave it blank';
  if (form.address.length > LIMITS.address) e.address = `Keep the address under ${LIMITS.address} characters`;
  if (!CURRENCIES.includes(form.currency)) e.currency = 'Choose a supported currency';
  if (!PREFIX_RE.test(form.invoicePrefix.trim())) e.invoicePrefix = 'Use 1-10 letters, digits or hyphens';
  if (!PREFIX_RE.test(form.estimatePrefix.trim())) e.estimatePrefix = 'Use 1-10 letters, digits or hyphens';
  if (parseSeq(form.nextInvoiceNumber) === null) e.nextInvoiceNumber = `A whole number between 1 and ${MAX_SEQ}`;
  if (parseSeq(form.nextEstimateNumber) === null) e.nextEstimateNumber = `A whole number between 1 and ${MAX_SEQ}`;
  return e;
}

/**
 * Saving the profile only affects *future* documents. Issued documents already carry
 * their own business snapshot, so rebranding never rewrites a sent invoice.
 */
export function saveProfile(data: AppData, form: ProfileForm): Result<{ data: AppData }> {
  const errors = validateProfile(form);
  const first = Object.values(errors)[0];
  if (first) return { ok: false, error: first };
  const profile: BusinessProfile = {
    name: form.name.trim(),
    email: form.email.trim(),
    address: form.address.trim(),
    currency: form.currency,
    invoicePrefix: form.invoicePrefix.trim().toUpperCase(),
    estimatePrefix: form.estimatePrefix.trim().toUpperCase(),
    nextInvoiceNumber: parseSeq(form.nextInvoiceNumber) ?? 1,
    nextEstimateNumber: parseSeq(form.nextEstimateNumber) ?? 1,
  };
  return { ok: true, data: { ...data, profile } };
}

export const setTheme = (data: AppData, theme: ThemeMode): AppData => ({ ...data, theme });
