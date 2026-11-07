import { eq } from 'drizzle-orm';

import type { DB } from '@/db/client';
import { assets, assetTrades, buyDecisions, recurringRules, categories, installmentPlans, savingsEvents, debtPayments, debts, goalContributions, goals, limits, prices, profile, subscriptionPrices, subscriptions, transactions, wallets } from '@/db/schema';
import { QTY } from '@/domain/assets';
import { periodKey, toLocalDate } from '@/domain/period';
import { uuidv7 } from '@/lib/id';

/**
 * "Örnek veriyle dene" (docs/12 §5) — loads the Figma sample data locally. Never sent anywhere.
 * Replaces existing wallets/transactions.
 */
export async function seedDemoData(d: DB, now = new Date()) {
  const cats = await d.select().from(categories);
  const cat = (key: string) => cats.find((c) => c.systemKey === key)?.id ?? null;
  const y = now.getFullYear();
  const m = now.getMonth();
  const day = (n: number) => new Date(y, m, n, 12, 0);

  await d.transaction(async (tx) => {
    const W = { cash: uuidv7(), garanti: uuidv7(), enpara: uuidv7(), bonus: uuidv7() };
    await tx.delete(transactions);
    await tx.delete(goalContributions);
    await tx.delete(goals);
    const G = { japan: uuidv7(), pc: uuidv7(), summer: uuidv7() };
    await tx.insert(goals).values([
      { id: G.japan, name: 'Japonya Tatili', emoji: '✈️', targetMinor: 20000000, targetDate: toLocalDate(new Date(y + 1, 5, 1)) },
      { id: G.pc, name: 'Yeni bilgisayar', emoji: '💻', targetMinor: 4500000 },
      { id: G.summer, name: 'Yaz tatili', emoji: '🏖️', targetMinor: 3500000, status: 'completed', completedAt: new Date(y, 7, 20).toISOString() },
    ]);
    const contrib = (goalId: string, amt: number, back: number) => ({ id: uuidv7(), goalId, amountMinor: amt, localDate: toLocalDate(new Date(y, m - back, 1)) });
    await tx.insert(goalContributions).values([
      ...Array.from({ length: 8 }, (_, i) => contrib(G.japan, i < 2 ? 950000 : 1200000 - (i === 7 ? 280000 : 0), i)),
      contrib(G.pc, 600000, 0),
      contrib(G.pc, 600000, 2),
      contrib(G.summer, 3500000, 4),
    ]);
    await tx.delete(limits);
    const pk = periodKey(now, 1);
    await tx.insert(limits).values([
      { id: uuidv7(), scope: 'total', amountMinor: 4500000, startsPeriodKey: pk },
      ...([['food', 400000], ['subscriptions', 120000], ['market', 800000], ['entertainment', 300000], ['transport', 250000]] as const).map(([k, a]) => ({
        id: uuidv7(),
        scope: 'category' as const,
        categoryId: cat(k),
        amountMinor: a,
        startsPeriodKey: pk,
      })),
    ]);
    await tx.delete(recurringRules);
    const R: [string, 'expense' | 'income', number, string, string, number, 'auto' | 'confirm'][] = [
      ['Kira', 'expense', 1800000, 'rent', W.enpara, 1, 'auto'],
      ['Turkcell', 'expense', 44990, 'bills', W.enpara, 14, 'auto'],
      ['Maaş', 'income', 6500000, 'salary', W.enpara, 15, 'confirm'],
    ];
    for (const [merchant, type, amount, key, walletId, dd, mode] of R) {
      const anchor = toLocalDate(new Date(y, m, dd));
      const next = dd > now.getDate() ? anchor : toLocalDate(new Date(y, m + 1, dd));
      await tx.insert(recurringRules).values({ id: uuidv7(), template: { type, amount, walletId, categoryId: cat(key), merchant }, frequency: 'monthly', anchorDate: anchor, nextRunDate: next, mode });
    }
    await tx.delete(installmentPlans);
    const plan = uuidv7();
    await tx.insert(installmentPlans).values({ id: plan, walletId: W.bonus, totalMinor: 249900, count: 3, firstPeriodKey: pk, merchantNormalized: 'Zara', categoryId: cat('clothing') });
    for (let i = 0; i < 3; i++) {
      const dt = new Date(y, m + i, 3, 14, 20);
      await tx.insert(transactions).values({ id: uuidv7(dt.getTime()), type: 'expense', amountMinor: 83300, amountBaseMinor: 83300, walletId: W.bonus, categoryId: cat('clothing'), merchantRaw: 'Zara', merchantNormalized: 'Zara', note: i === 0 ? 'Kışlık mont' : null, occurredAt: dt.toISOString(), localDate: toLocalDate(dt), periodKey: periodKey(dt, 1), source: 'nl', installmentPlanId: plan, installmentNo: i + 1 });
    }
    await tx.delete(savingsEvents);
    await tx.delete(buyDecisions);
    const B: [string, number, 'skipped' | 'bought' | 'later', number][] = [['Kahve makinesi', 245000, 'skipped', 2], ['Oyun konsolu', 2200000, 'later', -10], ['Koşu ayakkabısı', 320000, 'bought', -24]];
    for (const [item, price, decision, dd] of B) {
      const bid = uuidv7();
      const at = new Date(y, m, dd);
      await tx.insert(buyDecisions).values({ id: bid, itemName: item, priceMinor: price, decision, createdAt: at.toISOString(), decidedAt: at.toISOString(), remindAt: decision === 'later' ? new Date(y, m, now.getDate() + 2).toISOString() : null });
      if (decision === 'skipped') await tx.insert(savingsEvents).values({ id: uuidv7(), source: 'buy_skipped', refId: bid, amountMinor: price, localDate: toLocalDate(at) });
    }
    for (const [back, amt] of [[3, 210000], [2, 640000], [1, 697000]] as const) await tx.insert(savingsEvents).values({ id: uuidv7(), source: 'buy_skipped', refId: 'old', amountMinor: amt, localDate: toLocalDate(new Date(y, m - back, 10)) });
    await tx.delete(debtPayments);
    await tx.delete(debts);
    const mert = uuidv7();
    await tx.insert(debts).values([
      { id: mert, counterpartyName: 'Mert', direction: 'lent', amountQty: 5000 * QTY, localDate: toLocalDate(new Date(y, m - 1, 2)), dueDate: toLocalDate(new Date(y, m, now.getDate() + 13)), note: 'Tatil masrafı' },
      { id: uuidv7(), counterpartyName: 'Selin', direction: 'lent', amountQty: 750 * QTY, localDate: toLocalDate(new Date(y, m - 1, 20)) },
      { id: uuidv7(), counterpartyName: 'Ayşe', direction: 'borrowed', amountQty: 1200 * QTY, localDate: toLocalDate(new Date(y, m - 1, 28)), dueDate: toLocalDate(new Date(y, m, now.getDate() + 2)) },
    ]);
    await tx.insert(debtPayments).values({ id: uuidv7(), debtId: mert, amountQty: 750 * QTY, localDate: toLocalDate(new Date(y, m - 1, 25)) });
    await tx.delete(assetTrades);
    await tx.delete(assets);
    await tx.delete(prices);
    const A: [string, 'gold' | 'fx' | 'fund' | 'stock' | 'crypto', string, 'gram' | 'piece' | 'share' | 'coin', number, number, number][] = [
      ['XAU_GRAM', 'gold', 'Gram altın', 'gram', 42, 221100, 305000],
      ['XAU_CEYREK', 'gold', 'Çeyrek altın', 'piece', 3, 727160, 981667],
      ['USD', 'fx', 'Dolar', 'piece', 1500, 3945, 4300],
      ['TEFAS:AFT', 'fund', 'AFT', 'share', 2000, 3066, 3710],
      ['BIST:THYAO', 'stock', 'THYAO', 'share', 50, 78750, 75600],
      ['CG:bitcoin', 'crypto', 'Bitcoin', 'coin', 0.015, 198684200, 302000000],
    ];
    for (const [code, type, name, unit, qty, buy, nowPrice] of A) {
      const id = uuidv7();
      await tx.insert(assets).values({ id, code, type, name, unit });
      await tx.insert(assetTrades).values({ id: uuidv7(), assetId: id, side: 'buy', qty: Math.round(qty * QTY), unitPriceMinor: buy, localDate: toLocalDate(new Date(y - 1, m, 14)) });
      for (let i = 12; i >= 0; i--) {
        const t = new Date(y, m - i, i === 0 ? now.getDate() - 1 : 15, 18, 0);
        const f = 1 - i / 12;
        const wiggle = 1 + Math.sin(i * 1.7) * 0.03;
        await tx.insert(prices).values({ code, priceMinor: Math.round((buy + (nowPrice - buy) * f) * wiggle), asOf: t.toISOString(), source: 'demo' });
      }
    }
    await tx.delete(wallets);
    await tx
      .update(profile)
      .set({ displayName: 'Ece', payday: 15, monthStartDay: 1, aiConsent: true, onboardingCompletedAt: now.toISOString() })
      .where(eq(profile.id, 'me'));

    await tx.insert(wallets).values([
      { id: W.cash, name: 'Nakit', type: 'cash', initialBalanceMinor: 163000, sortOrder: 0 },
      { id: W.garanti, name: 'Garanti Vadesiz', type: 'bank', initialBalanceMinor: 2170000, sortOrder: 1 },
      { id: W.enpara, name: 'Enpara', type: 'bank', initialBalanceMinor: 3755000, sortOrder: 2 },
      { id: W.bonus, name: 'Garanti Bonus', type: 'credit_card', initialBalanceMinor: -993151, creditLimitMinor: 6000000, statementDay: 25, dueDay: 9, sortOrder: 3 },
    ]);
    await tx.delete(subscriptionPrices);
    await tx.delete(subscriptions);
    const S: [string, string | null, number, number, number?][] = [
      ['Spor salonu', 'gym', 150000, 5],
      ['ChatGPT Plus', 'chatgpt', 84900, 18],
      ['Netflix', 'netflix', 27999, now.getDate() + 4],
      ['Spotify', 'spotify', 11999, 22, 9999],
      ['YouTube Premium', 'youtube', 7999, 25],
      ['iCloud', 'icloud', 4999, 20],
    ];
    for (const [name, key, amt, dd, old] of S) {
      const sid = uuidv7();
      await tx.insert(subscriptions).values({ id: sid, name, serviceKey: key, merchantNormalized: name, amountMinor: amt, cycle: 'monthly', nextRenewalDate: toLocalDate(new Date(y, m, dd)), status: 'active', walletId: W.bonus, categoryId: cat('subscriptions') });
      await tx.insert(subscriptionPrices).values([
        { id: uuidv7(), subscriptionId: sid, amountMinor: amt, effectiveDate: toLocalDate(new Date(y, m - 1, dd)) },
        { id: uuidv7(), subscriptionId: sid, amountMinor: old ?? amt, effectiveDate: toLocalDate(new Date(y, m - 2, dd)) },
        { id: uuidv7(), subscriptionId: sid, amountMinor: old ?? amt, effectiveDate: toLocalDate(new Date(y, m - 3, dd)) },
      ]);
    }

    const rows: [string, 'expense' | 'income', number, string, string, number][] = [
      [W.bonus, 'expense', 128450, 'market', 'Migros', 6],
      [W.bonus, 'expense', 27999, 'subscriptions', 'Netflix', 2],
      [W.enpara, 'expense', 1800000, 'rent', 'Kira', 1],

      [W.cash, 'expense', 38000, 'food', 'Yemeksepeti', 6],

      [W.enpara, 'income', 1500000, 'rental_income', 'Kira Geliri', 5],
      [W.cash, 'income', 70000, 'other_income', 'İkinci El Satış', 4],
      [W.bonus, 'expense', 38400, 'market', 'A101', 2],
      [W.cash, 'expense', 14200, 'cafe', 'Starbucks', 5],
      [W.cash, 'expense', 342000, 'food', 'Restoran', 5],
      [W.bonus, 'expense', 165000, 'entertainment', 'Sinema', 3],
      [W.cash, 'expense', 100000, 'transport', 'Taksi', 4],
      [W.bonus, 'expense', 80000, 'subscriptions', 'Spotify', 1],
    ];
    for (let back = 1; back <= 3; back++) {
      const extra: [string, 'expense', number, string, string, number][] = [
        [W.bonus, 'expense', 710000, 'market', 'Migros', 10],
        [W.cash, 'expense', 400000, 'food', 'Yemeksepeti', 12],
        [W.cash, 'expense', 220000, 'transport', 'Taksi', 14],
        [W.bonus, 'expense', 260000, 'entertainment', 'Sinema', 18],
        [W.bonus, 'expense', 120000, 'subscriptions', 'Netflix', 2],
        [W.bonus, 'expense', back === 3 ? 12900 : 14900, 'subscriptions', 'Exxen', 12],
        [W.cash, 'expense', 98000 + back * 11000, 'cafe', 'Starbucks', 8],
        [W.bonus, 'expense', back === 1 ? 98000 : 82000, 'market', 'Migros', 22],
      ];
      for (const [walletId, type, amount, key, merchant, dd] of extra) {
        const date = new Date(y, m - back, dd, 12);
        rows.push([walletId, type, amount, key, merchant, 0]);
        (rows[rows.length - 1] as unknown as { date?: Date }).date = date;
      }
    }
    await tx.insert(transactions).values(
      rows.map((r) => {
        const [walletId, type, amount, key, merchant, dd] = r;
        const date = (r as unknown as { date?: Date }).date ?? day(dd);
        return {
          id: uuidv7(date.getTime()),
          type,
          amountMinor: amount,
          amountBaseMinor: amount,
          walletId,
          categoryId: cat(key),
          merchantRaw: merchant,
          merchantNormalized: merchant,
          occurredAt: date.toISOString(),
          localDate: toLocalDate(date),
          periodKey: periodKey(date, 1),
          source: 'manual' as const,
        };
      }),
    );
  });
}
