import * as React from 'react';
import { LOGGING_IN, mainActions, useMainStore } from '../store.js';
import * as themeStyle from '../theme.css.js';
import * as style from './login-page.css.js';
import { clsx } from 'clsx';
import { Link, navigate, useNav } from '../nav.js';
import { Updater, useImmer } from 'use-immer';
import { APIUser, MeResult } from '../../shared/api.js';
import * as generalStyle from '../util.css.js';
import discordLogo from '../assets/discord.svg?raw';
import loader from '../assets/loader.svg?raw';
import { Icon } from '../component/icon.js';
import { TopBar } from '../component/top-bar.js';

type GuestFormState = {
	isOpen: boolean;
	name: string;
	isLoading: boolean;
};

export const LoginPage = () => {
	const user = useMainStore(state => state.user);
	const [guestFormState, setGuestFormState] = useImmer<GuestFormState>({
		isOpen: false,
		name: '',
		isLoading: false,
	});

	const onOpenGuestForm = () => {
		setGuestFormState(draft => {
			draft.isOpen = true;
		});
	};

	const onCloseGuestForm = () => {
		setGuestFormState(draft => {
			draft.isOpen = false;
		});
	};

	const onSubmitGuestForm = () => {
		setGuestFormState(state => {
			state.isLoading = true;
		});
		const searchParams = new URLSearchParams();
		searchParams.set('username', guestFormState.name);
		fetch(`/api/auth/guest-login?${searchParams}`)
			.then(async response => {
				const me = (await response.json()) as MeResult;
				mainActions.receiveMe(me.user);
				navigate('/');
			})
			.catch(mainActions.receiveError)
			.finally(() => {
				setGuestFormState(state => {
					state.isLoading = false;
				});
			});
	};

	let content: React.ReactNode;
	if (user == null && guestFormState.isOpen) {
		content = (
			<GuestForm
				state={guestFormState}
				setState={setGuestFormState}
				onCancel={onCloseGuestForm}
				onSubmit={onSubmitGuestForm}
			/>
		);
	} else if (user == null) {
		content = <LoginForm onOpenGuestForm={onOpenGuestForm} />;
	} else if (user === LOGGING_IN) {
		content = <LoginLoading />;
	} else {
		content = <LoggedInForm user={user} />;
	}

	return <LoginPageDisplay>{content}</LoginPageDisplay>;
};

export type LoginPageDisplayProps = { children: React.ReactNode };

export const LoginPageDisplay = ({ children }: LoginPageDisplayProps) => {
	return (
		<div className={clsx(themeStyle.darkTheme, style.loginPage)}>
			<TopBar />
			{children}
		</div>
	);
};

export const LoggedInForm = ({ user }: { user: APIUser }) => {
	return (
		<div className={style.verticalForm}>
			<span className={style.text}>
				Signed in as <b>{user.username}</b>
			</span>

			<Link to="/" className={style.wide}>
				<button
					className={clsx(
						generalStyle.button,
						generalStyle.suggestButton,
					)}
				>
					Continue
				</button>
			</Link>
			<a
				href="/auth/logout"
				className={clsx(generalStyle.linkReset, style.wide)}
			>
				<button className={generalStyle.button}>Sign out</button>
			</a>
		</div>
	);
};

export const LoginLoading = () => {
	return (
		<div className={style.verticalForm}>
			<Icon icon={loader} className={style.loader} />
			<span className={style.text}>Loading...</span>
		</div>
	);
};

export const LoginForm = ({
	onOpenGuestForm,
}: {
	onOpenGuestForm: () => void;
}) => {
	return (
		<div className={style.verticalForm}>
			<a href="/auth/login" className={style.text}>
				<button
					className={clsx(
						generalStyle.button,
						generalStyle.suggestButton,
					)}
				>
					<span>
						Continue with Discord <Icon icon={discordLogo} />
					</span>
				</button>
			</a>
			<div className={style.orRow}>
				<div />
				<div className={style.thinLine} />
				or
				<div className={style.thinLine} />
				<div />
			</div>
			<button onClick={onOpenGuestForm} className={generalStyle.button}>
				continue as guest
			</button>
		</div>
	);
};

export const GuestForm = ({
	state,
	setState,
	onSubmit,
	onCancel,
}: {
	state: GuestFormState;
	setState: Updater<GuestFormState>;
	onSubmit: () => void;
	onCancel: () => void;
}) => {
	const onChangeName: React.ChangeEventHandler<HTMLInputElement> = event => {
		let { value } = event.currentTarget;
		value = value.replace(/\.+/g, '.');
		value = value.toLowerCase();
		value = value.replace(/[^0-9a-z_.]/, '');
		value = value.slice(0, 32);
		setState(draft => {
			draft.name = value;
		});
	};

	const canSubmit = !state.isLoading && state.name.length >= 2;

	const onEnter: React.KeyboardEventHandler<HTMLInputElement> = event => {
		if (event.key === 'Enter') {
			event.preventDefault();
			if (canSubmit) onSubmit();
		}
	};

	return (
		<div className={style.verticalForm}>
			<span>
				Enter your name
				{state.isLoading ? (
					<span>
						{' '}
						<Icon icon={loader} />
					</span>
				) : null}
			</span>
			<input
				value={state.name}
				onChange={onChangeName}
				onKeyDown={onEnter}
				disabled={state.isLoading}
				className={generalStyle.input}
				autoFocus
			/>
			<button
				disabled={!canSubmit}
				onClick={onSubmit}
				className={clsx(
					generalStyle.button,
					generalStyle.suggestButton,
				)}
			>
				Go
			</button>
			<button
				onClick={onCancel}
				className={generalStyle.button}
				disabled={state.isLoading}
			>
				Cancel
			</button>
		</div>
	);
};
