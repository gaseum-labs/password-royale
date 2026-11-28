import * as crypto from 'node:crypto';
import { AvatarName } from '../../shared/api.js';

export type Avatarable = { avatarName: AvatarName | undefined };

const collectAvatarNames = (
	players: Avatarable[],
): { [Name in AvatarName]: number } => {
	const map: { [Name in AvatarName]: number } = {
		fish: 0,
		cat: 0,
		bird: 0,
		snake: 0,
		turtle: 0,
		spider: 0,
		starfish: 0,
		crab: 0,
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
