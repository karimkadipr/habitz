ALTER TABLE `settings` ADD `default_reminder_time` text;--> statement-breakpoint
ALTER TABLE `settings` ADD `appearance` text DEFAULT 'system' NOT NULL;