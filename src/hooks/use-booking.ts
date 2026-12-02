import { type Booking, db, newBookingId, service, servicesOf } from '@/data/db';
import { createStore } from '@/hooks/create-store';
import { addActivity, addBooking, addPoints, addWallet, notify, updateBooking, userId } from '@/hooks/use-session';

// Booking draft shared across Provider → Book → Details → Review. `rescheduleId` = editing an existing booking.
const DEFAULT = {
  providerId: 'layla',
  services: ['blowdry', 'waves'] as string[],
  stylist: 'any',
  day: 25,
  place: 'home' as 'salon' | 'home',
  time: '3:15' as string | null,
  who: 'me' as 'me' | 'other' | 'child',
  addons: ['mask'] as string[],
  notes: 'Loose beachy waves, volume at the crown. Event starts at 7 PM.',
  promo: true,
  pay: 'visa' as 'visa' | 'wallet' | 'new',
  rescheduleId: null as string | null,
};

export const booking = createStore(DEFAULT);
// Named `useX` so React Compiler treats it as a hook.
export const useBooking = booking.use;

/** Start a fresh draft for a provider (optionally with services preselected). */
export const startBooking = (providerId: string, services?: string[]) =>
  booking.set({
    ...DEFAULT,
    providerId,
    services: services ?? servicesOf(providerId).slice(0, 1).map((s) => s.id),
    notes: '',
    addons: [],
  });

/** Edit an existing booking's slot: Book → Review → "Pay now" updates it instead of inserting. */
export const rescheduleBooking = (b: Booking) =>
  booking.set({
    ...DEFAULT,
    providerId: b.providerId,
    services: b.serviceIds,
    stylist: b.stylist,
    place: b.place,
    who: (b.who as typeof DEFAULT.who) ?? 'me',
    addons: b.addons ?? [],
    notes: b.notes ?? '',
    promo: !!b.promo,
    pay: (b.pay as typeof DEFAULT.pay) ?? 'visa',
    rescheduleId: b.id,
  });

type Draft = ReturnType<typeof booking.get>;

export const chosenServices = (b: Draft) => b.services.map(service);
export const chosenAddons = (b: Draft) => db.addons.filter((a) => b.addons.includes(a.id));

export function totals(b: Draft) {
  const services = chosenServices(b).reduce((n, s) => n + s.price, 0);
  const addons = chosenAddons(b).reduce((n, a) => n + a.price, 0);
  const transport = b.place === 'home' ? db.transport : 0;
  const gross = services + addons + transport;
  const discount = b.promo ? Math.round((gross * db.promo.pct) / 100) : 0;
  const total = gross - discount;
  const deposit = Math.ceil((total * db.depositPct) / 10) * 10;
  return { services, addons, transport, discount, total, deposit };
}

export const duration = (b: Draft) => {
  const m = chosenServices(b).reduce((n, s) => n + s.min, 0);
  return m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}m` : ''}` : `${m}m`;
};

/** "Pay now": write the booking (new or rescheduled), wallet/points/activity/notification, clear the draft. */
export function placeBooking() {
  const b = booking.get();
  const { total, deposit } = totals(b);
  const day = db.calendar.days.find((d) => d.n === b.day)!;
  const providerName = db.providers.find((p) => p.id === b.providerId)?.shortName ?? 'Your provider';
  const fields = {
    providerId: b.providerId,
    serviceIds: b.services,
    stylist: b.stylist,
    date: `${day.d} ${day.n} Nov`,
    // Slots are stored without AM/PM; the group they sit in decides it.
    time: b.time ? `${b.time} ${db.calendar.slots[0].times.some((t) => t.t === b.time) ? 'AM' : 'PM'}` : '',
    place: b.place,
    total,
    deposit,
    pay: b.pay,
    notes: b.notes,
    addons: b.addons,
    who: b.who,
    promo: b.promo ? db.promo.code : undefined,
  };

  let id = b.rescheduleId;
  if (id) {
    updateBooking(id, fields);
    notify({ kind: 'booking', icon: 'calendar-15', title: 'Booking rescheduled', body: `${providerName} moved to ${fields.date}, ${fields.time}.` });
  } else {
    id = newBookingId();
    addBooking({ id, userId: userId(), status: 'pending', ...fields });
    // ponytail: no payment SDK — the deposit "charge" is a wallet/activity entry.
    if (b.pay === 'wallet') addWallet(-deposit);
    addActivity({ icon: 'card-20', title: `Deposit · ${providerName}`, amount: `– EGP ${deposit.toLocaleString('en-US')}`, positive: false });
    const pts = Math.round(total / 10);
    addPoints(pts);
    addActivity({ icon: 'star-20', title: `Points · ${providerName}`, amount: `+${pts} pts`, positive: true });
    notify({ kind: 'booking', icon: 'check-16', title: 'Request sent', body: `${providerName} usually confirms within 15 minutes.` });
  }
  booking.reset();
  return id;
}
