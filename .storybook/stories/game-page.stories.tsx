import type { Meta, StoryObj } from '@storybook/react-vite';
import * as React from 'react';
import fish from '../../src/public/avatar/fish.webp?url';

import {
	FoundGame,
	GamePageDisplay,
	NonExistGame,
} from '../../src/client/page/game-page.js';
import { TopBar } from '../../src/client/component/top-bar.js';
import {
	APIGame,
	APIPlayer,
	APIRule,
	AVATAR_NAMES,
	Submission,
} from '../../src/shared/api.js';
import { newRandomSnowflake } from '../../src/client/client-snowflake.js';
import hawaii from '../../src/public/rules/hawaii.png?url';

const meta: Meta<typeof GamePageDisplay> = {
	component: GamePageDisplay,
};

export default meta;

type Story = StoryObj<typeof meta>;

export const NonExistingGame: Story = {
	args: {
		children: (
			<NonExistGame>
				<TopBar avatarPath={fish} gameCode="6HN2" />
			</NonExistGame>
		),
	},
};

const USERNAMES = [
	'balduvian',
	'ty.dolla_sign',
	'simon',
	'nebula_',
	'ashman767',
	'anthropeum',
	'bestday238',
	'outcast3902',
	'purple_butterfly',
	'emiva',
	'cargo_shipment',
	'momo',
	'enure',
	'imtimmy',
];

const randomElement = <T,>(array: Record<number, T> & { length: number }): T =>
	array[Math.floor(Math.random() * array.length)];
const randomRange = (low: number, high: number): number =>
	Math.floor(Math.random() * (high - low + 1)) + low;

const LOREM =
	'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt in culpa qui officia deserunt mollit anim id est laborum';
const WORDS = LOREM.split(' ');
const SYMBOLS = '~!@#$%^&*()_+{}|:"<>?`-=[]\\;\',./';
const RULE_WORDS = [
	'must',
	'contain',
	'at',
	'least',
	'most',
	'2',
	'3',
	'4',
	'5',
	'or',
	'fewer',
	'uppercase',
	'lowercase',
	'cannot',
	'letters',
	'numbers',
	'special',
	'characters',
];

const genPassword = (): string => {
	let password = '';
	const numWords = randomRange(2, 5);
	for (let i = 0; i < numWords; ++i) {
		password += randomElement(WORDS);
		if (randomRange(0, 2) === 0) {
			password += randomElement(SYMBOLS);
		}
		if (randomRange(0, 2) === 0) {
			password += ' ';
		}
		if (randomRange(0, 2)) {
			password += randomRange(0, 999).toString();
		}
	}
	return password;
};

const createReferenceGame = (): APIGame => {
	return {
		code: 'NB39',
		hostSnowflake: newRandomSnowflake(),
		numRounds: 8,
		phase: 'pregame',
		players: [],
		roundEndTime: null,
		roundNumber: 0,
		rules: [],
		submissions: [],
		timestamp: Date.now(),
		winnerSnowflake: null,
		isReset: undefined,
	};
};

const createReferencePlayer = (): APIPlayer => {
	return {
		avatarName: randomElement(AVATAR_NAMES),
		isAdmin: false,
		isAlive: true,
		isGuest: false,
		kills: 0,
		snowflake: newRandomSnowflake(),
		username: randomElement(USERNAMES),
	};
};

const createPendingSubmission = (player: APIPlayer): Submission => {
	return {
		fail: null,
		length: 0,
		maxRound: 0,
		password: '',
		rank: 0,
		status: 'pending',
		timestamp: Date.now(),
		userSnowflake: player.snowflake,
	};
};

const createValidSubmission = (player: APIPlayer): Submission => {
	const password = genPassword();
	return {
		fail: null,
		length: password.length,
		maxRound: 0,
		password: password,
		rank: 0,
		status: 'valid',
		timestamp: Date.now(),
		userSnowflake: player.snowflake,
	};
};

const createInvalidSubmission = (
	player: APIPlayer,
	maxRound: number,
): Submission => {
	const password = genPassword();
	return {
		fail: { message: 'This password sucks', reason: 'rule', value: 1 },
		length: password.length,
		maxRound,
		password,
		rank: 0,
		status: 'invalid',
		timestamp: Date.now(),
		userSnowflake: player.snowflake,
	};
};

const createRule = ({
	imageUrl,
	kills,
}: { imageUrl?: string; kills?: number } = {}): APIRule => {
	let title = '';
	const numWords = randomRange(5, 9);
	for (let i = 0; i < numWords; ++i) {
		const word = randomElement(RULE_WORDS);
		title += randomRange(0, 8) === 0 ? `**${word}**` : word;
		if (i != numWords - 1) title += ' ';
	}
	title = title[0].toUpperCase() + title.slice(1);

	return {
		description: '',
		imageUrl: imageUrl ?? null,
		kills: kills ?? 0,
		roundNumber: 1,
		title,
		uuid: crypto.randomUUID(),
	};
};

