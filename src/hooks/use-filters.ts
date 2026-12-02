import { useSyncExternalStore } from 'react';

// Search filters shared by Search results, Map and the Filters sheet. Module state, no provider.
// ponytail: in-memory only and not applied to the mock list; persist + send to the API when it exists.

export type Filters = {
  sort: 'Relevance' | 'Rating' | 'Price' | 'Distance';
  price: [number, number];
  when: 'Today' | 'Tomorrow' | 'Weekend' | 'Pick date' | null;
  where: ('salon' | 'home')[];
  rating: '4.5+' | '4.0+' | null;
  verified: boolean;
  female: boolean;
};

export const PRICE_MIN = 0;
export const PRICE_MAX = 10000;

export const DEFAULT_FILTERS: Filters = {
  sort: 'Relevance',
  price: [PRICE_MIN, PRICE_MAX],
  when: null,
  where: [],
  rating: null,
  verified: false,
  female: false,
};

let filters = DEFAULT_FILTERS;
const listeners = new Set<() => void>();

export function setFilters(patch: Partial<Filters>) {
  filters = { ...filters, ...patch };
  listeners.forEach((l) => l());
}

export const resetFilters = () => setFilters(DEFAULT_FILTERS);

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

const get = () => filters;
// Third arg = server snapshot, required when web renders on the server.
export const useFilters = () => useSyncExternalStore(subscribe, get, get);

/** Number of filters that differ from the defaults (sort doesn't count). */
export const activeCount = (f: Filters) =>
  [
    f.price[0] !== PRICE_MIN || f.price[1] !== PRICE_MAX,
    f.when,
    f.where.length,
    f.rating,
    f.verified,
    f.female,
  ].filter(Boolean).length;

/** Add/remove one value of a multi-select. */
export const toggle = <T>(list: T[], v: T) =>
  list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
