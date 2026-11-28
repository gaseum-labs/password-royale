import { AvatarName } from './api.js';

export const getUserAvatarPath = (userSnowflake: string) => {
	return `/api/avatar/${userSnowflake}`;
};

export const getNamedAvatarPath = (avatarName: AvatarName) => {
	return `/avatar/${avatarName}.webp`;
};

export const getPicturePath = (picturePath: string) => {
	return `/api/picture/${picturePath}`;
};
