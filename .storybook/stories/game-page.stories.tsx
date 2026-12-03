import type { Meta, StoryObj } from '@storybook/react-vite';
import * as React from 'react';
import fish from '../../src/public/avatar/fish.webp?url';

import {
	FoundGame,
	GamePageDisplay,
	GameState,
	NonExistGame,
} from '../../src/client/page/game-page.js';
import { TopBar } from '../../src/client/component/top-bar.js';
import {
	APIGame,
	APIPlayer,
	APIRule,
	AvatarName,
	Submission,
} from '../../src/shared/api.js';
import { newRandomSnowflake } from '../../src/server/snowflake.js';
import hawaii from '../../src/public/rules/hawaii.png?url';
import { useImmer } from 'use-immer';
import { chooseAvatarName } from '../../src/server/game/guest-avatar.js';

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
	'.varas',
	'gnarwhal',
	'sovietscotsman',
	'wappy103',
	'cloud_stratus',
	'ethobot',
	'numan1',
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
	'nakinyko',
	'eze',
	'delayed_control',
	'waddupmatty',
	'daafuck3',
	'heyclassyy',
	'bruhbruh4473',
	'saiph_and_sound',
	'rand0numbanine',
	'jxnmori',
	'happycat188',
	'786gangs',
	'sam_altman',
	'personwma',
	'horror-g7j',
	'mercifulldevil2603',
	'kishoreg3307',
	'acheremisin',
	'hubbyhisar4602',
	'jesalonboard',
	'myplanetview',
	'rohan.5',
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

const createReferencePlayer = (avatarName: AvatarName): APIPlayer => {
	return {
		avatarName,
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

const createInvalidSubmission = (player: APIPlayer): Submission => {
	const password = genPassword();
	return {
		fail: { message: 'This password sucks', reason: 'rule', value: 1 },
		length: password.length,
		maxRound: 0,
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

const prepareGame = (
	players: { state: 'valid' | 'invalid' | 'pending'; kills?: number }[],
): APIGame => {
	const game = createReferenceGame();
	for (const { state, kills } of players) {
		const avatarName = chooseAvatarName(game.players);
		const player = createReferencePlayer(avatarName);
		if (kills != null) {
			player.kills = kills;
		}
		game.players.push(player);
		game.submissions.push(
			(state === 'pending'
				? createPendingSubmission
				: state === 'valid'
					? createValidSubmission
					: createInvalidSubmission)(player),
		);
	}
	return game;
};

const game0 = prepareGame([
	{ state: 'pending' },
	{ state: 'pending' },
	{ state: 'pending' },
]);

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

const game0_k = prepareGame([
	{ state: 'pending' },
	{ state: 'pending' },
	{ state: 'pending', kills: 1 },
]);
game0_k.hostSnowflake = game0_k.players[0].snowflake;

export const Kicking: Story = {
	args: {
		children: (
			<FoundGame
				game={game0_k}
				password=""
				setState={() => {}}
				user={game0_k.players[0]}
			>
				<TopBar avatarPath={fish} gameCode="6HN2" />
			</FoundGame>
		),
	},
};

const game1 = prepareGame([
	{ state: 'valid' },
	{ state: 'pending' },
	{ state: 'pending' },
]);
game1.phase = 'submitting';
game1.rules = [createRule({ imageUrl: hawaii }), createRule()];
game1.roundEndTime = Date.now() + 60000;

export const Submitting: Story = {
	args: {},
	render: () => {
		const [gameState, setGameState] = useImmer<GameState>({
			game: game1,
			password:
				'dddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddd',
		});

		return (
			<GamePageDisplay>
				<FoundGame
					game={game1}
					password={gameState.password}
					setState={setGameState}
					user={game1.players[1]}
				>
					<TopBar avatarPath={fish} gameCode="6HN2" />
				</FoundGame>
			</GamePageDisplay>
		);
	},
};

const game2 = prepareGame([
	{ state: 'valid' },
	{ state: 'valid' },
	{ state: 'valid' },
	{ state: 'invalid' },
	{ state: 'invalid' },
	{ state: 'invalid' },
	{ state: 'invalid' },
]);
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

const game3 = prepareGame([
	{ state: 'valid' },
	{ state: 'invalid' },
	{ state: 'invalid', kills: 1 },
	{ state: 'invalid' },
	{ state: 'invalid' },
	{ state: 'invalid', kills: 4 },
	{ state: 'invalid' },
]);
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
game3.winnerSnowflake = game3.players[0].snowflake;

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

const game4 = prepareGame([
	{ state: 'valid' },
	{ state: 'valid', kills: 1 },
	{ state: 'invalid', kills: 2 },
	{ state: 'invalid' },
	{ state: 'pending' },
	{ state: 'pending' },
	{ state: 'pending' },
]);
game4.phase = 'submitting';
game4.rules = [createRule({ imageUrl: hawaii }), createRule()];
game4.roundEndTime = Date.now() + 60000;

export const Spectating: Story = {
	args: {
		children: (
			<FoundGame
				game={game4}
				password=""
				setState={() => {}}
				user={{
					isAdmin: false,
					isGuest: false,
					snowflake: newRandomSnowflake(),
					username: 'spectator_1234',
				}}
			>
				<TopBar avatarPath={fish} gameCode="6HN2" />
			</FoundGame>
		),
	},
};
