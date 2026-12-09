CREATE TABLE `habits` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`why` text,
	`priority` integer NOT NULL,
	`state` text NOT NULL,
	`current_level` integer DEFAULT 0 NOT NULL,
	`schedule_days` text NOT NULL,
	`reminder_time` text,
	`planned_start` text,
	`activated_at` text,
	`level_since` text,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `levels` (
	`id` text PRIMARY KEY NOT NULL,
	`habit_id` text NOT NULL,
	`index` integer NOT NULL,
	`title` text NOT NULL,
	FOREIGN KEY (`habit_id`) REFERENCES `habits`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `levels_habit_index` ON `levels` (`habit_id`,`index`);--> statement-breakpoint
CREATE TABLE `logs` (
	`habit_id` text NOT NULL,
	`date` text NOT NULL,
	`value` text NOT NULL,
	`level` integer NOT NULL,
	FOREIGN KEY (`habit_id`) REFERENCES `habits`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `logs_habit_date` ON `logs` (`habit_id`,`date`);--> statement-breakpoint
CREATE INDEX `logs_date` ON `logs` (`date`);--> statement-breakpoint
CREATE TABLE `settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`max_active` integer DEFAULT 3 NOT NULL,
	`onboarded` integer DEFAULT false NOT NULL
);
