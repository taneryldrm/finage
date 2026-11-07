import { z } from 'zod';

import { randomId } from '@/lib/ids';
import { clientIp, handle, HttpError, installId, json, rateLimit, readJson } from '@/lib/http';
import { kv } from '@/lib/redis';
import { LINK_TTL, linkKey, type DebtLink } from './store';

const input = z.object({
  sender: z.string().trim().min(1).max(40),
  amountMinor: z.number().int().positive().max(100_000_000_00),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}/).nullable().optional(),
});

/** POST /api/debt-links — create a share link (DEBT-05 → WEB-01). */
export const POST = handle(async (req: Request) => {
  const subject = installId(req, false) ?? `ip:${clientIp(req)}`;
  await rateLimit(`debt:${subject}`, 5, 50);
  const p = input.safeParse(await readJson(req, 2_000));
  if (!p.success) throw new HttpError(400, 'bad_input');
  const id = randomId();
  const now = new Date();
  const link: DebtLink = {
    sender: p.data.sender,
    amountMinor: p.data.amountMinor,
    dueDate: p.data.dueDate?.slice(0, 10) ?? null,
    createdAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + LINK_TTL * 1000).toISOString(),
  };
  await kv.set(linkKey(id), link, LINK_TTL);
  return json({ id, expiresAt: link.expiresAt }, 201);
});
