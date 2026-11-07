CREATE TABLE `app_settings` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `asset_trades` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`deleted_at` text,
	`asset_id` text NOT NULL,
	`side` text NOT NULL,
	`qty` integer NOT NULL,
	`unit_price_minor` integer NOT NULL,
	`fee_minor` integer DEFAULT 0 NOT NULL,
	`wallet_id` text,
	`local_date` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `assets` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`deleted_at` text,
	`type` text NOT NULL,
	`code` text NOT NULL,
	`name` text NOT NULL,
	`unit` text NOT NULL,
	`manual_price_minor` integer,
	`sort_order` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE `buy_decisions` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`deleted_at` text,
	`item_name` text NOT NULL,
	`price_minor` integer NOT NULL,
	`installments` integer,
	`analysis` text,
	`decision` text DEFAULT 'pending' NOT NULL,
	`remind_at` text,
	`decided_at` text
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`deleted_at` text,
	`parent_id` text,
	`kind` text NOT NULL,
	`system_key` text,
	`name` text NOT NULL,
	`icon` text,
	`color` text,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`is_hidden` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `categories_system_key_unique` ON `categories` (`system_key`);--> statement-breakpoint
CREATE TABLE `chat_messages` (
	`id` text PRIMARY KEY NOT NULL,
	`role` text NOT NULL,
	`content` text NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `debt_payments` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`deleted_at` text,
	`debt_id` text NOT NULL,
	`amount_qty` integer NOT NULL,
	`wallet_id` text,
	`local_date` text NOT NULL,
	`note` text
);
--> statement-breakpoint
CREATE TABLE `debts` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`deleted_at` text,
	`counterparty_name` text NOT NULL,
	`direction` text NOT NULL,
	`unit` text DEFAULT 'TRY' NOT NULL,
	`amount_qty` integer NOT NULL,
	`local_date` text NOT NULL,
	`due_date` text,
	`note` text,
	`status` text DEFAULT 'open' NOT NULL,
	`share_link_id` text,
	`share_link_expires_at` text
);
--> statement-breakpoint
CREATE TABLE `fx_rates` (
	`currency` text NOT NULL,
	`date` text NOT NULL,
	`rate` integer NOT NULL,
	PRIMARY KEY(`currency`, `date`)
);
--> statement-breakpoint
CREATE TABLE `goal_contributions` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`deleted_at` text,
	`goal_id` text NOT NULL,
	`amount_minor` integer NOT NULL,
	`wallet_id` text,
	`local_date` text NOT NULL,
	`note` text
);
--> statement-breakpoint
CREATE TABLE `goals` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`deleted_at` text,
	`name` text NOT NULL,
	`emoji` text,
	`image_uri` text,
	`target_minor` integer NOT NULL,
	`currency` text DEFAULT 'TRY' NOT NULL,
	`target_date` text,
	`linked_wallet_id` text,
	`linked_asset_id` text,
	`status` text DEFAULT 'active' NOT NULL,
	`completed_at` text
);
--> statement-breakpoint
CREATE TABLE `insights` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`dedupe_key` text NOT NULL,
	`metrics` text NOT NULL,
	`title` text NOT NULL,
	`body` text NOT NULL,
	`action` text,
	`text_source` text NOT NULL,
	`status` text DEFAULT 'new' NOT NULL,
	`feedback` integer,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`expires_at` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `insights_dedupe_key_unique` ON `insights` (`dedupe_key`);--> statement-breakpoint
