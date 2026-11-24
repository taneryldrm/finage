/**
 * Local database schema — docs/07-veri-modeli.md.
 * Money = integer minor units (kuruş). Quantities = × 10^8. FX = × 10^6. Dates: UTC ISO + local YYYY-MM-DD.
 */
import { sql } from 'drizzle-orm';
import { index, integer, primaryKey, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

const common = {
  id: text('id').primaryKey(),
  createdAt: text('created_at').notNull().default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ','now'))`),
  updatedAt: text('updated_at').notNull().default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ','now'))`),
  deletedAt: text('deleted_at'),
};

// 2.1 Profile & settings ------------------------------------------------------
export const profile = sqliteTable('profile', {
  id: text('id').primaryKey().default('me'),
  displayName: text('display_name'),
  baseCurrency: text('base_currency').notNull().default('TRY'),
  incomeRange: text('income_range', {
    enum: ['lt25k', '25_45k', '45_70k', '70_100k', '100_150k', 'gt150k', 'undisclosed'],
  }),
  payday: integer('payday'),
  monthStartDay: integer('month_start_day').notNull().default(1),
  timezone: text('timezone').notNull().default('Europe/Istanbul'),
  locale: text('locale').notNull().default('tr-TR'),
  aiConsent: integer('ai_consent', { mode: 'boolean' }).notNull().default(false),
  aiConsentAt: text('ai_consent_at'),
  onboardingCompletedAt: text('onboarding_completed_at'),
  createdAt: common.createdAt,
  updatedAt: common.updatedAt,
});

export const appSettings = sqliteTable('app_settings', {
  key: text('key').primaryKey(),
  value: text('value', { mode: 'json' }).notNull(),
});

// 2.2 Wallets & categories ----------------------------------------------------
export const wallets = sqliteTable('wallets', {
  ...common,
  name: text('name').notNull(),
  type: text('type', { enum: ['cash', 'bank', 'credit_card', 'other'] }).notNull(),
  currency: text('currency').notNull().default('TRY'),
  initialBalanceMinor: integer('initial_balance_minor').notNull().default(0),
  creditLimitMinor: integer('credit_limit_minor'),
  /** Cards: available limit as entered by the user; moves with the card's transactions (banks can allow debt > limit). */
  availableInitialMinor: integer('available_initial_minor'),
  statementDay: integer('statement_day'),
  dueDay: integer('due_day'),
  color: text('color'),
  icon: text('icon'),
  sortOrder: integer('sort_order').notNull().default(0),
  archivedAt: text('archived_at'),
});

export const categories = sqliteTable('categories', {
  ...common,
  parentId: text('parent_id'),
  kind: text('kind', { enum: ['expense', 'income'] }).notNull(),
  systemKey: text('system_key').unique(),
  name: text('name').notNull(),
  icon: text('icon'),
  color: text('color'),
  sortOrder: integer('sort_order').notNull().default(0),
  isHidden: integer('is_hidden', { mode: 'boolean' }).notNull().default(false),
});

export const merchantRules = sqliteTable('merchant_rules', {
  id: text('id').primaryKey(),
  pattern: text('pattern').notNull().unique(),
  merchantNormalized: text('merchant_normalized').notNull(),
  categoryId: text('category_id').notNull(),
  hits: integer('hits').notNull().default(1),
  updatedAt: common.updatedAt,
});

// 2.3 Transactions ------------------------------------------------------------
export const transactions = sqliteTable(
  'transactions',
  {
    ...common,
    type: text('type', { enum: ['expense', 'income', 'transfer', 'adjustment'] }).notNull(),
    amountMinor: integer('amount_minor').notNull(),
    currency: text('currency').notNull().default('TRY'),
    fxRate: integer('fx_rate'),
    amountBaseMinor: integer('amount_base_minor').notNull(),
    walletId: text('wallet_id').notNull(),
    toWalletId: text('to_wallet_id'),
    toAmountMinor: integer('to_amount_minor'),
    categoryId: text('category_id'),
    merchantRaw: text('merchant_raw'),
    merchantNormalized: text('merchant_normalized'),
    note: text('note'),
    occurredAt: text('occurred_at').notNull(),
    localDate: text('local_date').notNull(),
    periodKey: text('period_key').notNull(),
    source: text('source', { enum: ['manual', 'nl', 'receipt', 'recurring', 'import'] }).notNull(),
    aiConfidence: real('ai_confidence'),
    installmentPlanId: text('installment_plan_id'),
    installmentNo: integer('installment_no'),
    recurringRuleId: text('recurring_rule_id'),
    subscriptionId: text('subscription_id'),
    receiptId: text('receipt_id'),
  },
  (t) => [
    index('tx_local_date').on(t.localDate),
    index('tx_period_type_cat').on(t.periodKey, t.type, t.categoryId),
    index('tx_wallet_date').on(t.walletId, t.localDate),
    index('tx_merchant_date').on(t.merchantNormalized, t.localDate),
    index('tx_deleted').on(t.deletedAt),
  ],
);

export const tags = sqliteTable('tags', { id: text('id').primaryKey(), name: text('name').notNull().unique() });
export const transactionTags = sqliteTable(
  'transaction_tags',
  { transactionId: text('transaction_id').notNull(), tagId: text('tag_id').notNull() },
  (t) => [primaryKey({ columns: [t.transactionId, t.tagId] })],
);

export const installmentPlans = sqliteTable('installment_plans', {
  ...common,
  walletId: text('wallet_id').notNull(),
  totalMinor: integer('total_minor').notNull(),
  currency: text('currency').notNull().default('TRY'),
  count: integer('count').notNull(),
  firstPeriodKey: text('first_period_key').notNull(),
  merchantNormalized: text('merchant_normalized'),
  categoryId: text('category_id'),
});

export const recurringRules = sqliteTable('recurring_rules', {
  ...common,
  template: text('template', { mode: 'json' }).notNull(),
  frequency: text('frequency', { enum: ['weekly', 'monthly', 'yearly'] }).notNull(),
  interval: integer('interval').notNull().default(1),
  anchorDate: text('anchor_date').notNull(),
  nextRunDate: text('next_run_date').notNull(),
  endDate: text('end_date'),
  mode: text('mode', { enum: ['auto', 'confirm'] }).notNull().default('confirm'),
  remindDaysBefore: integer('remind_days_before').notNull().default(1),
  pausedAt: text('paused_at'),
});

export const receipts = sqliteTable('receipts', {
  id: text('id').primaryKey(),
  merchant: text('merchant'),
  totalMinor: integer('total_minor'),
  vatMinor: integer('vat_minor'),
  localDate: text('local_date'),
  items: text('items', { mode: 'json' }),
  ocrSource: text('ocr_source', { enum: ['device', 'device+ai_text', 'ai_image'] }).notNull(),
  createdAt: common.createdAt,
});

// 2.4 Planning ----------------------------------------------------------------
export const limits = sqliteTable('limits', {
  ...common,
  scope: text('scope', { enum: ['total', 'category', 'tag'] }).notNull(),
  categoryId: text('category_id'),
  tagId: text('tag_id'),
  amountMinor: integer('amount_minor').notNull(),
  rollover: integer('rollover', { mode: 'boolean' }).notNull().default(false),
  source: text('source', { enum: ['manual', 'ai'] }).notNull().default('manual'),
  startsPeriodKey: text('starts_period_key').notNull(),
  endsPeriodKey: text('ends_period_key'),
});

export const goals = sqliteTable('goals', {
  ...common,
  name: text('name').notNull(),
  emoji: text('emoji'),
  imageUri: text('image_uri'),
  targetMinor: integer('target_minor').notNull(),
  currency: text('currency').notNull().default('TRY'),
  targetDate: text('target_date'),
  linkedWalletId: text('linked_wallet_id'),
  linkedAssetId: text('linked_asset_id'),
  status: text('status', { enum: ['active', 'completed', 'archived'] }).notNull().default('active'),
  completedAt: text('completed_at'),
});

export const goalContributions = sqliteTable('goal_contributions', {
  ...common,
  goalId: text('goal_id').notNull(),
  amountMinor: integer('amount_minor').notNull(),
  walletId: text('wallet_id'),
  localDate: text('local_date').notNull(),
  note: text('note'),
});

export const subscriptions = sqliteTable('subscriptions', {
  ...common,
  name: text('name').notNull(),
  serviceKey: text('service_key'),
  merchantNormalized: text('merchant_normalized').notNull(),
  amountMinor: integer('amount_minor').notNull(),
  currency: text('currency').notNull().default('TRY'),
  cycle: text('cycle', { enum: ['weekly', 'monthly', 'yearly'] }).notNull(),
  nextRenewalDate: text('next_renewal_date').notNull(),
  trialEndsDate: text('trial_ends_date'),
  status: text('status', { enum: ['suggested', 'active', 'cancelled', 'ignored'] }).notNull(),
  cancelledAt: text('cancelled_at'),
  remindDaysBefore: integer('remind_days_before').notNull().default(2),
  walletId: text('wallet_id'),
  categoryId: text('category_id'),
});

export const subscriptionPrices = sqliteTable('subscription_prices', {
  id: text('id').primaryKey(),
  subscriptionId: text('subscription_id').notNull(),
  amountMinor: integer('amount_minor').notNull(),
  effectiveDate: text('effective_date').notNull(),
});

// 2.5 Assets & debts ----------------------------------------------------------
export const assets = sqliteTable('assets', {
  ...common,
  type: text('type', { enum: ['fx', 'gold', 'silver', 'fund', 'stock', 'crypto', 'other'] }).notNull(),
  code: text('code').notNull(),
  name: text('name').notNull(),
  unit: text('unit', { enum: ['piece', 'gram', 'share', 'coin'] }).notNull(),
  manualPriceMinor: integer('manual_price_minor'),
  sortOrder: integer('sort_order').notNull().default(0),
});

export const assetTrades = sqliteTable('asset_trades', {
  ...common,
  assetId: text('asset_id').notNull(),
  side: text('side', { enum: ['buy', 'sell'] }).notNull(),
  qty: integer('qty').notNull(),
  unitPriceMinor: integer('unit_price_minor').notNull(),
  feeMinor: integer('fee_minor').notNull().default(0),
  walletId: text('wallet_id'),
  localDate: text('local_date').notNull(),
});

export const prices = sqliteTable(
  'prices',
  {
    code: text('code').notNull(),
    priceMinor: integer('price_minor').notNull(),
    asOf: text('as_of').notNull(),
    source: text('source').notNull(),
  },
  (t) => [primaryKey({ columns: [t.code, t.asOf] })],
);

export const fxRates = sqliteTable(
  'fx_rates',
  { currency: text('currency').notNull(), date: text('date').notNull(), rate: integer('rate').notNull() },
  (t) => [primaryKey({ columns: [t.currency, t.date] })],
);

export const debts = sqliteTable('debts', {
  ...common,
  counterpartyName: text('counterparty_name').notNull(),
  direction: text('direction', { enum: ['lent', 'borrowed'] }).notNull(),
  unit: text('unit').notNull().default('TRY'),
  amountQty: integer('amount_qty').notNull(),
  localDate: text('local_date').notNull(),
  dueDate: text('due_date'),
  note: text('note'),
  status: text('status', { enum: ['open', 'settled'] }).notNull().default('open'),
  shareLinkId: text('share_link_id'),
  shareLinkExpiresAt: text('share_link_expires_at'),
});

export const debtPayments = sqliteTable('debt_payments', {
  ...common,
  debtId: text('debt_id').notNull(),
  amountQty: integer('amount_qty').notNull(),
  walletId: text('wallet_id'),
  localDate: text('local_date').notNull(),
  note: text('note'),
});

// 2.6 Coach & AI --------------------------------------------------------------
export const insights = sqliteTable('insights', {
  id: text('id').primaryKey(),
  kind: text('kind', {
    enum: ['anomaly', 'pace', 'frequent_small', 'price_increase', 'inflation_lens', 'installment_load', 'goal', 'positive'],
  }).notNull(),
  dedupeKey: text('dedupe_key').notNull().unique(),
  metrics: text('metrics', { mode: 'json' }).notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  action: text('action', { mode: 'json' }),
  textSource: text('text_source', { enum: ['ai', 'template'] }).notNull(),
  status: text('status', { enum: ['new', 'seen', 'acted', 'dismissed'] }).notNull().default('new'),
  feedback: integer('feedback'),
  createdAt: common.createdAt,
  expiresAt: text('expires_at'),
});

export const weeklyDigests = sqliteTable('weekly_digests', {
  weekStart: text('week_start').primaryKey(),
  cards: text('cards', { mode: 'json' }).notNull(),
  plan: text('plan', { enum: ['free', 'premium'] }).notNull(),
  generatedAt: text('generated_at').notNull(),
  completedAt: text('completed_at'),
});

export const buyDecisions = sqliteTable('buy_decisions', {
  ...common,
  itemName: text('item_name').notNull(),
  priceMinor: integer('price_minor').notNull(),
  installments: integer('installments'),
  analysis: text('analysis', { mode: 'json' }),
  decision: text('decision', { enum: ['pending', 'bought', 'skipped', 'later'] }).notNull().default('pending'),
  remindAt: text('remind_at'),
  decidedAt: text('decided_at'),
});

export const savingsEvents = sqliteTable('savings_events', {
  id: text('id').primaryKey(),
  source: text('source', { enum: ['buy_skipped', 'subscription_cancelled'] }).notNull(),
  refId: text('ref_id').notNull(),
  amountMinor: integer('amount_minor').notNull(),
  localDate: text('local_date').notNull(),
});

/** Finage'a Sor conversations. Each has its own memory; removed automatically 3 days after the last message. */
export const conversations = sqliteTable('conversations', {
  id: text('id').primaryKey(),
  title: text('title').notNull(),
  createdAt: common.createdAt,
  updatedAt: common.updatedAt,
});

export const chatMessages = sqliteTable('chat_messages', {
  id: text('id').primaryKey(),
  conversationId: text('conversation_id'),
  role: text('role', { enum: ['user', 'assistant', 'tool'] }).notNull(),
  content: text('content', { mode: 'json' }).notNull(),
  createdAt: common.createdAt,
});

// 2.7 System ------------------------------------------------------------------
export const scheduledNotifications = sqliteTable('scheduled_notifications', {
  id: text('id').primaryKey(),
  kind: text('kind').notNull(),
  refId: text('ref_id'),
  fireAt: text('fire_at').notNull(),
  osId: text('os_id'),
});

export const periodSummaries = sqliteTable(
  'period_summaries',
  {
    periodKey: text('period_key').notNull(),
    categoryId: text('category_id').notNull(),
    walletId: text('wallet_id').notNull(),
    expenseMinor: integer('expense_minor').notNull().default(0),
    incomeMinor: integer('income_minor').notNull().default(0),
    txCount: integer('tx_count').notNull().default(0),
    updatedAt: common.updatedAt,
  },
  (t) => [primaryKey({ columns: [t.periodKey, t.categoryId, t.walletId] })],
);

