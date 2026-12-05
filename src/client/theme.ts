import * as React from 'react';

export const useTheme = (themeClass: string) => {
	React.useEffect(() => {
		document.body.className = themeClass;
	}, [themeClass]);
};