CREATE TABLE `installment_plans` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`deleted_at` text,
	`wallet_id` text NOT NULL,
	`total_minor` integer NOT NULL,
	`currency` text DEFAULT 'TRY' NOT NULL,
	`count` integer NOT NULL,
	`first_period_key` text NOT NULL,
	`merchant_normalized` text,
	`category_id` text
);
--> statement-breakpoint
CREATE TABLE `limits` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`deleted_at` text,
	`scope` text NOT NULL,
	`category_id` text,
	`tag_id` text,
	`amount_minor` integer NOT NULL,
	`rollover` integer DEFAULT false NOT NULL,
	`source` text DEFAULT 'manual' NOT NULL,
	`starts_period_key` text NOT NULL,
	`ends_period_key` text
);
--> statement-breakpoint
CREATE TABLE `merchant_rules` (
	`id` text PRIMARY KEY NOT NULL,
	`pattern` text NOT NULL,
	`merchant_normalized` text NOT NULL,
	`category_id` text NOT NULL,
	`hits` integer DEFAULT 1 NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `merchant_rules_pattern_unique` ON `merchant_rules` (`pattern`);--> statement-breakpoint
CREATE TABLE `period_summaries` (
	`period_key` text NOT NULL,
	`category_id` text NOT NULL,
	`wallet_id` text NOT NULL,
	`expense_minor` integer DEFAULT 0 NOT NULL,
	`income_minor` integer DEFAULT 0 NOT NULL,
	`tx_count` integer DEFAULT 0 NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	PRIMARY KEY(`period_key`, `category_id`, `wallet_id`)
);
--> statement-breakpoint
CREATE TABLE `prices` (
	`code` text NOT NULL,
	`price_minor` integer NOT NULL,
	`as_of` text NOT NULL,
	`source` text NOT NULL,
	PRIMARY KEY(`code`, `as_of`)
);
--> statement-breakpoint
CREATE TABLE `profile` (
	`id` text PRIMARY KEY DEFAULT 'me' NOT NULL,
	`display_name` text,
	`base_currency` text DEFAULT 'TRY' NOT NULL,
	`income_range` text,
	`payday` integer,
	`month_start_day` integer DEFAULT 1 NOT NULL,
	`timezone` text DEFAULT 'Europe/Istanbul' NOT NULL,
	`locale` text DEFAULT 'tr-TR' NOT NULL,
	`ai_consent` integer DEFAULT false NOT NULL,
	`ai_consent_at` text,
	`onboarding_completed_at` text,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `receipts` (
	`id` text PRIMARY KEY NOT NULL,
	`merchant` text,
	`total_minor` integer,
	`vat_minor` integer,
	`local_date` text,
	`items` text,
	`ocr_source` text NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `recurring_rules` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`deleted_at` text,
	`template` text NOT NULL,
	`frequency` text NOT NULL,
	`interval` integer DEFAULT 1 NOT NULL,
	`anchor_date` text NOT NULL,
	`next_run_date` text NOT NULL,
	`end_date` text,
	`mode` text DEFAULT 'confirm' NOT NULL,
	`remind_days_before` integer DEFAULT 1 NOT NULL,
	`paused_at` text
);
--> statement-breakpoint
CREATE TABLE `savings_events` (
	`id` text PRIMARY KEY NOT NULL,
	`source` text NOT NULL,
	`ref_id` text NOT NULL,
	`amount_minor` integer NOT NULL,
	`local_date` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `scheduled_notifications` (
	`id` text PRIMARY KEY NOT NULL,
	`kind` text NOT NULL,
	`ref_id` text,
	`fire_at` text NOT NULL,
	`os_id` text
);
--> statement-breakpoint
CREATE TABLE `subscription_prices` (
	`id` text PRIMARY KEY NOT NULL,
	`subscription_id` text NOT NULL,
	`amount_minor` integer NOT NULL,
	`effective_date` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `subscriptions` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`deleted_at` text,
	`name` text NOT NULL,
	`service_key` text,
	`merchant_normalized` text NOT NULL,
	`amount_minor` integer NOT NULL,
	`currency` text DEFAULT 'TRY' NOT NULL,
	`cycle` text NOT NULL,
	`next_renewal_date` text NOT NULL,
	`trial_ends_date` text,
	`status` text NOT NULL,
	`cancelled_at` text,
	`remind_days_before` integer DEFAULT 2 NOT NULL,
	`wallet_id` text,
	`category_id` text
);
--> statement-breakpoint
CREATE TABLE `tags` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tags_name_unique` ON `tags` (`name`);--> statement-breakpoint
CREATE TABLE `transaction_tags` (
	`transaction_id` text NOT NULL,
	`tag_id` text NOT NULL,
	PRIMARY KEY(`transaction_id`, `tag_id`)
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`deleted_at` text,
	`type` text NOT NULL,
	`amount_minor` integer NOT NULL,
	`currency` text DEFAULT 'TRY' NOT NULL,
	`fx_rate` integer,
	`amount_base_minor` integer NOT NULL,
	`wallet_id` text NOT NULL,
	`to_wallet_id` text,
	`to_amount_minor` integer,
	`category_id` text,
	`merchant_raw` text,
	`merchant_normalized` text,
	`note` text,
	`occurred_at` text NOT NULL,
	`local_date` text NOT NULL,
	`period_key` text NOT NULL,
	`source` text NOT NULL,
	`ai_confidence` real,
	`installment_plan_id` text,
	`installment_no` integer,
	`recurring_rule_id` text,
	`subscription_id` text,
	`receipt_id` text
);
--> statement-breakpoint
CREATE INDEX `tx_local_date` ON `transactions` (`local_date`);--> statement-breakpoint
CREATE INDEX `tx_period_type_cat` ON `transactions` (`period_key`,`type`,`category_id`);--> statement-breakpoint
CREATE INDEX `tx_wallet_date` ON `transactions` (`wallet_id`,`local_date`);--> statement-breakpoint
CREATE INDEX `tx_merchant_date` ON `transactions` (`merchant_normalized`,`local_date`);--> statement-breakpoint
CREATE INDEX `tx_deleted` ON `transactions` (`deleted_at`);--> statement-breakpoint
CREATE TABLE `wallets` (
	`id` text PRIMARY KEY NOT NULL,
	`created_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`updated_at` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')) NOT NULL,
	`deleted_at` text,
	`name` text NOT NULL,
	`type` text NOT NULL,
	`currency` text DEFAULT 'TRY' NOT NULL,
	`initial_balance_minor` integer DEFAULT 0 NOT NULL,
	`credit_limit_minor` integer,
	`statement_day` integer,
	`due_day` integer,
	`color` text,
	`icon` text,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`archived_at` text
);
--> statement-breakpoint
CREATE TABLE `weekly_digests` (
	`week_start` text PRIMARY KEY NOT NULL,
	`cards` text NOT NULL,
	`plan` text NOT NULL,
	`generated_at` text NOT NULL,
	`completed_at` text
);
