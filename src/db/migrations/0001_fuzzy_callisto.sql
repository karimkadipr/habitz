CREATE TABLE `dismissals` (
	`key` text NOT NULL,
	`date` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `dismissals_key_date` ON `dismissals` (`key`,`date`);