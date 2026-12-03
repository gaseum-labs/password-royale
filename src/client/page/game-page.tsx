import * as React from 'react';
import {
	APIGame,
	APIUser,
	kickMessage,
	banMessage,
	submitMessage,
	newGameMessage,
	advanceMessage,
	joinMessage,
	APIPlayer,
	Submission,
	MAX_PASSWORD_LENGTH,
} from '../../shared/api.js';
import { Updater, useImmer } from 'use-immer';
import { TopBar } from '../component/top-bar.js';
import { Icon } from '../component/icon.js';
import * as style from './game-page.css.js';
import { clsx } from 'clsx';
import * as themeStyle from '../theme.css.js';
import * as generalStyle from '../util.css.js';
import { mainActions } from '../store.js';
import {
	registerGameListener,
	removeGameListener,
	sendSocketMessage,
} from '../client-socket.js';
import skull from '../assets/skull.svg?raw';
import boot from '../assets/boot.svg?raw';
import hammer from '../assets/hammer.svg?raw';
import startRoundSrc from '../assets/start-round.wav?url';
import endRoundSrc from '../assets/end-round.wav?url';
import endGameSrc from '../assets/end-game.wav?url';
import validSubmissionSrc from '../assets/valid-submission.wav?url';
import invalidSubmissionSrc from '../assets/invalid-submission.wav?url';
import send from '../assets/send.svg?raw';
import rightArrow from '../assets/right-arrow.svg?raw';
import { createGameSound } from '../audio.js';
import { Link, navigate } from '../nav.js';
import { AvatarDisplay, getAvatarPath } from '../component/avatar.js';
import { useIsMobile } from '../mobile.js';

const audioContext = new AudioContext();

const startRoundSound = createGameSound(audioContext, startRoundSrc);
const endRoundSound = createGameSound(audioContext, endRoundSrc);
const endGameSound = createGameSound(audioContext, endGameSrc);
const validSubmissionSound = createGameSound(audioContext, validSubmissionSrc);
const invalidSubmissionSound = createGameSound(
	audioContext,
	invalidSubmissionSrc,
);

const GAME_NOT_FOUND = Symbol();

export type GameState = {
	game: APIGame | typeof GAME_NOT_FOUND | undefined;
	password: string;
};

export const GamePage = ({ user, code }: { user: APIUser; code: string }) => {
	const [state, setState] = useImmer<GameState>({
		game: undefined,
		password: '',
	});

	React.useEffect(() => {
		sendSocketMessage(joinMessage, { gameCode: code })
			.catch(() => {
				setState(state => {
					state.game = GAME_NOT_FOUND;
				});
			})
			.then(game => {
				if (game == null) {
					return setState(state => {
						state.game = GAME_NOT_FOUND;
					});
				}
				navigate(`/game/${game.code}`);
				setState(state => {
					state.game = game;
				});
			});
	}, []);

	if (state.game === GAME_NOT_FOUND) {
		return (
			<GamePageDisplay>
				<NonExistGame>
					<TopBar
						avatarPath={getAvatarPath(user)}
						gameCode={undefined}
					/>
				</NonExistGame>
			</GamePageDisplay>
		);
	}

	const selfPlayer = getSelfPlayer(state.game, user);

	return (
		<GamePageDisplay>
			<FoundGame
				game={state.game}
				password={state.password}
				setState={setState}
				user={user}
			>
				<TopBar
					avatarPath={getAvatarPath(selfPlayer ?? user)}
					gameCode={state.game?.code}
				/>
			</FoundGame>
		</GamePageDisplay>
	);
};

export type GamePageDisplayProps = { children: React.JSX.Element };

export const GamePageDisplay = ({ children }: GamePageDisplayProps) => {
	return (
		<div className={clsx(style.gamePage, themeStyle.darkTheme)}>
			{children}
		</div>
	);
};

type AdvanceProps = {
	isEnabled: boolean;
	mode: 'new_game' | 'advance';
	onClick: () => void;
};

