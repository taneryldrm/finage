import { eq, inArray, isNull, lt, notInArray, or } from 'drizzle-orm';

import type { DB } from '@/db/client';
import { chatMessages, conversations } from '@/db/schema';
import { uuidv7 } from '@/lib/id';

/** Conversations are kept for 3 days after their last message, then removed with their messages. */
export const KEEP_DAYS = 3;

/** Title from the first message: first sentence, trimmed to ~40 chars on a word boundary, capitalized. */
export function makeTitle(text: string) {
  const first = text.replace(/\s+/g, ' ').trim().split(/(?<=[.?!])\s/)[0] ?? text;
  let t = first.length > 42 ? `${first.slice(0, 42).replace(/\s+\S*$/, '')}…` : first;
  t = t.replace(/[.!]+$/, '');
  return t ? t.charAt(0).toLocaleUpperCase('tr-TR') + t.slice(1) : 'Yeni sohbet';
}

export async function createConversation(d: DB, firstMessage: string) {
  const id = uuidv7();
  await d.insert(conversations).values({ id, title: makeTitle(firstMessage) });
  return id;
}

export async function touchConversation(d: DB, id: string) {
  await d.update(conversations).set({ updatedAt: new Date().toISOString() }).where(eq(conversations.id, id));
}

export async function deleteConversation(d: DB, id: string) {
  await d.delete(chatMessages).where(eq(chatMessages.conversationId, id));
  await d.delete(conversations).where(eq(conversations.id, id));
}

/** Drops conversations idle for more than KEEP_DAYS, plus any message that lost its conversation. */
export async function purgeOldConversations(d: DB, now = new Date()) {
  const cutoff = new Date(now.getTime() - KEEP_DAYS * 24 * 3600 * 1000).toISOString();
  const old = await d.select({ id: conversations.id }).from(conversations).where(lt(conversations.updatedAt, cutoff));
  if (old.length) {
    const ids = old.map((o) => o.id);
    await d.delete(chatMessages).where(inArray(chatMessages.conversationId, ids));
    await d.delete(conversations).where(inArray(conversations.id, ids));
  }
  const live = (await d.select({ id: conversations.id }).from(conversations)).map((c) => c.id);
  await d.delete(chatMessages).where(live.length ? or(isNull(chatMessages.conversationId), notInArray(chatMessages.conversationId, live)) : undefined);
}
