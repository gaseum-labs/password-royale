import * as React from 'react';

export const MOBILE_WIDTH = 600;

export const useIsMobile = (): boolean => {
	const getIsMobile = (): boolean => {
		return window.innerWidth <= MOBILE_WIDTH;
	};

	const [isMobile, setIsMobile] = React.useState(getIsMobile());

	React.useEffect(() => {
		const eventListener = (_: UIEvent) => {
			setIsMobile(getIsMobile());
		};

		window.addEventListener('resize', eventListener);

		return () => window.removeEventListener('resize', eventListener);
	});

	return isMobile;
};