const useGameActions = ({
	game,
	password,
	user,
	setState,
}: {
	game: APIGame | undefined;
	password: string;
	user: APIUser;
	setState: Updater<GameState>;
}) => {
	React.useEffect(() => {
		const listener = (game: APIGame | null) => {
			if (game == null) {
				navigate('/');
			} else {
				setState(state => {
					if (
						state.game == null ||
						(typeof state.game === 'object' &&
							game.roundNumber < state.game?.roundNumber)
					) {
						state.password = findUserPassword(game, user.snowflake);
					}
					state.game = game;
				});
			}
		};
		registerGameListener(listener);
		return () => removeGameListener(listener);
	}, []);

	const oldGameRef = React.useRef(game);
	React.useEffect(() => {
		const oldGame = oldGameRef.current;
		oldGameRef.current = game;
		if (oldGame == null || game == null) return;

		if (oldGame.phase !== 'submitting' && game.phase === 'submitting') {
			startRoundSound.play();
		} else if (oldGame.phase === 'submitting' && game.phase === 'reveal') {
			endRoundSound.play();
		} else if (oldGame.phase === 'submitting' && game.phase === 'end') {
			endGameSound.play();
		} else {
			let numOldValid = 0;
			let numOldInvalid = 0;
			for (const submission of oldGame.submissions) {
				if (submission.status === 'valid') ++numOldValid;
				else if (submission.status === 'invalid') ++numOldInvalid;
			}
			let numNewValid = 0;
			let numNewInvalid = 0;
			for (const submission of game.submissions) {
				if (submission.status === 'valid') ++numNewValid;
				else if (submission.status === 'invalid') ++numNewInvalid;
			}
			if (numNewValid > numOldValid) {
				validSubmissionSound.play();
			} else if (numNewInvalid > numOldInvalid) {
				invalidSubmissionSound.play();
			}
		}
	}, [game]);

	type TextRange = {
		start: number;
		end: number;
	};
	const onInputPassword = (event: InputEvent) => {
		event.preventDefault();

		const inputSpan = event.currentTarget as HTMLSpanElement;

		const ranges: TextRange[] = [];

		const selection = window.getSelection();
		if (selection != null) {
			const numRanges = selection.rangeCount;
			for (let i = 0; i < numRanges; ++i) {
				const baseRange = selection.getRangeAt(i);
				if (
					baseRange.startContainer === inputSpan &&
					baseRange.endContainer === inputSpan
				) {
					ranges.push({
						start: 0,
						end: inputSpan.textContent.length,
					});
				} else {
					ranges.push({
						start: baseRange.startOffset,
						end: baseRange.endOffset,
					});
				}
			}
		}

		const oldPassword: string = inputSpan.textContent;
		let newPassword: string = inputSpan.textContent;
		let newRangePoints: number[] = [];
		let acceptMove: boolean = false;

		if (event.inputType === 'insertText') {
			const insertData = cleanPassword(event.data ?? '');

			let newStr = '';

			let lastIndex = 0;
			for (const { start, end } of ranges) {
				newStr += oldPassword.slice(lastIndex, start);
				newStr += insertData;

				newRangePoints.push(newStr.length);

				lastIndex = end;
			}
			newStr += oldPassword.slice(lastIndex);

			if (newStr.length > MAX_PASSWORD_LENGTH) {
				acceptMove = false;
			} else {
				newPassword = newStr;
				acceptMove = true;
			}
		} else if (event.inputType === 'deleteContentBackward') {
			let newStr = '';

			let lastIndex = 0;
			for (const { start, end } of ranges) {
				if (start === end) {
					newStr += oldPassword.slice(lastIndex, start - 1);
					lastIndex = end;
				} else {
					newStr += oldPassword.slice(lastIndex, start);
					lastIndex = end;
				}
				newRangePoints.push(newStr.length);
			}
			newStr += oldPassword.slice(lastIndex);

			newPassword = newStr;
			acceptMove = true;
		}

		if (acceptMove) {
			inputSpan.textContent = newPassword;

			if (selection != null) {
				selection.removeAllRanges();

				for (const point of newRangePoints) {
					const normalPoint = Math.min(point, MAX_PASSWORD_LENGTH);
					const range = new Range();
					const textNode = inputSpan.firstChild;
					if (textNode != null) {
						range.setStart(inputSpan.firstChild!, normalPoint);
						range.setEnd(inputSpan.firstChild!, normalPoint);
						selection.addRange(range);
					} else {
						range.setStart(inputSpan, 0);
						range.setEnd(inputSpan, 0);
						selection.addRange(range);
					}
				}
			}

			setState(state => {
				state.password = newPassword;
			});
		}
	};

	const onPressEnter = (event: React.KeyboardEvent<HTMLDivElement>) => {
		if (event.key == 'Enter') {
			event.preventDefault();
		}

		if (event.key == 'Enter' && canSubmit) {
			sendSocketMessage(submitMessage, {
				password: password,
			}).catch(mainActions.receiveError);
		}
	};

	const onClickNext = () => {
		sendSocketMessage(advanceMessage, {}).catch(mainActions.receiveError);
	};

	const onClickNewGame = () => {
		sendSocketMessage(newGameMessage, {}).catch(mainActions.receiveError);
	};

	const onClickSubmit = () => {
		sendSocketMessage(submitMessage, {
			password: getUploadPassword(password),
		}).catch(mainActions.receiveError);
	};

	const userSubmission = game?.submissions.find(
		submission => submission.userSnowflake === user.snowflake,
	);
	const hasSubmitted =
		userSubmission != null && userSubmission.status !== 'pending';

	const isHost = game?.hostSnowflake === user.snowflake;
	const canSubmit =
		game != null &&
		game.phase === 'submitting' &&
		!hasSubmitted &&
		password.length > 0;
	const canKickOrBan = isHost && game.phase === 'pregame';

	const advanceProps: AdvanceProps | undefined = !isHost
		? undefined
		: game.phase === 'end'
			? {
					isEnabled: true,
					mode: 'new_game',
					onClick: onClickNewGame,
				}
			: {
					isEnabled:
						game.phase === 'pregame' || game.phase === 'reveal',
					mode: 'advance',
					onClick: onClickNext,
				};

	const winner = game?.players.find(
		player => player.snowflake === game.winnerSnowflake,
	);

	const onKickPlayer = (userSnowflake: string) => {
		sendSocketMessage(kickMessage, { userSnowflake }).catch(
			mainActions.receiveError,
		);
	};

	const onBanPlayer = (userSnowflake: string) => {
		sendSocketMessage(banMessage, { userSnowflake }).catch(
			mainActions.receiveError,
		);
	};

	const getTimeLeft = (
		roundEndTime: number | null | undefined,
	): number | undefined => {
		if (roundEndTime == null) return undefined;
		const now = Date.now();
		return Math.max(roundEndTime - now, 0);
	};

	const roundEndTime = game?.roundEndTime;
	const [timeLeft, setTimeLeft] = useImmer<number | undefined>(
		getTimeLeft(roundEndTime),
	);

	React.useEffect(() => {
		setTimeLeft(getTimeLeft(roundEndTime));
		if (roundEndTime == null) return;

		const timeTillNextTick = Math.floor((roundEndTime - Date.now()) / 1000);

		let timeoutId: number | undefined = undefined;
		let timerInterval: number | undefined = undefined;

		timeoutId = window.setTimeout(() => {
			timerInterval = window.setInterval(
				() => setTimeLeft(getTimeLeft(roundEndTime)),
				1000,
			);
		}, timeTillNextTick);

		return () => {
			window.clearTimeout(timeoutId);
			window.clearInterval(timerInterval);
		};
	}, [roundEndTime]);

	const timeString = timeLeft == null ? undefined : getTimeString(timeLeft);

	const isPlayer = getSelfPlayer(game, user) != null;

	return {
		hasSubmitted,
		timeString,
		winner,
		canKickOrBan,
		onKickPlayer,
		onBanPlayer,
		isPlayer,
		onInputPassword,
		onPressEnter,
		canSubmit,
		onClickSubmit,
		advanceProps,
	};
};

