import { expect, test, describe } from 'vitest';
import {
	createAllSideCasedRule,
	createRepeatLettersCaseRule,
	createUniqueLettersCaseRule,
} from '../src/server/rule/rules/case-rules.js';
import {
	InternalGame,
	InternalPlayer,
} from '../src/server/game/game-registry.js';
import { newRandomSnowflake } from '../src/server/snowflake.js';
import { ValidatorParams } from '../src/server/rule/rule-registry.js';
import { createDupeNumberRule } from '../src/server/rule/rules/number-rules.js';

const testPlayer: InternalPlayer = {
	game: undefined as any,
	isAlive: true,
	joinTimestamp: 0,
	kills: 0,
	user: {
		avatarPath: null,
		connections: [],
		isAdmin: false,
		isGuest: false,
		snowflake: newRandomSnowflake(),
		username: 'balduvian',
	},
	avatarName: undefined,
};

const testGame: InternalGame = {
	bannedUserSnowflakes: new Set(),
	code: 'ABCD',
	host: testPlayer,
	numRounds: 8,
	phase: 'submitting',
	players: [testPlayer],
	roundEndTime: null,
	roundNumber: 0,
	roundSubmissions: [],
	rules: [],
	ruleScheme: [],
	timestamp: 0,
	winnerSnowflake: null,
	connections: new Set(),
	roundTimeout: undefined,
};
testPlayer.game = testGame;

const vp = (password: string): ValidatorParams => {
	return {
		password,
		player: testPlayer,
	};
};

describe('first letter uppercase rule', () => {
	const rule = createAllSideCasedRule.create('first', 'uppercase');

	test('first letter all words uppercase', () =>
		expect(rule.validator(vp('Fh  89892 8 J Jdjfew'))).toBe(undefined));
	test('contains single letter lowercase word', () =>
		expect(rule.validator(vp('Fh  89892 8 f Jdjfew'))).toBeTypeOf(
			'string',
		));
	test('conatins lowercase word', () =>
		expect(rule.validator(vp('Fh  89892 8 J ldjfew'))).toBeTypeOf(
			'string',
		));
});

describe('last letter lowercase rule', () => {
	const rule = createAllSideCasedRule.create('last', 'lowercase');

	test('last letter all words lowercase', () =>
		expect(rule.validator(vp('Saaaaa f EFWSi fiuhDuiw few'))).toBe(
			undefined,
		));
	test('contains single letter uppercase word', () =>
		expect(rule.validator(vp('Saaaaa F EFWSi fiuhDuiw few'))).toBeTypeOf(
			'string',
		));
	test('contains uppercase last letter word', () =>
		expect(rule.validator(vp('Saaaaa f EFWSi fiuhDuiw feD'))).toBeTypeOf(
			'string',
		));
});

describe('at least n of the same number rule', () => {
	const rule = createDupeNumberRule.create(3);

	test('34 3 times', () =>
		expect(rule.validator(vp('34 kjiosad 34iojioa oo34_@'))).toBe(
			undefined,
		));
	test('32 3 times with .0', () =>
		expect(rule.validator(vp('34 kjiosad 34iojioa oo34.0_@'))).toBe(
			undefined,
		));
	test('34 34 35', () =>
		expect(rule.validator(vp('34 kjiosad 34iojioa oo35_@'))).toBeTypeOf(
			'string',
		));
	test('34 2 times', () =>
		expect(rule.validator(vp('34 kjiosad iojioa oo34_@'))).toBeTypeOf(
			'string',
		));
	test('34 34 345', () =>
		expect(rule.validator(vp('34 kjiosad 34iojioa oo345_@'))).toBeTypeOf(
			'string',
		));
	test('34 -34 34', () =>
		expect(rule.validator(vp('34 kjiosad -34iojioa oo34_@'))).toBeTypeOf(
			'string',
		));
});

describe('all unique letters in a word must be case', () => {
	const rule = createUniqueLettersCaseRule.create('uppercase');

	test('Ff_LO | true', () => {
		expect(rule.validator(vp('Ff_LO'))).toBe(undefined);
	});
	test('FF999LOi | false', () => {
		expect(rule.validator(vp('FF999LOi'))).toBeTypeOf('string');
	});
});

describe('all repeat letters in a word must be case', () => {
	const rule = createRepeatLettersCaseRule.create('uppercase');

	test('Ff_LO | false', () => {
		expect(rule.validator(vp('Ff_LO'))).toBeTypeOf('string');
	});
	test('FF999LOi | true', () => {
		expect(rule.validator(vp('FF999LOi'))).toBe(undefined);
	});
});
