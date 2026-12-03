import type { Meta, StoryObj } from '@storybook/react-vite';
import * as React from 'react';

import {
	GuestForm,
	LoggedInForm,
	LoginForm,
	LoginLoading,
	LoginPageDisplay,
} from '../../src/client/page/login-page.js';
import { newRandomSnowflake } from '../../src/server/snowflake.js';

const meta: Meta<typeof LoginPageDisplay> = {
	component: LoginPageDisplay,
};

export default meta;

type Story = StoryObj<typeof meta>;

export const Loading: Story = {
	args: {
		children: <LoginLoading />,
	},
};

export const Login: Story = {
	args: {
		children: <LoginForm onOpenGuestForm={() => {}} />,
	},
};

export const GuestEmpty: Story = {
	args: {
		children: (
			<GuestForm
				onCancel={() => {}}
				onSubmit={() => {}}
				setState={() => {}}
				state={{
					name: '',
					isOpen: true,
					isLoading: false,
				}}
			/>
		),
	},
};

export const GuestFilled: Story = {
	args: {
		children: (
			<GuestForm
				onCancel={() => {}}
				onSubmit={() => {}}
				setState={() => {}}
				state={{
					name: 'balduvian',
					isOpen: true,
					isLoading: false,
				}}
			/>
		),
	},
};

export const GuestLoading: Story = {
	args: {
		children: (
			<GuestForm
				onCancel={() => {}}
				onSubmit={() => {}}
				setState={() => {}}
				state={{
					name: 'balduvian',
					isOpen: true,
					isLoading: true,
				}}
			/>
		),
	},
};

export const LoggedIn: Story = {
	args: {
		children: (
			<LoggedInForm
				user={{
					isAdmin: false,
					isGuest: false,
					snowflake: newRandomSnowflake(),
					username: 'balduvian',
				}}
			/>
		),
	},
};