export const FoundGame = ({
	game,
	user,
	password,
	setState,
	children,
}: {
	user: APIUser;
	game: APIGame | undefined;
	password: string;
	setState: Updater<GameState>;
	children: React.ReactNode;
}) => {
	const isMobile = useIsMobile();

	return isMobile ? (
		<FoundGameMobile
			game={game}
			password={password}
			setState={setState}
			user={user}
		>
			{children}
		</FoundGameMobile>
	) : (
		<FoundGameDesktop
			game={game}
			password={password}
			setState={setState}
			user={user}
		>
			{children}
		</FoundGameDesktop>
	);
};

export const FoundGameDesktop = ({
	children,
	game,
	password,
	user,
	setState,
}: {
	children?: React.ReactNode;
	game: APIGame | undefined;
	password: string;
	user: APIUser;
	setState: Updater<GameState>;
}) => {
	const {
		advanceProps,
		canKickOrBan,
		canSubmit,
		hasSubmitted,
		isPlayer,
		onBanPlayer,
		onInputPassword,
		onKickPlayer,
		onPressEnter,
		onClickSubmit,
		timeString,
		winner,
	} = useGameActions({ game, password, user, setState });

	return (
		<div className={style.layout}>
			{children}
			<div className={style.contentGrid}>
				<GameBar
					game={game}
					hasSubmitted={hasSubmitted}
					timeString={timeString}
					winner={winner}
				/>
				<div className={style.panel}>
					<span className={style.panelHeader}>Rules</span>
					<div className={style.rulesContainer}>
						{game?.rules.map(rule => (
							<div key={rule.uuid} className={style.rule}>
								<RuleTitle title={rule.title} />
								{rule.description != null && (
									<span className={style.ruleDescription}>
										{rule.description}
									</span>
								)}
								{rule.imageUrl != null && (
									<img
										src={rule.imageUrl}
										className={style.ruleImage}
									/>
								)}
								{rule.kills > 0 && (
									<span className={style.kills}>
										<Icon icon={skull} /> {rule.kills}
									</span>
								)}
							</div>
						))}
					</div>
				</div>
				<div className={style.panel}>
					<span className={style.panelHeader}>Passwords</span>
					<div className={style.resultsList}>
						{game?.submissions.map(submission => (
							<SubmissionDisplay
								canKickOrBan={canKickOrBan}
								onBanPlayer={onBanPlayer}
								onKickPlayer={onKickPlayer}
								players={game.players}
								submission={submission}
								user={user}
							/>
						))}
					</div>
				</div>
			</div>
			{isPlayer && (
				<div className={style.bottomBar}>
					<PasswordInput
						onBeforeInput={onInputPassword}
						onKeyDown={onPressEnter}
						password={password}
					/>
					<span className={style.passwordLength}>
						{password.length ?? 0}
					</span>
					<button
						disabled={!canSubmit}
						className={generalStyle.suggestButton}
						onClick={onClickSubmit}
					>
						Submit
					</button>
					{advanceProps != null && (
						<button
							disabled={!advanceProps.isEnabled}
							className={generalStyle.suggestButton}
							onClick={advanceProps.onClick}
						>
							{advanceProps.mode === 'new_game'
								? 'New Game'
								: game?.phase === 'pregame'
									? 'Start'
									: 'Next'}
						</button>
					)}
				</div>
			)}
		</div>
	);
};

