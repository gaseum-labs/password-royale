import { createServer, ViteDevServer } from 'vite';
import * as express from 'express';
import * as fs from 'node:fs/promises';
import * as path from 'node:path';

let viteDevServer: ViteDevServer | undefined = undefined;

export const createDevelopmentStaticMiddlewares =
	async (): Promise<express.RequestHandler> => {
		viteDevServer = await createServer({
			configFile: 'vite.config.js',
			server: { middlewareMode: true },
		});
		return viteDevServer.middlewares;
	};

export const createProductionStaticMiddlewares = (): express.RequestHandler => {
	const router = express.Router();

	router.use(
		express.static('dist/public', {
			index: false,
			cacheControl: true,
			maxAge: 864000000,
			immutable: true,
		}),
	);

	router.get('/{*path}.{:ext}', (_req, res) => res.sendStatus(404));

	router.get('/{*path}', async (_req, res) => {
		const htmlFile = await fs.readFile('dist/public/index.html');
		res.contentType('text/html');
		res.send(htmlFile);
	});

	router.use((_req, res) => res.sendStatus(404));

	return router;
};

export const getPublicAsset = async (
	assetPath: string,
): Promise<Buffer<ArrayBuffer>> => {
	if (viteDevServer != null) {
		return fs.readFile(path.join('src/public', assetPath));
	} else {
		return fs.readFile(path.join('dist/public', assetPath));
	}
};
