import { style } from '@vanilla-extract/css';
import { button, input, page, suggestButton } from '../util.css.js';
import { themeContract } from '../theme.css.js';

export const gamePage = style([
	page,
	{
		display: 'grid',
		gridTemplateColumns: '100%',
		gridAutoRows: '100%',
	},
]);

export const layout = style({
	display: 'grid',
	gridTemplateRows: 'max-content minmax(0,1fr) max-content',
	gridTemplateColumns: '100%',
});

export const contentGrid = style({
	display: 'grid',
	gridTemplateRows: 'max-content minmax(0,1fr)',
	gridTemplateColumns: 'minmax(15rem,3fr) minmax(15rem,2fr)',
	gap: '0.5rem',
	padding: '0.5rem',
	gridTemplateAreas: `"game-bar game-bar"	
	"rules passwords"`,
});

export const nonExistGrid = style({
	display: 'grid',
	gridTemplateRows: 'max-content max-content',
	gridTemplateColumns: '100%',
	gap: '0.5rem',
	padding: '0.5rem',
	justifyItems: 'center',
	alignContent: 'center',
	color: themeContract.colors.text,
});

export const linkText = style({
	color: themeContract.colors.accentText,
});

export const gameBar = style({
	gridArea: 'game-bar',
	fontSize: '1.0rem',
	height: '2rem',
	display: 'grid',
	gridTemplateColumns: '100%',
	gridTemplateRows: '100%',
	alignItems: 'center',
	justifyItems: 'center',
});

export const emphasis = style({
	fontWeight: 'bold',
});

export const panel = style({
	display: 'grid',
	gridTemplateColumns: '100%',
	gap: '0.5rem',
	gridTemplateRows: 'max-content minmax(0,1fr)',
	justifyItems: 'center',
	overflowY: 'auto',
	overflowX: 'hidden',
});

export const panelHeader = style({
	fontSize: '1.0rem',
	fontWeight: 'bold',
});

export const rulesContainer = style({
	display: 'grid',
	gridAutoFlow: 'row',
	gridTemplateColumns: 'repeat(auto-fit, minmax(20rem, 25rem))',
	gridAutoRows: 'max-content',
	gap: '0.5rem',
	flexWrap: 'wrap',
	justifyContent: 'center',
	width: '100%',
});

export const rule = style({
	display: 'grid',
	padding: '0.5rem',
	gridAutoRows: 'max-content',
	height: '100%',
	width: '100%',
	gap: '0.5rem',
	alignItems: 'center',
	backgroundColor: themeContract.colors.container,
	borderRadius: '0.25rem',
	boxSizing: 'border-box',
});

export const ruleTitle = style({
	justifySelf: 'center',
	fontWeight: 'bold',
	fontSize: '1.25rem',
	textAlign: 'center',
});

export const ruleEmphasis = style({
	color: themeContract.colors.accentText,
	fontSize: '1.25em',
	textShadow: `0 0 0.5ch ${themeContract.colors.darker}`,
});

export const ruleDescription = style({
	justifySelf: 'center',
	fontSize: '1.0rem',
});

export const ruleImage = style({
	width: '100%',
	height: 'auto',
});

export const kills = style({
	opacity: 0.75,
});

export const resultsList = style({
	width: '100%',
	display: 'grid',
	gridTemplateColumns: '100%',
	gap: '0.5rem',
	gridAutoRows: 'max-content',
});

export const submission = style({
	width: '100%',
	padding: '1.0rem',
	boxSizing: 'border-box',
	backgroundColor: themeContract.colors.container,
	color: themeContract.colors.text,
	display: 'grid',
	gridTemplateColumns: '100%',
	gridAutoRows: 'max-content',
	gap: '0.5rem',
	borderRadius: '0.25rem',
});

export const failedSubmission = style({
	backgroundColor: themeContract.colors.errorBackground,
	color: themeContract.colors.text,
});

export const goodSubmission = style({
	backgroundColor: themeContract.colors.successBackground,
	color: themeContract.colors.successText,
});

export const userRow = style({
	display: 'flex',
	flexDirection: 'row',
	gap: '0.5rem',
	alignItems: 'center',
	justifyContent: 'space-between',
});

