import { AvatarName, UNKNOWN_AVATAR_PATH } from '../../shared/api.js';
import {
	getUserAvatarPath,
	getNamedAvatarPath,
} from '../../shared/asset-path.js';
import * as style from './avatar.css.js';
import React from 'react';

export type AvatarDisplayOwner = {
	snowflake: string;
	avatarName?: AvatarName | undefined;
};

export const getAvatarPath = (
	owner: AvatarDisplayOwner | undefined,
): string => {
	return owner == null
		? UNKNOWN_AVATAR_PATH
		: owner.avatarName != null
			? getNamedAvatarPath(owner.avatarName)
			: getUserAvatarPath(owner.snowflake);
};

export const AvatarDisplay = ({
	path,
	...rest
}: { path: string } & React.HTMLProps<HTMLImageElement>) => {
	return <img className={style.avatar} src={path} {...rest} />;
};
