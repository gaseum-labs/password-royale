import type { Meta, StoryObj } from '@storybook/react-vite';

import { TopBar } from '../../src/client/component/top-bar.js';
import fish from '../../src/public/avatar/fish.webp?url';

const meta: Meta<typeof TopBar> = {
	component: TopBar,
};

export default meta;

type Story = StoryObj<typeof meta>;

export const NoUser: Story = {
	args: {
		avatarPath: undefined,
		gameCode: undefined,
	},
};

export const User: Story = {
	args: {
		avatarPath: fish,
		gameCode: undefined,
	},
};

export const InGame: Story = {
	args: {
		avatarPath: fish,
		gameCode: 'B7F2',
	},
};
