import { expect, test, describe } from 'vitest';
import { CodeMap } from '../src/server/code-map/index.js';

const makeFullSet = () => new Set(Array.from(new Array(32), (_, i) => i));

const makeFullMap = <T>(makeLeaf: () => T): Map<number, T> => {
	return new Map(Array.from(new Array(32), (_, i) => [i, makeLeaf()]));
};

describe('code map', () => {
	test('random inserts uniformly distributed', () => {
		const codeMap = CodeMap.create();

		const codes: string[] = [];

		for (let i = 0; i < 1024; ++i) {
			codes.push(CodeMap.insertRandom(codeMap));
		}

		const codeSet = new Set(codes);
		expect(codes.length).toBe(codeSet.size);

		const c0 = new Set(codes.map(code => code[0]));
		const c1 = new Set(codes.map(code => code[1]));
		const c2 = new Set(codes.map(code => code[2]));
		const c3 = new Set(codes.map(code => code[3]));

		expect(c0.size).toBe(32);
		expect(c1.size).toBe(32);
		expect(c2.size).toBe(32);
		expect(c3.size).toBe(32);
	});

	test('can insert into code map', () => {
		const codeMap = CodeMap.create();

		const code = CodeMap.insert(codeMap, CodeMap.codeToInt('FD8E'));

		expect(code).toBe('FD8E');
	});

	test('duplicate insert goes to next sequential code', () => {
		const codeMap = CodeMap.create();

		const code0 = CodeMap.insert(codeMap, CodeMap.codeToInt('B65L'));

		expect(code0).toBe('B65L');

		const code1 = CodeMap.insert(codeMap, CodeMap.codeToInt('B65L'));

		expect(code1).toBe('B65M');
	});

	test('insert into full layer 3 shifts layer 2', () => {
		const codeMap = CodeMap.create();

		codeMap.set(6, new Map([[6, new Map([[6, makeFullSet()]])]]));

		const code = CodeMap.insert(codeMap, CodeMap.codeToInt('GGGU'));

		expect(code).toBe('GGHU');
	});

	test('almost full set finds last unfilled code', () => {
		const codeMap: CodeMap.CodeMap = makeFullMap(() =>
			makeFullMap(() => makeFullMap(() => makeFullSet())),
		);

		codeMap.get(22)!.get(29)!.get(14)!.delete(4);

		const code = CodeMap.insert(codeMap, CodeMap.codeToInt('63R0'));

		expect(code).toBe('Y7QE');
	});

	test('full set insert throws', () => {
		const codeMap: CodeMap.CodeMap = makeFullMap(() =>
			makeFullMap(() => makeFullMap(() => makeFullSet())),
		);

		const func = () => CodeMap.insert(codeMap, CodeMap.codeToInt('A86C'));

		expect(func).toThrow(new Error('Code map is full'));
	});

	test('can remove code', () => {
		const codeMap = CodeMap.create();

		const code0 = CodeMap.insert(codeMap, CodeMap.codeToInt('9BVX'));

		expect(code0).toBe('9BVX');

		CodeMap.remove(codeMap, '9BVX');

		const code1 = CodeMap.insert(codeMap, CodeMap.codeToInt('9BVX'));

		expect(code1).toBe('9BVX');
	});
});
