ALTER TABLE `habits` ADD `kind` text DEFAULT 'build' NOT NULL;--> statement-breakpoint
ALTER TABLE `habits` ADD `environment` text DEFAULT '[]' NOT NULL;--> statement-breakpoint
ALTER TABLE `habits` ADD `bundle` text;--> statement-breakpoint
ALTER TABLE `habits` ADD `need` text;--> statement-breakpoint
ALTER TABLE `habits` ADD `cost_amount` real;--> statement-breakpoint
ALTER TABLE `habits` ADD `cost_unit` text;--> statement-breakpoint
ALTER TABLE `logs` ADD `note` text;