const game0 = createReferenceGame();
const player0 = createReferencePlayer();
game0.players.push(player0);
game0.submissions.push(createPendingSubmission(player0));
const player1 = createReferencePlayer();
game0.players.push(player1);
game0.submissions.push(createPendingSubmission(player1));
const player2 = createReferencePlayer();
game0.players.push(player2);
game0.submissions.push(createPendingSubmission(player2));

export const Pregame: Story = {
	args: {
		children: (
			<FoundGame
				game={game0}
				password=""
				setState={() => {}}
				user={game0.players[0]}
			>
				<TopBar avatarPath={fish} gameCode="6HN2" />
			</FoundGame>
		),
	},
};

const game1 = createReferenceGame();
game1.phase = 'submitting';
game1.rules = [createRule({ imageUrl: hawaii }), createRule()];
game1.roundEndTime = Date.now() + 60000;
const player3 = createReferencePlayer();
game1.players.push(player3);
game1.submissions.push(createPendingSubmission(player3));
const player4 = createReferencePlayer();
game1.players.push(player4);
game1.submissions.push(createValidSubmission(player4));
const player5 = createReferencePlayer();
game1.players.push(player5);
game1.submissions.push(createPendingSubmission(player5));

export const Submitting: Story = {
	args: {
		children: (
			<FoundGame
				game={game1}
				password="M0mo564@"
				setState={() => {}}
				user={game1.players[0]}
			>
				<TopBar avatarPath={fish} gameCode="6HN2" />
			</FoundGame>
		),
	},
};

const game2 = createReferenceGame();
game2.phase = 'reveal';
game2.rules = [
	createRule({ imageUrl: hawaii }),
	createRule(),
	createRule({ kills: 2 }),
	createRule(),
	createRule({ kills: 1 }),
	createRule(),
	createRule(),
	createRule(),
];
game2.roundNumber = 3;
game2.roundEndTime = Date.now() + 1200000;
const player6 = createReferencePlayer();
game2.players.push(player6);
game2.submissions.push(createValidSubmission(player6));
const player7 = createReferencePlayer();
game2.players.push(player7);
game2.submissions.push(createValidSubmission(player7));
const player8 = createReferencePlayer();
player8.kills = 1;
game2.players.push(player8);
game2.submissions.push(createValidSubmission(player8));
const player9 = createReferencePlayer();
game2.players.push(player9);
game2.submissions.push(createInvalidSubmission(player9, 2));
const player10 = createReferencePlayer();
game2.players.push(player10);
game2.submissions.push(createInvalidSubmission(player10, 2));
const player11 = createReferencePlayer();
player11.kills = 4;
game2.players.push(player11);
game2.submissions.push(createInvalidSubmission(player11, 1));
const player12 = createReferencePlayer();
game2.players.push(player12);
game2.submissions.push(createInvalidSubmission(player12, 0));

export const Reveal: Story = {
	args: {
		children: (
			<FoundGame
				game={game2}
				password="M0mo564@"
				setState={() => {}}
				user={game2.players[0]}
			>
				<TopBar avatarPath={fish} gameCode="6HN2" />
			</FoundGame>
		),
	},
};

const game3 = createReferenceGame();
game3.phase = 'end';
game3.rules = [
	createRule({ imageUrl: hawaii }),
	createRule(),
	createRule({ kills: 2 }),
	createRule(),
	createRule({ kills: 1 }),
	createRule(),
	createRule(),
	createRule(),
];
game3.roundNumber = 8;
const player13 = createReferencePlayer();
game3.players.push(player13);
game3.submissions.push(createValidSubmission(player13));
const player14 = createReferencePlayer();
game3.players.push(player14);
game3.submissions.push(createInvalidSubmission(player14, 7));
const player15 = createReferencePlayer();
player8.kills = 1;
game3.players.push(player15);
game3.submissions.push(createInvalidSubmission(player15, 7));
const player16 = createReferencePlayer();
game3.players.push(player16);
game3.submissions.push(createInvalidSubmission(player16, 3));
const player17 = createReferencePlayer();
game3.players.push(player17);
game3.submissions.push(createInvalidSubmission(player17, 2));
const player18 = createReferencePlayer();
player11.kills = 4;
game3.players.push(player18);
game3.submissions.push(createInvalidSubmission(player18, 0));
const player19 = createReferencePlayer();
game3.players.push(player19);
game3.submissions.push(createInvalidSubmission(player19, 0));
game3.winnerSnowflake = player13.snowflake;

export const End: Story = {
	args: {
		children: (
			<FoundGame
				game={game3}
				password="M0mo564@"
				setState={() => {}}
				user={game3.players[0]}
			>
				<TopBar avatarPath={fish} gameCode="6HN2" />
			</FoundGame>
		),
	},
};