export const userRowGroup = style({
	display: 'flex',
	flexDirection: 'row',
	gap: '0.5rem',
});

export const hostIconButton = style({
	opacity: 0.75,
	':hover': {
		opacity: 1,
	},
	cursor: 'pointer',
	justifySelf: 'end',
});

export const username = style({
	fontSize: '1.0rem',
});

export const password = style({
	fontSize: '1.25rem',
	wordBreak: 'break-all',
	fontFamily: 'monospace',
});

export const passwordSpace = style({
	opacity: 0.5,
});

export const length = style({
	justifySelf: 'end',
	fontSize: '1rem',
});

export const failMessage = style({});

export const bottomBar = style({
	height: 'max-content',
	display: 'grid',
	backgroundColor: themeContract.colors.darker,
	justifyContent: 'center',
	gap: '1.0rem',
	gridTemplateColumns: 'minmax(0, 50rem) max-content max-content max-content',
	gridTemplateRows: '100%',
	alignItems: 'center',
	padding: '1.0rem',
	justifyItems: 'center',
});

export const passwordLength = style({
	fontFamily: 'monospace',
	fontSize: '1rem',
	width: '3ch',
	textAlign: 'center',
});

export const passwordInput = style([
	input,
	{
		lineHeight: '1.75rem',
		fontSize: '1.25rem',
		minHeight: 'calc(3.5rem + 2px)',
		height: 'max-content',
		resize: 'none',
		overflowY: 'auto',
		lineBreak: 'anywhere',
		paddingInline: '0.5ch',
		display: 'grid',
		gridTemplateColumns: '100%',
		gridTemplateRows: '100%',
		alignItems: 'start',
		justifyItems: 'start',
		cursor: 'text',
		width: 'round(down, 100%, 1ch)',
		border: 'none',
	},
]);

const passwordInputText = style({
	width: '100%',
	height: '100%',
	display: 'inline-block',
	padding: 0,
	margin: 0,
	outline: 'none',
	':active': {
		outline: 'none',
	},
	boxSizing: 'border-box',
	letterSpacing: 0,
});

export const passwordInputTextInvisible = style([
	passwordInputText,
	{
		color: 'transparent',
		caretColor: themeContract.colors.text,
	},
]);

export const passwordInputTextDisplay = style([
	passwordInputText,
	{
		position: 'absolute',
		left: 0,
		right: 0,
		pointerEvents: 'none',
		paddingInline: '0.5ch 0.5ch',
	},
]);

export const timer = style([
	emphasis,
	{
		fontFamily: 'monospace',
	},
]);

/* ================ mobile ================ */

export const mobileLayout = style({
	display: 'grid',
	gridTemplateColumns: '100%',
	gridTemplateRows: 'max-content max-content minmax(0,1fr) max-content',
	gridTemplateAreas: `
	"a"
	"game-bar"
	"b"
	"c"
	`,
});

export const mobileSubmissionList = style({
	overflowY: 'scroll',
	overflowX: 'hidden',
	display: 'grid',
	rowGap: '0.5rem',
	padding: '0.5rem',
	gridTemplateColumns: '100%',
	gridAutoRows: 'max-content',
	scrollbarWidth: 'none',
});

export const mobileInputArea = style({
	display: 'grid',
	padding: '0.5rem',
	columnGap: '0.5rem',
	gridTemplateColumns: 'minmax(0,1fr) max-content',
	backgroundColor: themeContract.colors.darker,
	justifyItems: 'center',
});

export const mobileButtonColumn = style({
	display: 'grid',
	gridTemplateColumns: '100%',
	gridAutoRows: 'max-content',
	rowGap: '0.5rem',
	alignContent: 'end',
	justifyItems: 'center',
});

export const mobileButton = style([
	suggestButton,
	{
		width: '2rem',
		height: '2rem',
		borderRadius: '50%',
	},
]);

export const mobilePasswordInput = style([
	passwordInput,
	{
		height: 'calc(5.25rem + 2px)',
	},
]);

export const mobileLength = style({
	fontFamily: 'monospace',
});
