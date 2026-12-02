import { useSyncExternalStore } from 'react';

import seed from './db.json';
import { clearSnapshot, loadSnapshot, saveSnapshot } from './storage';

// The app's database. `db.json` is the seed; the live copy is persisted (file / localStorage) after
// every mutation, so the demo user's changes survive a reload. Screens read `db.<table>` and call the
// CRUD helpers below; components that render mutable tables call `useDb()` so they re-render.
// ponytail: replace the helpers' bodies with API calls when a backend exists — the screens won't change.

// ---- row types (JSON infers too-narrow unions / never[] for empty arrays) ----
type Seed = typeof seed;
export type User = Omit<Seed['users'][number], 'interests'> & { interests: string[] };
export type Provider = Seed['providers'][number];
export type Service = Seed['services'][number];
export type Deal = Seed['deals'][number];
export type Booking = {
  id: string;
  userId: string;
  providerId: string;
  serviceIds: string[];
  stylist: string;
  date: string;
  time: string;
  place: 'salon' | 'home';
  status: 'pending' | 'confirmed' | 'paid' | 'completed' | 'cancelled';
  total: number;
  deposit: number;
  pay: string;
  reviewed?: boolean;
  notes?: string;
  addons?: string[];
  who?: string;
  cancelReason?: string;
  promo?: string;
};
export type Review = {
  id: string;
  userId: string;
  bookingId: string;
  providerId: string;
  rating: number;
  scores: Record<string, number>;
  text: string;
  photos: string[];
  date: string;
};
export type Notification = Omit<Seed['notifications'][number], 'kind'> & { kind: 'booking' | 'offer' | 'provider' };
export type Ticket = Omit<Seed['tickets'][number], 'status'> & { status: string; body?: string };
export type Activity = Seed['activity'][number];
export type Child = Seed['children'][number];
export type Board = Seed['boards'][number];
export type Milestone = Seed['wedding']['milestones'][number];
export type TeamPro = Seed['team']['pros'][number];
export type Promo = Seed['promos'][number];
export type Message = {
  id: string;
  userId: string;
  role: 'user' | 'assistant';
  text: string;
  photo?: string;
  chips?: string[];
  matches?: { providerId: string; match: number }[];
};
export type SavedProvider = { id: string; userId: string; providerId: string };
export type SavedService = { id: string; userId: string; serviceId: string };
export type Session = { userId: string | null; locale: 'en' | 'ar' };

export type DB = Omit<
  Seed,
  'users' | 'bookings' | 'reviews' | 'notifications' | 'tickets' | 'messages' | 'savedProviders' | 'session' | 'extraProviders'
> & {
  users: User[];
  bookings: Booking[];
  reviews: Review[];
  notifications: Notification[];
  tickets: Ticket[];
  messages: Message[];
  savedProviders: SavedProvider[];
  session: Session;
  extraProviders: Provider[];
};

/** Tables whose rows have an `id`. */
export type Table = {
  [K in keyof DB]: DB[K] extends { id: string }[] ? K : never;
}[keyof DB];
export type Row<T extends Table> = DB[T][number];

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v));

// ---- live state + subscriptions ----
export const db: DB = clone(seed) as unknown as DB;