const PasswordInput = ({
	password,
	onBeforeInput,
	onKeyDown,
}: {
	password: string;
	onBeforeInput: (event: InputEvent) => void;
	onKeyDown: React.KeyboardEventHandler;
}) => {
	const initialPassword = React.useRef(password).current;
	const spanRef = React.useRef<HTMLSpanElement | null>(null);

	React.useEffect(() => {
		const span = spanRef.current;
		if (span == null) return;
		span.addEventListener('beforeinput', onBeforeInput);
		return () => span.removeEventListener('beforeinput', onBeforeInput);
	}, []);

	return (
		<div className={style.passwordInput}>
			<span
				suppressContentEditableWarning
				className={style.passwordInputTextInvisible}
				contentEditable
				ref={spanRef}
				onKeyDown={onKeyDown}
				spellCheck={false}
			>
				{initialPassword}
			</span>
			<span className={style.passwordInputTextDisplay}>
				<PasswordParts password={password} />
			</span>
		</div>
	);
};

export const FoundGameMobile = ({
	children,
	game,
	password,
	user,
	setState,
}: {
	children?: React.ReactNode;
	game: APIGame | undefined;
	password: string;
	user: APIUser;
	setState: Updater<GameState>;
}) => {
	const {
		advanceProps,
		canKickOrBan,
		canSubmit,
		hasSubmitted,
		isPlayer,
		onBanPlayer,
		onInputPassword,
		onKickPlayer,
		onPressEnter,
		onClickSubmit,
		timeString,
		winner,
	} = useGameActions({ game, password, user, setState });

	return (
		<div className={style.mobileLayout}>
			{children}
			<GameBar
				game={game}
				hasSubmitted={hasSubmitted}
				timeString={timeString}
				winner={winner}
			/>
			<div className={style.mobileSubmissionList}>
				{game?.submissions.map(submission => (
					<SubmissionDisplay
						canKickOrBan={canKickOrBan}
						onBanPlayer={onBanPlayer}
						onKickPlayer={onKickPlayer}
						players={game.players}
						submission={submission}
						user={user}
					/>
				))}
			</div>
			{isPlayer && (
				<div className={style.mobileInputArea}>
					<PasswordInput
						onBeforeInput={onInputPassword}
						onKeyDown={onPressEnter}
						password={password}
					/>
					<div className={style.mobileButtonColumn}>
						{advanceProps != null && advanceProps.isEnabled ? (
							<button
								onClick={advanceProps.onClick}
								className={style.mobileButton}
							>
								<Icon
									icon={
										advanceProps.mode === 'new_game'
											? skull
											: rightArrow
									}
								/>
							</button>
						) : (
							<button
								disabled={!canSubmit}
								onClick={onClickSubmit}
								className={style.mobileButton}
							>
								<Icon icon={send} />
							</button>
						)}
						<span className={style.mobileLength}>
							{password.length}
						</span>
					</div>
				</div>
			)}
		</div>
	);
};

