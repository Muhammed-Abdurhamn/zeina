import { db, fromPrice, provider } from '@/data/db';

// Flow 05 helpers (wedding planner, beauty team, kids & family, boards, style assistant).

export type Status = 'paid' | 'confirmed' | 'pending' | 'deposit';
/** Pill fill per status: paid/pending nude, confirmed white, deposit = caramel call to action. */
export const STATUS: Record<Status, { label: string; tone: 'nude' | 'white' | 'caramel' }> = {
  paid: { label: 'Paid', tone: 'nude' },
  confirmed: { label: 'Confirmed', tone: 'white' },
  pending: { label: 'Pending', tone: 'nude' },
  deposit: { label: 'Pay deposit', tone: 'caramel' },
};

/** Card-level view of a provider. */
export type ProviderCard = {
  id: string;
  name: string;
  shortName: string;
  photo: string;
  rating: number;
  /** "Home visit" or the area. */
  where: string;
  from: number;
};

export const providerCard = (id: string): ProviderCard => {
  const p = provider(id);
  return { id: p.id, name: p.name, shortName: p.shortName, photo: p.photo, rating: p.rating, where: p.homeVisit ? 'Home visit' : p.area, from: fromPrice(p) };
};

export const child = (id: string) => db.children.find((c) => c.id === id) ?? db.children[0];

/** "LN" from "Lina", "OM" from "Omar M." */
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((w) => w[0] ?? '')
    .join('')
    .slice(0, 2)
    .toUpperCase()
    .padEnd(2, name.slice(1, 2).toUpperCase());
