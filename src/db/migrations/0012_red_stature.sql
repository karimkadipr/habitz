ALTER TABLE `settings` ADD `check_in_time` text DEFAULT '20:00';--> statement-breakpoint
ALTER TABLE `settings` ADD `comeback_nudges` integer DEFAULT true NOT NULL;