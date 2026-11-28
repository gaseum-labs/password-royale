import { DatabaseSync, SQLOutputValue } from 'node:sqlite';

export const upgradeDatabase = (database: DatabaseSync) => {
	database.exec(/*sql*/ `
	CREATE TABLE IF NOT EXISTS version (
		id			INTEGER PRIMARY KEY,
		version		TEXT UNIQUE,
		upgradedAt	TEXT DEFAULT (unixepoch('now'))
	);
	`);

	const appliedVersions = (
		database
			.prepare(/*sql*/ `SELECT v.version version FROM version v;`)
			.all() as {
			version: string;
		}[]
	).map(({ version }) => version);

	const needsUpgrade = (version: string) =>
		!appliedVersions.includes(version);

	const insertValueStatement = (version: string) =>
		/*sql */ `INSERT INTO version (version) VALUES ('${version}')`;

	if (needsUpgrade('v1.0.0')) {
		database.exec(
			/*sql*/ `
CREATE TABLE user (
	id			INTEGER PRIMARY KEY,
	snowflake	TEXT UNIQUE,
	username	TEXT,
	avatarPath	TEXT,
	isAdmin		BOOL,
	isGuest		BOOL
);

CREATE TABLE custom_includes_rule (
	id				INTEGER PRIMARY KEY,
	userId			INT,
	snowflake		TEXT UNIQUE,
	categoryName	TEXT,
	picture0Path	TEXT,
	picture1Path	TEXT,
	description		TEXT,
	optionsCode		TEXT,
	isEnabled		BOOL,
	isApproved		BOOL,
	FOREIGN KEY (userId) REFERENCES user(id)
);
		` + insertValueStatement('v1.0.0'),
		);
	}
};
