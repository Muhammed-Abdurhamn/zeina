import { type Booking, db, insert, list, remove, type Review, set, uid, update, useDb, type User } from '@/data/db';

// The signed-in user and everything that hangs off her, read live from the database.
// `db.session.userId` is persisted with the rest of the snapshot, so a reload stays signed in.

export function useSession() {
  useDb();
  return currentSession();
}

export function currentSession() {
  const userId = db.session.userId;
  const user = db.users.find((u) => u.id === userId) ?? null;
  return {
    user,
    saved: list('savedProviders', (s) => s.userId === userId).map((s) => s.providerId),
    savedServices: list('savedServices', (s) => s.userId === userId).map((s) => s.serviceId),
    bookings: list('bookings', (b) => b.userId === userId),
    reviews: list('reviews', (r) => r.userId === userId),
    notifications: list('notifications', (n) => n.userId === userId),
    children: list('children', (c) => c.userId === userId),
    boards: list('boards', (b) => b.userId === userId),
    tickets: list('tickets', (t) => t.userId === userId),
    activity: list('activity', (a) => a.userId === userId),
  };
}

export const userId = () => db.session.userId ?? 'u1';

export const signIn = (user: User) => set('session', { userId: user.id });
export const signOut = () => set('session', { userId: null });

export const updateUser = (patch: Partial<User>) => update('users', userId(), patch);

// ---- saved ----
export function toggleSavedProvider(providerId: string) {
  const row = db.savedProviders.find((s) => s.userId === userId() && s.providerId === providerId);
  if (row) remove('savedProviders', row.id);
  else insert('savedProviders', { id: uid('sp'), userId: userId(), providerId });
}
export function toggleSavedService(serviceId: string) {
  const row = db.savedServices.find((s) => s.userId === userId() && s.serviceId === serviceId);
  if (row) remove('savedServices', row.id);
  else insert('savedServices', { id: uid('ss'), userId: userId(), serviceId });
}

// ---- bookings / reviews ----
export const addBooking = (b: Booking) => insert('bookings', b, 'start');
export const updateBooking = (id: string, patch: Partial<Booking>) => update('bookings', id, patch);

export function addReview(r: Omit<Review, 'userId'>) {
  insert('reviews', { ...r, userId: userId() }, 'start');
  updateBooking(r.bookingId, { reviewed: true });
  // Rating rolls into the provider's average.
  const p = db.providers.find((x) => x.id === r.providerId);
  if (p) {
    const rating = Math.round(((p.rating * p.reviews + r.rating) / (p.reviews + 1)) * 10) / 10;
    update('providers', p.id, { rating, reviews: p.reviews + 1 });
  }
}

// ---- wallet ----
export function addActivity(a: { icon: string; title: string; amount: string; positive: boolean }) {
  insert('activity', { id: uid('a'), userId: userId(), date: dateLabel(), ...a }, 'start');
}
export function addPoints(n: number) {
  const u = db.users.find((x) => x.id === userId());
  if (u) updateUser({ points: u.points + n });
}
export function addWallet(n: number) {
  const u = db.users.find((x) => x.id === userId());
  if (u) updateUser({ wallet: u.wallet + n });
}

// ---- notifications ----
export const markRead = (id: string) => update('notifications', id, { read: true });
export const markAllRead = () =>
  db.notifications.filter((n) => n.userId === userId() && !n.read).forEach((n) => update('notifications', n.id, { read: true }));
export function notify(n: { kind: 'booking' | 'offer' | 'provider'; icon: string; title: string; body: string }) {
  insert('notifications', { id: uid('n'), userId: userId(), when: 'Just now', today: true, read: false, ...n }, 'start');
}

/** "25 Nov" — the seed calendar's today. */
export const dateLabel = () => `${db.calendar.today} Nov`;
