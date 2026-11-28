import { style } from '@vanilla-extract/css';
import { linkReset, page } from '../util.css.js';
import '../component/icon.css.js';

export const loginPage = style([
	page,
	{
		display: 'grid',

		gridTemplateRows: 'max-content minmax(0, 1fr)',
		gridTemplateColumns: '100%',
		alignItems: 'center',
		justifyItems: 'center',
	},
]);

export const text = style([
	linkReset,
	{
		fontSize: '1rem',
	},
]);

export const wide = style({ width: '100%' });

export const fakeLink = style([
	text,
	{
		cursor: 'pointer',
	},
]);

export const verticalForm = style({
	display: 'grid',
	gridTemplateColumns: 'max-content',
	gridAutoRows: 'max-content',
	justifyItems: 'center',
	rowGap: '0.5rem',
});

export const loader = style({
	width: '3rem',
	height: '3rem',
	display: 'block',
});

export const orRow = style({
	display: 'grid',
	gridTemplateColumns: 'minmax(0,1fr) 4ex max-content 4ex minmax(0,1fr)',
	gridAutoRows: 'max-content',
	alignItems: 'center',
	columnGap: '1ex',
});

export const thinLine = style({
	width: '100%',
	height: 0,
	borderBottom: '1px solid currentColor',
});
