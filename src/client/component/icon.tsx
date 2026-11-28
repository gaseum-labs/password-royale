import * as React from 'react';
import * as style from './icon.css.js';
import { clsx } from 'clsx';

export const Icon = ({
	icon,
	className,
}: {
	icon: string;
	className?: string | undefined;
}) => {
	return (
		<div
			dangerouslySetInnerHTML={{ __html: icon }}
			className={clsx(style.icon, className)}
		/>
	);
};
