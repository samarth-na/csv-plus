import {
	compareCells,
	getDisplayRows,
	normalizeViewState,
} from '../src/utils/table-view-state';

const table = [
	['status', 'company', 'title'],
	['applied', 'Canonical', 'Graduate SWE'],
	['skipping', 'Oracle', 'SDE'],
	['applied', 'HPE', 'Intern'],
	['interview', 'Acme', 'Backend'],
];

describe('table-view-state', () => {
	test('compareCells compares numbers numerically and strings naturally', () => {
		expect(compareCells('2', '10')).toBeLessThan(0);
		expect(compareCells('item2', 'item10')).toBeLessThan(0);
		expect(compareCells('Alpha', 'beta')).toBeLessThan(0);
	});

	test('returns all data rows in original order with no modifiers', () => {
		expect(getDisplayRows(table, 1)).toEqual([1, 2, 3, 4]);
	});

	test('sorts ascending and descending by a column without touching the file', () => {
		expect(getDisplayRows(table, 1, { col: 1, direction: 'asc' })).toEqual([4, 1, 3, 2]);
		expect(getDisplayRows(table, 1, { col: 1, direction: 'desc' })).toEqual([2, 3, 1, 4]);
		expect(table[1][1]).toBe('Canonical');
	});

	test('sorts numeric columns numerically', () => {
		const nums = [['n'], ['10'], ['2'], ['1']];
		expect(getDisplayRows(nums, 1, { col: 0, direction: 'asc' })).toEqual([3, 2, 1]);
	});

	test('filters across all columns case-insensitively', () => {
		expect(getDisplayRows(table, 1, null, { query: 'APPLIED', col: null })).toEqual([1, 3]);
		expect(getDisplayRows(table, 1, null, { query: 'canonical', col: null })).toEqual([1]);
	});

	test('filters to a single column when specified', () => {
		expect(getDisplayRows(table, 1, null, { query: 'applied', col: 1 })).toEqual([]);
		expect(getDisplayRows(table, 1, null, { query: 'applied', col: 0 })).toEqual([1, 3]);
	});

	test('combines filtering and sorting, and never includes the header row', () => {
		expect(
			getDisplayRows(table, 1, { col: 1, direction: 'asc' }, { query: 'applied', col: 0 })
		).toEqual([1, 3]);
	});

	test('excludes hidden rows while keeping sorting and filtering', () => {
		expect(getDisplayRows(table, 1, null, null, [2, 4])).toEqual([1, 3]);
		expect(getDisplayRows(table, 1, { col: 1, direction: 'asc' }, null, [2])).toEqual([4, 1, 3]);
	});

	test('normalizeViewState discards invalid colors and malformed entries', () => {
		const normalized = normalizeViewState({
			sort: { col: 2, direction: 'desc' },
			filter: { query: 'foo' },
			rowColors: { '1': 'green', '2': 'not-a-color', '3': 'cyan' },
			pinnedRows: [1, 'bad', 3],
			hiddenRows: [2, 'bad'],
			cleanView: true,
		});
		expect(normalized.sort).toEqual({ col: 2, direction: 'desc' });
		expect(normalized.filter).toEqual({ query: 'foo', col: null });
		expect(normalized.rowColors).toEqual({ 1: 'green', 3: 'cyan' });
		expect(normalized.pinnedRows).toEqual([1, 3]);
		expect(normalized.hiddenRows).toEqual([2]);
		expect(normalized.cleanView).toBe(true);
		expect(normalizeViewState(null)).toEqual({});
	});
});
