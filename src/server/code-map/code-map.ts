import * as crypto from 'node:crypto';

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export type CodeMap = Map<number, Map<number, Map<number, Set<number>>>>;

export const create = (): CodeMap => {
	return new Map();
};

export const insertRandom = (codeMap: CodeMap): string => {
	const code = crypto.randomInt(1 << 20);
	return insert(codeMap, code);
};

export const insert = (codeMap: CodeMap, code: number): string => {
	const layer0 = codeMap;
	for (let i0 = 0; i0 < 32; ++i0) {
		const code0 = ((code >>> 15) + i0) % 32;
		let layer1 = layer0.getOrInsertComputed(code0, () => new Map());

		for (let i1 = 0; i1 < 32; ++i1) {
			const code1 = (((code >>> 10) & 0x1f) + i1) % 32;
			const layer2 = layer1.getOrInsertComputed(code1, () => new Map());

			for (let i2 = 0; i2 < 32; ++i2) {
				const code2 = (((code >>> 5) & 0x1f) + i2) % 32;
				const layer3 = layer2.getOrInsertComputed(
					code2,
					() => new Set(),
				);

				for (let i3 = 0; i3 < 32; ++i3) {
					const code3 = ((code & 0x1f) + i3) % 32;
					if (layer3.has(code3)) continue;

					layer3.add(code3);
					return intToCode(code0, code1, code2, code3);
				}
			}
		}
	}

	throw Error('Code map is full');
};

export const remove = (codeMap: CodeMap, code: string) => {
	const int = codeToInt(code);
	codeMap
		.get(int >>> 15)
		?.get((int >>> 10) & 0x1f)
		?.get((int >>> 5) & 0x1f)
		?.delete(int & 0x1f);
};

export const intToCode = (
	code0: number,
	code1: number,
	code2: number,
	code3: number,
): string => {
	return (
		CODE_CHARS[code0] +
		CODE_CHARS[code1] +
		CODE_CHARS[code2] +
		CODE_CHARS[code3]
	);
};

export const codeToInt = (code: string): number => {
	return (
		(CODE_CHARS.indexOf(code[0]) << 15) |
		(CODE_CHARS.indexOf(code[1]) << 10) |
		(CODE_CHARS.indexOf(code[2]) << 5) |
		CODE_CHARS.indexOf(code[3])
	);
};
