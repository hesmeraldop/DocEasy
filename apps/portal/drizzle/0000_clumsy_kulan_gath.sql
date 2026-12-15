CREATE TABLE `accounts` (
	`uid` text PRIMARY KEY NOT NULL,
	`email` text NOT NULL,
	`reviewer` integer DEFAULT 0 NOT NULL,
	`state` text DEFAULT 'pending' NOT NULL,
	`revision` integer DEFAULT 0 NOT NULL,
	`profile` text,
	`license` text,
	`approvedUntil` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `one_license` ON `accounts` (`license`);--> statement-breakpoint
CREATE TABLE `audit` (
	`seq` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`actor` text NOT NULL,
	`subject` text NOT NULL,
	`item` text NOT NULL,
	`event` text NOT NULL,
	`at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `records` (
	`uid` text NOT NULL,
	`id` text NOT NULL,
	`revision` integer NOT NULL,
	`state` text NOT NULL,
	`created` text NOT NULL,
	`payload` text NOT NULL,
	`pdf` text,
	PRIMARY KEY(`uid`, `id`, `revision`)
);
