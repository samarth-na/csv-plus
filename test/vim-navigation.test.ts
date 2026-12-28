import {
	extractSelectionTsv,
	getSelectedCellKeys,
	getVisualRange,
	moveVimCursor,
} from '../src/utils/vim-navigation';

const displayRows = [1, 3, 5];
const table = [
	['header'],
	['a1', 'b1', 'c1'],
	['x'],
	['a3', 'b3', 'c3'],
	['y'],
	['a5', 'b5', 'c5'],
];

describe('vim navigation', () => {
	test('moves cursor with h/j/k/l and clamps to bounds', () => {
		expect(moveVimCursor({ row: 0, col: 0 }, 'l', 3, 3)).toEqual({ row: 0, col: 1 });
		expect(moveVimCursor({ row: 0, col: 0 }, 'h', 3, 3)).toEqual({ row: 0, col: 0 });
		expect(moveVimCursor({ row: 1, col: 1 }, 'j', 3, 3)).toEqual({ row: 2, col: 1 });
		expect(moveVimCursor({ row: 2, col: 1 }, 'j', 3, 3)).toEqual({ row: 2, col: 1 });
		expect(moveVimCursor({ row: 1, col: 1 }, 'k', 3, 3)).toEqual({ row: 0, col: 1 });
		expect(moveVimCursor({ row: 1, col: 1 }, '0', 3, 3)).toEqual({ row: 1, col: 0 });
		expect(moveVimCursor({ row: 1, col: 1 }, '$', 3, 3)).toEqual({ row: 1, col: 2 });
		expect(moveVimCursor({ row: 1, col: 1 }, 'gg', 3, 3)).toEqual({ row: 0, col: 1 });
		expect(moveVimCursor({ row: 1, col: 1 }, 'G', 3, 3)).toEqual({ row: 2, col: 1 });
		expect(moveVimCursor({ row: 1, col: 1 }, 'z', 3, 3)).toBeNull();
	});

	test('visual v selection covers a rectangular range of original rows', () => {
		const sel = {
			mode: 'visual' as const,
			anchor: { row: 2, col: 2 },
			cursor: { row: 0, col: 1 },
		};
		expect(getVisualRange(sel)).toEqual({ startRow: 0, endRow: 2, startCol: 1, endCol: 2 });
		expect(getSelectedCellKeys(sel, displayRows, 3)).toEqual(
			new Set(['1:1', '1:2', '3:1', '3:2', '5:1', '5:2'])
		);
		expect(extractSelectionTsv(table, sel, displayRows, 3)).toBe(
			'b1\tc1\nb3\tc3\nb5\tc5'
		);
	});

	test('visual-line V selection covers entire rows', () => {
		const sel = {
			mode: 'visual-line' as const,
			anchor: { row: 1, col: 1 },
			cursor: { row: 2, col: 0 },
		};
		expect(getSelectedCellKeys(sel, displayRows, 3)).toEqual(
			new Set(['3:0', '3:1', '3:2', '5:0', '5:1', '5:2'])
		);
		expect(extractSelectionTsv(table, sel, displayRows, 3)).toBe(
			'a3\tb3\tc3\na5\tb5\tc5'
		);
	});
});