export const GameBar = ({
	game,
	hasSubmitted,
	winner,
	timeString,
}: {
	timeString: string | undefined;
	game: APIGame | undefined;
	hasSubmitted: boolean;
	winner: APIPlayer | undefined;
}) => {
	return (
		<div className={style.gameBar}>
			{game == null ? (
				'Loading...'
			) : game.phase === 'pregame' ? (
				'Waiting for players'
			) : game.phase === 'submitting' ? (
				<span>
					{hasSubmitted ? 'Submitted ' : 'Submit your password now '}
					<span className={style.timer}>{timeString}</span>
					{` Round ${game.roundNumber + 1} of ${game.numRounds}`}
				</span>
			) : game.phase === 'end' ? (
				winner != null ? (
					<span>
						<span className={style.emphasis}>
							{winner.username}
						</span>
						{' wins'}
					</span>
				) : (
					'Everyone loses'
				)
			) : (
				`End of round ${game.roundNumber + 1} of ${game.numRounds}`
			)}
		</div>
	);
};

export const SubmissionDisplay = ({
	user,
	submission,
	players,
	canKickOrBan,
	onKickPlayer,
	onBanPlayer,
}: {
	user: APIUser;
	players: APIPlayer[];
	submission: Submission;
	canKickOrBan: boolean;
	onKickPlayer: (snowflake: string) => void;
	onBanPlayer: (snowflake: string) => void;
}) => {
	const submissionPlayer = players.find(
		player => player.snowflake === submission.userSnowflake,
	);

	const rowKickBan =
		canKickOrBan && submission.userSnowflake !== user.snowflake;

	return (
		<div
			key={submission.userSnowflake}
			className={clsx(
				style.submission,
				submission.status === 'invalid' && style.failedSubmission,
				submission.status === 'valid' && style.goodSubmission,
			)}
		>
			<div className={style.userRow}>
				<div className={style.userRowGroup}>
					<AvatarDisplay path={getAvatarPath(submissionPlayer)} />
					<span className={style.username}>
						{submissionPlayer?.username}
					</span>
					{(submissionPlayer?.kills ?? 0) > 0 && (
						<span className={style.kills}>
							<Icon icon={skull} /> {submissionPlayer?.kills ?? 0}
						</span>
					)}
				</div>
				<div className={style.userRowGroup}>
					{rowKickBan && (
						<span
							className={style.hostIconButton}
							onClick={() =>
								onKickPlayer(submission.userSnowflake)
							}
						>
							<Icon icon={boot} />
						</span>
					)}
					{rowKickBan && (
						<span
							className={style.hostIconButton}
							onClick={() =>
								onBanPlayer(submission.userSnowflake)
							}
						>
							<Icon icon={hammer} />
						</span>
					)}
				</div>
			</div>
			{submission.status !== 'pending' && (
				<span className={style.password}>
					<PasswordParts password={submission.password} />
				</span>
			)}
			{submission.status !== 'pending' && (
				<span className={style.length}>{submission.length}</span>
			)}
			{submission.fail != null && (
				<span className={style.failMessage}>
					{submission.fail.message}
				</span>
			)}
		</div>
	);
};

