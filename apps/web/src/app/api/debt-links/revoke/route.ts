import { z } from 'zod';

import { ID_RE } from '@/lib/ids';
import { clientIp, handle, HttpError, json, rateLimit, readJson } from '@/lib/http';
import { kv } from '@/lib/redis';
import { linkKey } from '../store';

/** POST /api/debt-links/revoke — the 128-bit id itself is the capability. */
export const POST = handle(async (req: Request) => {
  await rateLimit(`revoke:${clientIp(req)}`, 10, 100);
  const p = z.object({ id: z.string().regex(ID_RE) }).safeParse(await readJson(req, 500));
  if (!p.success) throw new HttpError(400, 'bad_input');
  await kv.del(linkKey(p.data.id));
  return json({ ok: true });
});
