import {
	compareByMode,
	compareCells,
	evaluateRules,
	getDisplayRows,
	matchesRule,
	normalizeViewState,
	snapshotViewState,
	applySavedView,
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
		expect(normalized.sort).toEqual({ col: 2, direction: 'desc', mode: 'natural' });
		expect(normalized.filter).toEqual({ query: 'foo', col: null });
		expect(normalized.rowColors).toEqual({ 1: 'green', 3: 'cyan' });
		expect(normalized.pinnedRows).toEqual([1, 3]);
		expect(normalized.hiddenRows).toEqual([2]);
		expect(normalized.cleanView).toBe(true);
		expect(normalizeViewState(null)).toEqual({});
	});
});

describe('conditional color rules', () => {
	test('matchesRule supports is, contains, numeric and regex operators', () => {
		expect(matchesRule('new', 'is', 'NEW')).toBe(true);
		expect(matchesRule('new grad', 'is', 'new')).toBe(false);
		expect(matchesRule('new grad', 'contains', 'NEW')).toBe(true);
		expect(matchesRule('new grad', 'notContains', 'old')).toBe(true);
		expect(matchesRule('', 'isEmpty', '')).toBe(true);
		expect(matchesRule('12', 'gt', '2')).toBe(true);
		expect(matchesRule('2', 'lt', '12')).toBe(true);
		expect(matchesRule('remote-2026', 'regex', 'remote-\\d+')).toBe(true);
		expect(matchesRule('abc', 'regex', '[')).toBe(false);
	});

	test('evaluateRules colors rows and cells without modifying tableData', () => {
		const data = [
			['status', 'company'],
			['new', 'Acme'],
			['applied', 'New Co'],
		];
		const { rowColors, cellColors } = evaluateRules(data, 1, [
			{ id: '1', col: 0, operator: 'is', value: 'new', color: 'green', target: 'row' },
			{ id: '2', col: -1, operator: 'contains', value: 'new', color: 'blue', target: 'cell' },
		]);
		expect(rowColors).toEqual({ 1: 'green' });
		expect(cellColors).toEqual({ 1: { 0: 'blue' }, 2: { 1: 'blue' } });
		expect(data[1][0]).toBe('new');
	});

	test('later rules override earlier ones for the same row', () => {
		const data = [['status'], ['new']];
		const { rowColors } = evaluateRules(data, 1, [
			{ id: '1', col: 0, operator: 'is', value: 'new', color: 'green', target: 'row' },
			{ id: '2', col: 0, operator: 'contains', value: 'ne', color: 'red', target: 'row' },
		]);
		expect(rowColors).toEqual({ 1: 'red' });
	});
});

describe('customizable sorting', () => {
	test('supports numeric, text and date modes', () => {
		expect(compareByMode('10', '2', 'numeric')).toBeGreaterThan(0);
		expect(compareByMode('10', '2', 'text')).toBeLessThan(0);
		expect(compareByMode('2', '', 'numeric')).toBeLessThan(0);
		expect(compareByMode('05/12/26', '18/12/26', 'date')).toBeLessThan(0);
	});

	test('sorts by multiple levels in priority order', () => {
		const data = [
			['status', 'company'],
			['applied', 'Canonical'],
			['new', 'Acme'],
			['applied', 'Amazon'],
			['new', 'Beta'],
		];
		expect(
			getDisplayRows(data, 1, [
				{ col: 0, direction: 'asc', mode: 'natural' },
				{ col: 1, direction: 'asc', mode: 'natural' },
			])
		).toEqual([3, 1, 2, 4]);
	});

	test('normalizeViewState keeps sort modes, multi-level sorts and rules', () => {
		const normalized = normalizeViewState({
			sorts: [
				{ col: 0, direction: 'desc', mode: 'date' },
				{ col: 2, direction: 'asc', mode: 'numeric' },
			],
			rules: [
				{ id: 'r1', col: 0, operator: 'is', value: 'new', color: 'green', target: 'row' },
				{ id: 'bad', col: 0, operator: 'nope', value: 'x', color: 'green', target: 'row' },
			],
		});
		expect(normalized.sorts).toHaveLength(2);
		expect(normalized.sorts?.[0].mode).toBe('date');
		expect(normalized.rules).toHaveLength(1);
		expect(normalized.rules?.[0].value).toBe('new');
	});
});

describe('saved views and filter presets', () => {
	test('snapshotViewState captures settings and applySavedView restores them', () => {
		const state: any = {
			sorts: [{ col: 1, direction: 'asc', mode: 'text' }],
			filter: { query: 'new', col: 0 },
			rules: [{ id: 'r1', col: 0, operator: 'is', value: 'new', color: 'green', target: 'row' }],
			rowColors: { 2: 'blue' },
			hiddenRows: [3],
			pinnedColumns: [1],
			cleanView: true,
		};
		const snapshot = snapshotViewState(state, 'New Jobs');
		expect(snapshot.name).toBe('New Jobs');
		const target: any = {};
		applySavedView(target, snapshot);
		expect(target.sorts).toEqual(state.sorts);
		expect(target.filter).toEqual(state.filter);
		expect(target.rules).toEqual(state.rules);
		expect(target.rowColors).toEqual(state.rowColors);
		expect(target.hiddenRows).toEqual(state.hiddenRows);
		expect(target.cleanView).toBe(true);
		// snapshot must be independent of later mutations
		target.filter.query = 'changed';
		expect(snapshot.filter?.query).toBe('new');
	});

	test('normalizeViewState preserves saved views and filter presets', () => {
		const normalized = normalizeViewState({
			savedViews: [
				{ name: 'Applied', filter: { query: 'applied', col: 0 }, cleanView: false },
				{ filter: { query: 'bad' } },
			],
			filterPresets: [
				{ name: 'New', filter: { query: 'new', col: 0 } },
				{ name: 'Bad' },
			],
		});
		expect(normalized.savedViews).toHaveLength(1);
		expect(normalized.savedViews?.[0].name).toBe('Applied');
		expect(normalized.filterPresets).toHaveLength(2);
		expect(normalized.filterPresets?.[1].filter).toEqual({ query: '', col: null });
	});
});