export const NonExistGame = ({
	children,
}: {
	children: React.ReactElement;
}) => {
	return (
		<div className={style.layout}>
			{children}
			<div className={style.nonExistGrid}>
				<span>The game you are looking for does not exist</span>
				<Link to="/" className={style.linkText}>
					Back to menu
				</Link>
			</div>
		</div>
	);
};

const PasswordParts = ({ password }: { password: string }) => {
	const spaceExpr = /[ ˍ]+/g;

	const array: React.ReactNode[] = [];

	let match: RegExpMatchArray | null;
	let lastIndex: number = 0;
	while ((match = spaceExpr.exec(password)) != null) {
		let spaces = match[0];
		let index = match.index!;

		array.push(
			<span key={array.length}>{password.slice(lastIndex, index)}</span>,
		);
		array.push(
			<span key={array.length} className={style.passwordSpace}>
				{spaces}
			</span>,
		);
		lastIndex = spaceExpr.lastIndex;
	}
	if (lastIndex < password.length) {
		array.push(<span key={array.length}>{password.slice(lastIndex)}</span>);
	}

	return array;
};

const formatNumber = (value: number): string => {
	const clampedValue = value > 99 ? 99 : value < 0 ? 0 : value;
	if (clampedValue < 10) return `0${clampedValue}`;
	return `${clampedValue}`;
};

export const getTimeString = (timeLeft: number): string => {
	const totalSeconds = Math.ceil(timeLeft / 1000);

	const numSeconds = totalSeconds % 60;
	const numMinutes = Math.floor(totalSeconds / 60);

	return `${formatNumber(numMinutes)}:${formatNumber(numSeconds)}`;
};

const RuleTitle = ({ title }: { title: string }) => {
	const parts: React.ReactNode[] = [];

	const emphasisExpr = /\*\*((?:[^*]|\*[^*])+)\*\*/g;

	let lastIndex: number = 0;
	let match: RegExpExecArray | null;
	while ((match = emphasisExpr.exec(title)) != null) {
		const beforePart = title.slice(lastIndex, match.index);
		if (beforePart.length > 0) parts.push(beforePart);
		const emphasisPart = match[1];
		parts.push(
			<span className={style.ruleEmphasis} key={parts.length}>
				{emphasisPart}
			</span>,
		);
		lastIndex = emphasisExpr.lastIndex;
	}
	const trailing = title.slice(lastIndex);
	if (trailing.length > 0) parts.push(trailing);

	return <span className={style.ruleTitle}>{parts}</span>;
};

const findUserPassword = (game: APIGame, userSnowflake: string): string => {
	for (const submission of game.submissions) {
		if (submission.userSnowflake === userSnowflake) {
			return submission.password;
		}
	}
	return '';
};

const getSelfPlayer = (
	game: APIGame | undefined,
	user: APIUser,
): APIPlayer | undefined => {
	return game?.players.find(player => player.snowflake === user.snowflake);
};

const cleanPassword = (input: string): string => {
	return input.replace(/[^ -~ˍ]/g, '').replace(' ', 'ˍ');
};

const getUploadPassword = (input: string): string => {
	return input.replaceAll('ˍ', ' ');
};
