import { db, type User } from '@/data/db';

// Wallet & rewards helpers (Flow 06). Values live on the user row + db.tiers / db.promos.

/** 1,340 pts → EGP 134. */
export const pointsValue = (pts: number) => Math.floor(pts / db.tiers.pointsPerEgp);
export const pointsToNextTier = (u: User) => Math.max(0, db.tiers.nextAt - u.points);
