import { style } from '@vanilla-extract/css';
import { button, input, page, suggestButton } from '../util.css.js';
import { themeContract } from '../theme.css.js';

const gridItem = style({
	marginBottom: '1.0rem',
});

export const labelItem = style({
	marginBottom: '0.5rem',
});

export const buttonItem = style([gridItem, button]);
export const suggestButtonItem = style([gridItem, button, suggestButton]);

export const menuPage = style([
	page,
	{
		display: 'grid',
		gridTemplateRows: 'max-content minmax(0, 1fr)',
		gridTemplateColumns: '100%',
		alignItems: 'start',
		justifyItems: 'center',
	},
]);

const buttonGrid = style({
	display: 'grid',
	height: 'max-content',
	gridTemplateColumns: '100%',
	gridTemplateRows: 'max-content',
	gridAutoRows: 'max-content',
	paddingTop: '10rem',
});

export const menu = style([
	{
		width: '20rem',
	},
	buttonGrid,
]);

export const inputContainer = style({
	display: 'grid',
	gridTemplateRows: 'max-content max-content',
	gridAutoColumns: '100%',
	rowGap: '0.25rem',
});

const inputFont = style({
	fontFamily: 'monospace',
	letterSpacing: '0.5ch',
	fontSize: '1.5rem',
	textIndent: '0.5ch',
});

export const gameCodeInput = style([
	input,
	inputFont,
	{
		justifyItems: 'left',
		textAlign: 'left',
		height: '2.5rem',
		color: 'transparent',
		caretColor: themeContract.colors.text,
		paddingLeft: 'calc(50% - 3ch)',
	},
]);

export const inputTextHolder = style([
	gridItem,
	{
		position: 'relative',
	},
]);

export const fakeTextBox = style([
	inputFont,
	{
		display: 'grid',
		alignItems: 'center',
		justifyItems: 'center',
		position: 'absolute',
		width: '100%',
		height: '100%',
		left: 0,
		top: 0,
		pointerEvents: 'none',
		textAlign: 'center',
	},
]);

export const placeholder = style({
	opacity: 0.5,
});

export const resumeButton = style([
	suggestButtonItem,
	{
		display: 'grid',
		gridTemplateRows: '1.2rem 1.2rem',
		gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)',
		justifyItems: 'center',
		alignContent: 'center',
		rowGap: '0.5rem',
		gridTemplateAreas: `"a a"
	"b c"`,
		height: '4.0rem',
	},
]);

export const a = style({
	gridArea: 'a',
	fontFamily: 'monospace',
	fontSize: '1.5rem',
	fontWeight: 'bold',
});

export const b = style({
	gridArea: 'b',
});

export const c = style({
	gridArea: 'c',
});

export const resumeNumber = style({
	fontFamily: 'monospace',
	fontSize: '1.2rem',
});

export const resumeLoader = style({
	justifySelf: 'center',
});
