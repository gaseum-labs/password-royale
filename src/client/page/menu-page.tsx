import * as React from 'react';
import { useImmer } from 'use-immer';
import {
	APIUser,
	establishMessage,
	fetchGamesMessage,
	GameHeader,
	joinMessage,
} from '../../shared/api.js';
import { sendSocketMessage } from '../client-socket.js';
import { TopBar } from '../component/top-bar.js';
import * as style from './menu-page.css.js';
import * as themeStyle from '../theme.css.js';
import { clsx } from 'clsx';
import { mainActions } from '../store.js';
import { navigate } from '../nav.js';
import { getAvatarPath } from '../component/avatar.js';
import loader from '../assets/loader.svg?raw';
import { Icon } from '../component/icon.js';

export type OngoingAction = 'joining' | 'creating';

type State = { gameCode: string; ongoingAction: OngoingAction | undefined };

export const MenuPage = ({ user }: { user: APIUser }) => {
	const [gameHeaders, setGameHeaders] = useImmer<GameHeader[] | undefined>(
		undefined,
	);

	const [{ gameCode, ongoingAction }, setState] = useImmer<State>({
		gameCode: '',
		ongoingAction: undefined,
	});

	React.useEffect(() => {
		sendSocketMessage(fetchGamesMessage)
			.then(games => setGameHeaders(games))
			.catch(mainActions.receiveError);
	}, []);

	const onChangeGameCode = (event: React.ChangeEvent<HTMLInputElement>) => {
		let { value } = event.currentTarget;
		setState(state => {
			state.gameCode = normalizeGameCode(value);
		});
	};

	const onCreateGame = () => {
		setState(state => {
			state.ongoingAction = 'creating';
		});
		sendSocketMessage(establishMessage)
			.then(game => {
				if (game == null) return;
				navigate(`/game/${game.code}`);
			})
			.catch(mainActions.receiveError)
			.finally(() =>
				setState(state => {
					state.ongoingAction = undefined;
				}),
			);
	};

	const onJoinGame = (gameCode: string) => {
		setState(state => {
			state.ongoingAction = 'joining';
		});
		sendSocketMessage(joinMessage, { gameCode })
			.then(game => {
				if (game == null) return;
				navigate(`/game/${game.code}`);
			})
			.catch(mainActions.receiveError)
			.finally(() =>
				setState(state => {
					state.ongoingAction = undefined;
				}),
			);
	};

	const onResumeGame = (code: string) => {
		navigate(`/game/${code}`);
	};

	return (
		<MenuPageDisplay
			topBar={<TopBar avatarPath={getAvatarPath(user)} />}
			gameCode={gameCode}
			gameHeaders={gameHeaders}
			ongoingAction={ongoingAction}
			canCreateGame={!user.isGuest}
			onChangeGameCode={onChangeGameCode}
			onClickCreate={onCreateGame}
			onClickJoin={() => onJoinGame(gameCode)}
			onResumeGame={onResumeGame}
		/>
	);
};

export type MenuPageDisplayProps = {
	topBar: React.ReactElement<typeof TopBar>;
	ongoingAction: OngoingAction | undefined;
	gameCode: string;
	gameHeaders: GameHeader[] | undefined;
	canCreateGame: boolean;
	onResumeGame: (code: string) => void;
	onChangeGameCode: React.ChangeEventHandler<HTMLInputElement>;
	onClickJoin: React.MouseEventHandler<HTMLButtonElement>;
	onClickCreate: React.MouseEventHandler<HTMLButtonElement>;
};

export const MenuPageDisplay = ({
	topBar,
	ongoingAction,
	gameCode,
	gameHeaders,
	canCreateGame,
	onResumeGame,
	onChangeGameCode,
	onClickJoin,
	onClickCreate,
}: MenuPageDisplayProps) => {
	const canSubmitGameCode = ongoingAction == null && gameCode.length === 4;

	return (
		<div className={clsx(style.menuPage, themeStyle.darkTheme)}>
			{topBar}
			<div className={style.menu}>
				<span className={style.labelItem}>Enter game code</span>
				<div className={style.inputTextHolder}>
					<input
						disabled={ongoingAction != null}
						className={style.gameCodeInput}
						value={gameCode}
						onChange={onChangeGameCode}
					/>
					<div className={style.fakeTextBox}>
						<span>
							{gameCode}
							<span className={style.placeholder}>
								{'NNNN'.slice(0, 4 - gameCode.length)}
							</span>
						</span>
					</div>
				</div>
				<button
					className={style.suggestButtonItem}
					disabled={!canSubmitGameCode}
					onClick={onClickJoin}
				>
					<span>
						Join game{' '}
						{ongoingAction === 'joining' && <Icon icon={loader} />}
					</span>
				</button>
				{canCreateGame && (
					<button
						disabled={ongoingAction != null}
						onClick={onClickCreate}
						className={style.buttonItem}
					>
						<span>
							Create game{' '}
							{ongoingAction === 'creating' && (
								<Icon icon={loader} />
							)}
						</span>
					</button>
				)}
				{canCreateGame && (
					<button
						className={style.buttonItem}
						onClick={() => navigate('/editor')}
					>
						My rules
					</button>
				)}
				{gameHeaders == null && (
					<Icon icon={loader} className={style.resumeLoader} />
				)}
				{(gameHeaders?.length ?? 0) >= 1 && (
					<span className={style.labelItem}>Resume active game</span>
				)}
				{gameHeaders?.map(gameHeader => (
					<button
						key={gameHeader.code}
						onClick={() => onResumeGame(gameHeader.code)}
						className={style.resumeButton}
					>
						<span className={style.a}>{gameHeader.code}</span>
						<span>
							Round{' '}
							<b className={style.resumeNumber}>
								{gameHeader.roundNumber}
							</b>{' '}
							/{' '}
							<b className={style.resumeNumber}>
								{gameHeader.numRounds}
							</b>
						</span>
						<span>
							<b className={style.resumeNumber}>
								{gameHeader.numPlayers}
							</b>{' '}
							Player
							{gameHeader.numPlayers === 1 ? '' : 's'}
						</span>
					</button>
				))}
			</div>
		</div>
	);
};

const normalizeGameCode = (str: string): string => {
	str = str.toUpperCase();
	str = str.replace(/[^A-Z0-9]/, '');
	if (str.length > 4) str = str.slice(0, 4);
	return str;
};
