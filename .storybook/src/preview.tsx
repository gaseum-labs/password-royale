import type { Preview } from '@storybook/react-vite';
import { clsx } from 'clsx';
import * as themeStyle from '../../src/client/theme.css.js';
import * as style from './preview.css.js';
import * as React from 'react';

const preview: Preview = {
	parameters: {
		controls: {
			matchers: {
				color: /(background|color)$/i,
				date: /Date$/i,
			},
		},
	},
	decorators: [
		Story => (
			<div className={clsx(themeStyle.darkTheme, style.context)}>
				<Story />
			</div>
		),
	],
};

export default preview;
