import { style } from '@vanilla-extract/css';
import { themeContract } from '../../src/client/theme.css.js';

export const context = style({
	color: themeContract.colors.text,
	fontFamily: themeContract.fontFamily,
});
