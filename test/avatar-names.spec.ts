import { test, describe, expect } from 'vitest';
import {
	Avatarable,
	chooseAvatarName,
} from '../src/server/game/guest-avatar.js';
import { AVATAR_NAMES } from '../src/shared/api.js';

describe('avatar names', () => {
	test('1 round gets all avatar names once', () => {
		const players: Avatarable[] = [];

		for (let i = 0; i < AVATAR_NAMES.length; ++i) {
			players.push({ avatarName: chooseAvatarName(players) });
		}

		for (const name of AVATAR_NAMES) {
			expect(
				players.filter(({ avatarName }) => avatarName === name).length,
			).toBe(1);
		}
	});

	test("unnamed players don't interfere", () => {
		const players: Avatarable[] = [];

		players.push(
			{ avatarName: undefined },
			{ avatarName: undefined },
			{ avatarName: undefined },
			{ avatarName: undefined },
		);

		for (let i = 0; i < AVATAR_NAMES.length; ++i) {
			players.push({ avatarName: chooseAvatarName(players) });
		}

		for (const name of AVATAR_NAMES) {
			expect(
				players.filter(({ avatarName }) => avatarName === name).length,
			).toBe(1);
		}
	});

	test('2 rounds gets all avatar names twice', () => {
		const players: Avatarable[] = [];

		for (let i = 0; i < AVATAR_NAMES.length * 2; ++i) {
			players.push({ avatarName: chooseAvatarName(players) });
		}

		for (const name of AVATAR_NAMES) {
			expect(
				players.filter(({ avatarName }) => avatarName === name).length,
			).toBe(2);
		}
	});

	test('avatar names randomly distributed', () => {
		const sequences: string[][] = [];

		for (
			let i = 0;
			i < AVATAR_NAMES.length * AVATAR_NAMES.length * 2;
			++i
		) {
			const players: Avatarable[] = [];

			for (let i = 0; i < AVATAR_NAMES.length; ++i) {
				players.push({ avatarName: chooseAvatarName(players) });
			}

			sequences.push(
				players
					.map(({ avatarName }) => avatarName)
					.filter(name => name != null),
			);
		}

		for (let pos = 0; pos < AVATAR_NAMES.length; ++pos) {
			for (const name of AVATAR_NAMES) {
				expect(sequences.find(seq => seq[pos] === name)).toBeInstanceOf(
					Array,
				);
			}
		}
	});
});
