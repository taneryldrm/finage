import { kv } from '@/lib/redis';

/** Only what the user explicitly shares: sender name, amount, due date (docs/10 §2). Deleted after 30 days. */
export type DebtLink = { sender: string; amountMinor: number; dueDate: string | null; createdAt: string; expiresAt: string };

export const LINK_TTL = 30 * 24 * 3600;
export const linkKey = (id: string) => `debt:${id}`;
export const getDebtLink = (id: string) => kv.get<DebtLink>(linkKey(id));
