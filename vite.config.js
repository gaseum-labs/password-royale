import { defineConfig } from 'vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { vanillaExtractPlugin } from '@vanilla-extract/vite-plugin';

export default defineConfig({
	plugins: [
		react({
			compiler: true,
		}),
		vanillaExtractPlugin(),
	],
	build: {
		outDir: 'dist/public',
	},
	publicDir: 'src/public',
	server: {
		allowedHosts: ['passwordroyale.gaseumlabs.net'],
	},
});
