import { handle, installId, json } from '@/lib/http';
import { quotaStatus } from '@/lib/quota';

/** GET /api/ai/quota — this install's monthly usage (ADD-01, settings). */
export const GET = handle(async (req: Request) => json(await quotaStatus(installId(req)!)));
