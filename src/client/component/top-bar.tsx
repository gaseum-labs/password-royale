import * as React from 'react';
import { leaveMessage } from '../../shared/api.js';
import * as style from './top-bar.css.js';
import { sendSocketMessage } from '../client-socket.js';
import { mainActions, useMainStore } from '../store.js';
import { clsx } from 'clsx';
import { navigate } from '../nav.js';
import { AvatarDisplay } from './avatar.js';
import { useIsMobile } from '../mobile.js';

export type TopBarProps = {
	avatarPath?: string | undefined;
	gameCode?: string | undefined;
	className?: string;
};

export const TopBar = ({ avatarPath, gameCode, className }: TopBarProps) => {
	const [isExpanded, setIsExpanded] = React.useState(false);

	const onClickAvatar = () => setIsExpanded(isExpanded => !isExpanded);

	const isMobile = useIsMobile();

	const errorMessage = useMainStore(state => state.errorMessage);

	const onLeave = () => {
		navigate('/');
		sendSocketMessage(leaveMessage).catch(mainActions.receiveError);
	};

	const onDismissError = () => {
		mainActions.clearError();
	};

	const onClickGameCode = () => {
		if (gameCode == null) return;
		const origin = window.location.origin;
		window.navigator.clipboard.write([
			new ClipboardItem({
				'text/plain': `${origin}/game/${gameCode.toLowerCase()}`,
			}),
		]);
	};

	const rightPartDesktop = (
		<div className={style.rightPart}>
			{gameCode != null && (
				<span className={style.textButton} onClick={onLeave}>
					Leave
				</span>
			)}
			{avatarPath != null && (
				<>
					<a href="/auth/logout" className={style.textButton}>
						Sign out
					</a>
					<AvatarDisplay path={avatarPath} />
				</>
			)}
		</div>
	);

	const rightPartMobile = (
		<div className={style.rightPart}>
			{avatarPath != null && (
				<AvatarDisplay path={avatarPath} onClick={onClickAvatar} />
			)}
			{avatarPath != null && isExpanded && (
				<div className={style.mobileDropdown}>
					<span className={style.textButton} onClick={onLeave}>
						Leave
					</span>
					<a href="/auth/logout" className={style.textButton}>
						Sign out
					</a>
				</div>
			)}
		</div>
	);

	return (
		<div className={clsx(style.topBar, className)}>
			<div />
			<div className={style.titlePart}>
				<span className={style.title}>Password Royale</span>
				<span className={style.subtitle} onClick={onClickGameCode}>
					{gameCode != null && (
						<>
							Game code:{' '}
							<span className={style.boldPart}>{gameCode}</span>
						</>
					)}
				</span>
			</div>
			{isMobile ? rightPartMobile : rightPartDesktop}
			{errorMessage != null && (
				<div className={style.errorBanner}>
					{errorMessage}
					<span
						className={style.errorBannerX}
						onClick={onDismissError}
					>
						×
					</span>
				</div>
			)}
		</div>
	);
};
