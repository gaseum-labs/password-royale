import { type StorybookConfig } from '@storybook/react-vite';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { InlineConfig, mergeConfig } from 'vite';

const config: StorybookConfig = {
	stories: ['./stories/**/*.stories.@(js|jsx|mjs|ts|tsx)'],
	addons: [],
	framework: '@storybook/react-vite',
	viteFinal: config => {
		return mergeConfig(config, {
			resolve: {
				alias: {
					'node:crypto': path.join(
						fileURLToPath(import.meta.url),
						'../src/client-crypto.ts',
					),
				},
			},
		} satisfies InlineConfig);
	},
};

export default config;
