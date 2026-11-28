import type { Meta, StoryObj } from '@storybook/react-vite';
import * as React from 'react';
import fish from '../../src/public/avatar/fish.webp?url';

import { MenuPageDisplay } from '../../src/client/page/menu-page.js';
import { TopBar } from '../../src/client/component/top-bar.js';

const meta: Meta<typeof MenuPageDisplay> = {
	component: MenuPageDisplay,
};

export default meta;

type Story = StoryObj<typeof meta>;

export const FullUserFresh: Story = {
	args: {
		topBar: <TopBar avatarPath={fish} />,
		gameCode: '',
		gameHeaders: [],
		isLoading: false,
		canCreateGame: true,
	},
};

export const FullUserPartialGameCode: Story = {
	args: {
		topBar: <TopBar avatarPath={fish} />,
		gameCode: 'L3',
		gameHeaders: [],
		isLoading: false,
		canCreateGame: true,
	},
};

export const FullUserGameCode: Story = {
	args: {
		topBar: <TopBar avatarPath={fish} />,
		gameCode: 'HB62',
		gameHeaders: [],
		isLoading: false,
		canCreateGame: true,
	},
};

export const FullUserLoading: Story = {
	args: {
		topBar: <TopBar avatarPath={fish} />,
		gameCode: 'HB62',
		gameHeaders: [],
		isLoading: true,
		canCreateGame: true,
	},
};

export const FullUserResume1: Story = {
	args: {
		topBar: <TopBar avatarPath={fish} />,
		gameCode: 'KL',
		gameHeaders: [
			{
				code: 'NZ8P',
				numPlayers: 5,
				numRounds: 8,
				phase: 'submitting',
				roundNumber: 3,
				timestamp: Date.now(),
			},
		],
		isLoading: false,
		canCreateGame: true,
	},
};

export const FullUserResume3: Story = {
	args: {
		topBar: <TopBar avatarPath={fish} />,
		gameCode: 'KL',
		gameHeaders: [
			{
				code: 'NZ8P',
				numPlayers: 5,
				numRounds: 8,
				phase: 'submitting',
				roundNumber: 3,
				timestamp: Date.now(),
			},
			{
				code: '76XW',
				numPlayers: 1,
				numRounds: 8,
				phase: 'pregame',
				roundNumber: 3,
				timestamp: Date.now() - 20000,
			},
			{
				code: 'KVC5',
				numPlayers: 2,
				numRounds: 8,
				phase: 'end',
				roundNumber: 8,
				timestamp: Date.now() - 90000,
			},
		],
		isLoading: false,
		canCreateGame: true,
	},
};

export const GuestUserFresh: Story = {
	args: {
		topBar: <TopBar avatarPath={fish} />,
		gameCode: '',
		gameHeaders: [],
		isLoading: false,
		canCreateGame: false,
	},
};

export const GuestUserGameCode: Story = {
	args: {
		topBar: <TopBar avatarPath={fish} />,
		gameCode: 'K2C6',
		gameHeaders: [],
		isLoading: false,
		canCreateGame: false,
	},
};

export const GuestUserLoading: Story = {
	args: {
		topBar: <TopBar avatarPath={fish} />,
		gameCode: '',
		gameHeaders: [],
		isLoading: true,
		canCreateGame: false,
	},
};

export const GuestUserResume1: Story = {
	args: {
		topBar: <TopBar avatarPath={fish} />,
		gameCode: '',
		gameHeaders: [
			{
				code: 'NZ8P',
				numPlayers: 5,
				numRounds: 8,
				phase: 'submitting',
				roundNumber: 3,
				timestamp: Date.now(),
			},
		],
		isLoading: false,
		canCreateGame: false,
	},
};

export const GuestUserResume3: Story = {
	args: {
		topBar: <TopBar avatarPath={fish} />,
		gameCode: '',
		gameHeaders: [
			{
				code: 'NZ8P',
				numPlayers: 5,
				numRounds: 8,
				phase: 'submitting',
				roundNumber: 3,
				timestamp: Date.now(),
			},
			{
				code: '76XW',
				numPlayers: 1,
				numRounds: 8,
				phase: 'pregame',
				roundNumber: 3,
				timestamp: Date.now() - 20000,
			},
			{
				code: 'KVC5',
				numPlayers: 2,
				numRounds: 8,
				phase: 'end',
				roundNumber: 8,
				timestamp: Date.now() - 90000,
			},
		],
		isLoading: false,
		canCreateGame: false,
	},
};
