import * as crypto from 'node:crypto';
import { AVATAR_NAMES, AvatarName } from '../../shared/api.js';

export type Avatarable = { avatarName: AvatarName | undefined };

const collectAvatarNames = (
	players: Avatarable[],
): { [Name in AvatarName]: number } => {
	const map = Object.fromEntries(AVATAR_NAMES.map(name => [name, 0])) as {
		[Name in AvatarName]: number;
	};

	for (const player of players) {
		if (player.avatarName != null) {
			++map[player.avatarName];
		}
	}

	return map;
};

export const chooseAvatarName = (players: Avatarable[]): AvatarName => {
	const map = collectAvatarNames(players);

	let leastCount = Infinity;
	for (const count of Object.values(map)) {
		if (count < leastCount) leastCount = count;
	}

	const options = Object.entries(map).filter(
		([, count]) => count === leastCount,
	);

	return options[crypto.randomInt(options.length)][0] as AvatarName;
};