const listeners = new Set<() => void>();
let version = 0;
const notify = () => {
  version++;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
const getVersion = () => version;
/** Subscribe a component to database changes (returns a change counter; read `db.*` directly). */
export const useDb = () => useSyncExternalStore(subscribe, getVersion, getVersion);

let timer: ReturnType<typeof setTimeout> | undefined;
const persist = () => {
  clearTimeout(timer);
  timer = setTimeout(() => saveSnapshot(JSON.stringify(db)), 150);
};

/** Load the persisted snapshot (same seed version only). Call once at startup. */
export async function hydrate() {
  const raw = await loadSnapshot();
  if (!raw) return;
  try {
    const saved = JSON.parse(raw);
    if (saved.version === seed.version) {
      Object.assign(db, saved);
      notify();
    }
  } catch {}
}

/** Back to the seed (Profile → "Reset demo data"). */
export async function resetDb() {
  Object.assign(db, clone(seed));
  await clearSnapshot();
  notify();
}

// ---- CRUD ----
export function get<T extends Table>(table: T, id: string): Row<T> | undefined {
  return (db[table] as Row<T>[]).find((r) => r.id === id);
}
export function list<T extends Table>(table: T, where?: (r: Row<T>) => boolean): Row<T>[] {
  const rows = db[table] as Row<T>[];
  return where ? rows.filter(where) : rows;
}
export function insert<T extends Table>(table: T, row: Row<T>, position: 'start' | 'end' = 'end') {
  const rows = db[table] as Row<T>[];
  (db[table] as Row<T>[]) = position === 'start' ? [row, ...rows] : [...rows, row];
  notify();
  persist();
  return row;
}
export function update<T extends Table>(table: T, id: string, patch: Partial<Row<T>>) {
  (db[table] as Row<T>[]) = (db[table] as Row<T>[]).map((r) => (r.id === id ? { ...r, ...patch } : r));
  notify();
  persist();
}
export function remove<T extends Table>(table: T, id: string) {
  (db[table] as Row<T>[]) = (db[table] as Row<T>[]).filter((r) => r.id !== id);
  notify();
  persist();
}
/** Replace a non-table value (`session`, `wedding`, `team`…), shallow-merged. */
export function set<K extends keyof DB>(key: K, patch: Partial<DB[K]>) {
  db[key] = { ...(db[key] as object), ...patch } as DB[K];
  notify();
  persist();
}
export const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;

// ---- formatting ----
export const egp = (n: number) => `EGP ${n.toLocaleString('en-US')}`;
/** Map pin label: 450 -> "EGP 450", 2500 -> "EGP 2.5k". */
export const egpShort = (n: number) => (n < 1000 ? egp(n) : `EGP ${n / 1000}k`);
/** "EGP 184k" for the budget cards. */
export const egpK = (n: number) => (n >= 1000 ? `EGP ${Math.round(n / 1000)}k` : egp(n));

// ---- lookups ----
export const provider = (id?: string) => db.providers.find((p) => p.id === id) ?? db.providers[0];
export const service = (id: string) => db.services.find((s) => s.id === id) ?? db.services[0];
export const servicesOf = (providerId: string) => db.services.filter((s) => s.providerId === providerId);
/** Cheapest service = the "from" price on cards. */
export const fromPrice = (p: Provider) => Math.min(...servicesOf(p.id).map((s) => s.price));
export const promo = (code?: string) => db.promos.find((p) => p.code === code) ?? db.promos[0];

/** Short card line: "Home visit · 2.4 km" or the area. */
export const whereShort = (p: Provider) => (p.homeVisit ? `Home visit · ${p.km} km` : p.area);
/** Long card line: "Bridal & soft glam · Home · 2.4 km". */
export const whereLong = (p: Provider) => `${p.kind} · ${p.homeVisit ? 'Home' : p.area} · ${p.km} km`;

/** Digits only, so "+20 100 000 0000" and "01000000000" match. */
const digits = (s: string) => s.replace(/\D/g, '').replace(/^20/, '').replace(/^0/, '');
export const findUser = (phoneOrEmail: string) => {
  const q = phoneOrEmail.trim().toLowerCase();
  return db.users.find((u) => u.email === q || (digits(q) !== '' && digits(u.phone) === digits(q)));
};

export const newBookingId = () => `ZN-${Math.floor(40000 + Math.random() * 59999)}`;

// ---- bookings ----
const DAY_INDEX: Record<string, number> = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };
export const isUpcoming = (b: Booking) => b.status === 'pending' || b.status === 'confirmed' || b.status === 'paid';
/** "Signature blow-dry" + "Soft waves" → "Blow-dry + soft waves". */
export const bookingTitle = (b: Booking) =>
  b.serviceIds
    .map((id, i) => {
      const n = service(id).name.replace(/^Signature /, '');
      return i === 0 ? n.charAt(0).toUpperCase() + n.slice(1) : n.charAt(0).toLowerCase() + n.slice(1);
    })
    .join(' + ');
/** "6:00 PM" → "6 PM". */
export const timeShort = (t: string) => t.replace(/:00(?= [AP]M)/, '');
/** "Thu 6 PM" for a booking in this calendar week, else the full date. */
export const whenShort = (b: Booking) => {
  const [d, n] = b.date.split(' ');
  const inWeek = db.calendar.days.some((x) => x.d === d && String(x.n) === n);
  return inWeek ? `${d} ${timeShort(b.time)}` : b.date;
};
/** "In 2 days" / "Today" / "Tomorrow" relative to calendar.today. */
export const daysAway = (b: Booking) => {
  const n = Number(b.date.split(' ')[1]);
  const diff = n - db.calendar.today;
  if (Number.isNaN(diff) || diff > 6 || diff < 0) {
    const d = b.date.split(' ')[0];
    const delta = ((DAY_INDEX[d] ?? 0) - DAY_INDEX['Mon'] + 7) % 7;
    return delta === 0 ? 'Today' : `In ${delta} days`;
  }
  return diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : `In ${diff} days`;
};
