import { displayStatus } from './documents';
import { Customer, DisplayStatus, Doc, DocKind } from './types';

export type KindFilter = 'all' | DocKind;
export type StatusFilter = 'all' | DisplayStatus;

export interface DocFilter {
  query: string;
  kind: KindFilter;
  status: StatusFilter;
}

export const emptyFilter = (): DocFilter => ({ query: '', kind: 'all', status: 'all' });

export const isFilterActive = (f: DocFilter): boolean =>
  f.query.trim() !== '' || f.kind !== 'all' || f.status !== 'all';

const matches = (doc: Doc, needle: string): boolean =>
  doc.number.toLowerCase().includes(needle) ||
  doc.customer.name.toLowerCase().includes(needle) ||
  doc.customer.email.toLowerCase().includes(needle) ||
  doc.notes.toLowerCase().includes(needle) ||
  doc.lines.some((l) => l.description.toLowerCase().includes(needle));

/**
 * Filtering is a pure function over the snapshot. The list is small and bounded
 * (LIMITS.documents = 2000) so a linear scan per keystroke is cheaper and far simpler
 * than maintaining an index, and it keeps results exactly consistent with the data.
 */
export function filterDocuments(docs: readonly Doc[], filter: DocFilter, today: string): Doc[] {
  const needle = filter.query.trim().toLowerCase();
  return docs
    .filter((doc) => {
      if (filter.kind !== 'all' && doc.kind !== filter.kind) return false;
      if (filter.status !== 'all' && displayStatus(doc, today) !== filter.status) return false;
      if (needle && !matches(doc, needle)) return false;
      return true;
    })
    .sort((a, b) => b.issueDate.localeCompare(a.issueDate) || b.createdAt.localeCompare(a.createdAt));
}

export function filterCustomers(customers: readonly Customer[], query: string, includeArchived: boolean): Customer[] {
  const needle = query.trim().toLowerCase();
  return customers.filter((c) => {
    if (!includeArchived && c.archived) return false;
    if (!needle) return true;
    return (
      c.name.toLowerCase().includes(needle) ||
      c.email.toLowerCase().includes(needle) ||
      c.phone.toLowerCase().includes(needle) ||
      c.address.toLowerCase().includes(needle)
    );
  });
}
