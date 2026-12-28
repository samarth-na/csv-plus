/**
 * View-only table enhancements: sorting, filtering and highlight colors.
 *
 * Everything here works on *indices into the original tableData*, so the file
 * on disk is never reordered or rewritten by sorting/filtering/coloring.
 */

export type SortDirection = "asc" | "desc";

export type SortMode = "natural" | "numeric" | "text" | "date";

export const SORT_MODES: SortMode[] = ["natural", "numeric", "text", "date"];

export interface SortState {
	col: number;
	direction: SortDirection;
	mode?: SortMode;
}

/** One level of a multi-column sort. */
export type SortLevel = SortState;

export interface FilterState {
	query: string;
	/** null = search all columns; otherwise restrict to this column index */
	col: number | null;
}

export type HighlightColor =
	| "blue"
	| "green"
	| "amber"
	| "red"
	| "purple"
	| "cyan"
	| "teal"
	| "pink"
	| "orange"
	| "lime"
	| "indigo"
	| "gray";

export const HIGHLIGHT_COLORS: HighlightColor[] = [
	"blue",
	"green",
	"amber",
	"red",
	"purple",
	"cyan",
	"teal",
	"pink",
	"orange",
	"lime",
	"indigo",
	"gray",
];

export type ColorRuleOperator =
	| "is"
	| "isNot"
	| "contains"
	| "notContains"
	| "startsWith"
	| "isEmpty"
	| "gt"
	| "lt"
	| "regex";

export type ColorRuleTarget = "row" | "cell";

export interface ColorRule {
	id: string;
	/** -1 = any column */
	col: number;
	operator: ColorRuleOperator;
	value: string;
	color: HighlightColor;
	target: ColorRuleTarget;
}

export interface FileViewState {
	/** Legacy single sort (still honored for saved data); use `sorts` for multi-level. */
	sort?: SortState | null;
	sorts?: SortLevel[];
	filter?: FilterState;
	/** original row index -> color */
	rowColors?: Record<number, HighlightColor>;
	/** original column index -> color */
	colColors?: Record<number, HighlightColor>;
	/** pinned rows/columns are persisted alongside the rest of the view state */
	pinnedRows?: number[];
	pinnedColumns?: number[];
	/** original row indices hidden from the view (never deleted from the file) */
	hiddenRows?: number[];
	/** hide all editing controls for a clean read-only view */
	cleanView?: boolean;
	/** conditional color rules (e.g. "where status is new -> green row") */
	rules?: ColorRule[];
	/** named snapshots of all view settings for one-click restore */
	savedViews?: SavedView[];
	/** named filter shortcuts for the filter bar */
	filterPresets?: FilterPreset[];
}

export interface SavedView {
	name: string;
	sort?: SortState | null;
	sorts?: SortLevel[];
	filter?: FilterState;
	rules?: ColorRule[];
	rowColors?: Record<number, HighlightColor>;
	colColors?: Record<number, HighlightColor>;
	hiddenRows?: number[];
	pinnedRows?: number[];
	pinnedColumns?: number[];
	cleanView?: boolean;
}

export interface FilterPreset {
	name: string;
	filter: FilterState;
}

/** Capture the view-relevant parts of a FileViewState under a name. */
export function snapshotViewState(state: FileViewState, name: string): SavedView {
	return {
		name,
		sort: state.sort ? { ...state.sort } : null,
		sorts: state.sorts?.map((s) => ({ ...s })),
		filter: state.filter ? { ...state.filter } : undefined,
		rules: state.rules?.map((r) => ({ ...r })),
		rowColors: state.rowColors ? { ...state.rowColors } : undefined,
		colColors: state.colColors ? { ...state.colColors } : undefined,
		hiddenRows: state.hiddenRows ? [...state.hiddenRows] : undefined,
		pinnedRows: state.pinnedRows ? [...state.pinnedRows] : undefined,
		pinnedColumns: state.pinnedColumns ? [...state.pinnedColumns] : undefined,
		cleanView: state.cleanView,
	};
}

/** Restore a saved snapshot into a mutable FileViewState. */
export function applySavedView(state: FileViewState, saved: SavedView): void {
	state.sort = saved.sort ? { ...saved.sort } : null;
	state.sorts = saved.sorts?.map((s) => ({ ...s }));
	state.filter = saved.filter ? { ...saved.filter } : undefined;
	state.rules = saved.rules?.map((r) => ({ ...r }));
	state.rowColors = saved.rowColors ? { ...saved.rowColors } : undefined;
	state.colColors = saved.colColors ? { ...saved.colColors } : undefined;
	state.hiddenRows = saved.hiddenRows ? [...saved.hiddenRows] : undefined;
	state.pinnedRows = saved.pinnedRows ? [...saved.pinnedRows] : undefined;
	state.pinnedColumns = saved.pinnedColumns ? [...saved.pinnedColumns] : undefined;
	state.cleanView = saved.cleanView;
}

export const COLOR_RULE_OPERATORS: ColorRuleOperator[] = [
	"is",
	"isNot",
	"contains",
	"notContains",
	"startsWith",
	"isEmpty",
	"gt",
	"lt",
	"regex",
];

/** Case-insensitive natural comparison: numeric values compare as numbers. */
export function compareCells(a: string, b: string): number {
	const left = a.trim();
	const right = b.trim();
	if (left !== "" && right !== "") {
		const numLeft = Number(left);
		const numRight = Number(right);
		if (!Number.isNaN(numLeft) && !Number.isNaN(numRight)) {
			return numLeft - numRight;
		}
	}
	return left.localeCompare(right, undefined, { numeric: true, sensitivity: "base" });
}

/** Parse a numeric cell (strips thousands separators, %, currency symbols). */
function parseNumericCell(cell: string): number | null {
	const cleaned = (cell ?? "").trim().replace(/[,\s$€£%]/g, "");
	if (cleaned === "") return null;
	const n = Number(cleaned);
	return Number.isNaN(n) ? null : n;
}

/** Parse common date formats including DD/MM/YY used in job trackers. */
function parseDateCell(cell: string): number | null {
	const s = (cell ?? "").trim();
	if (!s) return null;
	const dmy = s.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{2,4})$/);
	if (dmy) {
		let year = Number(dmy[3]);
		if (year < 100) year += 2000;
		const ts = new Date(year, Number(dmy[2]) - 1, Number(dmy[1])).getTime();
		if (!Number.isNaN(ts)) return ts;
	}
	const ts = Date.parse(s);
	return Number.isNaN(ts) ? null : ts;
}

/** Compare two cells according to the requested sort mode; empty/invalid values sort last. */
export function compareByMode(a: string, b: string, mode: SortMode = "natural"): number {
	switch (mode) {
		case "numeric": {
			const na = parseNumericCell(a);
			const nb = parseNumericCell(b);
			if (na === null && nb === null) return compareCells(a, b);
			if (na === null) return 1;
			if (nb === null) return -1;
			return na - nb;
		}
		case "text":
			return (a ?? "").localeCompare(b ?? "", undefined, { sensitivity: "base" });
		case "date": {
			const da = parseDateCell(a);
			const db = parseDateCell(b);
			if (da === null && db === null) return compareCells(a, b);
			if (da === null) return 1;
			if (db === null) return -1;
			return da - db;
		}
		case "natural":
		default:
			return compareCells(a, b);
	}
}

/** Normalize legacy single `sort` and new `sorts` into a list of sort levels. */
export function toSortLevels(sort?: SortState | SortLevel[] | null): SortLevel[] {
	if (!sort) return [];
	if (Array.isArray(sort)) return sort.filter((s) => s && s.col >= 0);
	return sort.col >= 0 ? [sort] : [];
}

/**
 * Returns the original row indices to display, in display order.
 * Rows before `startRow` (the first-row-as-header row) are never sorted or filtered.
 */
export function getDisplayRows(
	tableData: string[][],
	startRow: number,
	sort?: SortState | SortLevel[] | null,
	filter?: FilterState | null,
	hiddenRows?: number[] | Set<number>
): number[] {
	const start = Math.max(0, startRow);
	const query = filter?.query?.trim().toLowerCase() || "";
	const hidden = hiddenRows instanceof Set ? hiddenRows : new Set(hiddenRows ?? []);
	const indices: number[] = [];

	for (let i = start; i < tableData.length; i++) {
		if (hidden.has(i)) continue;
		const row = tableData[i] || [];
		if (query) {
			const cells =
				filter?.col !== null && filter?.col !== undefined
					? [row[filter.col] ?? ""]
					: row;
			const matched = cells.some((cell) =>
				String(cell ?? "").toLowerCase().includes(query)
			);
			if (!matched) continue;
		}
		indices.push(i);
	}

	const levels = toSortLevels(sort);
	if (levels.length > 0) {
		// Array.prototype.sort is stable; ties across all levels keep original order.
		indices.sort((a, b) => {
			for (const level of levels) {
				const cmp = compareByMode(
					tableData[a]?.[level.col] ?? "",
					tableData[b]?.[level.col] ?? "",
					level.mode ?? "natural"
				);
				if (cmp !== 0) return cmp * (level.direction === "desc" ? -1 : 1);
			}
			return a - b;
		});
	}

	return indices;
}

/** Evaluate a single condition against a cell value. */
export function matchesRule(cell: string, operator: ColorRuleOperator, value: string): boolean {
	const left = (cell ?? "").trim();
	const right = (value ?? "").trim();
	const lowerLeft = left.toLowerCase();
	const lowerRight = right.toLowerCase();
	switch (operator) {
		case "is":
			return lowerLeft === lowerRight;
		case "isNot":
			return lowerLeft !== lowerRight;
		case "contains":
			return lowerLeft.includes(lowerRight);
		case "notContains":
			return !lowerLeft.includes(lowerRight);
		case "startsWith":
			return lowerLeft.startsWith(lowerRight);
		case "isEmpty":
			return left === "";
		case "gt":
		case "lt": {
			if (left === "" || right === "") return false;
			const a = Number(left);
			const b = Number(right);
			if (Number.isNaN(a) || Number.isNaN(b)) return false;
			return operator === "gt" ? a > b : a < b;
		}
		case "regex": {
			if (!right) return false;
			try {
				return new RegExp(value, "i").test(cell ?? "");
			} catch {
				return false;
			}
		}
	}
}

/**
 * Apply conditional color rules top-to-bottom; later rules override earlier ones.
 * Rules never modify tableData, and manual row/column colors are applied on top.
 */
export function evaluateRules(
	tableData: string[][],
	startRow: number,
	rules: ColorRule[]
): {
	rowColors: Record<number, HighlightColor>;
	cellColors: Record<number, Record<number, HighlightColor>>;
} {
	const rowColors: Record<number, HighlightColor> = {};
	const cellColors: Record<number, Record<number, HighlightColor>> = {};
	const start = Math.max(0, startRow);

	for (const rule of rules) {
		for (let i = start; i < tableData.length; i++) {
			const row = tableData[i] || [];
			if (rule.col === -1) {
				const matchedCols: number[] = [];
				for (let j = 0; j < row.length; j++) {
					if (matchesRule(row[j], rule.operator, rule.value)) matchedCols.push(j);
				}
				if (matchedCols.length === 0) continue;
				if (rule.target === "row") {
					rowColors[i] = rule.color;
				} else {
					for (const j of matchedCols) {
						(cellColors[i] ??= {})[j] = rule.color;
					}
				}
			} else {
				if (!matchesRule(row[rule.col] ?? "", rule.operator, rule.value)) continue;
				if (rule.target === "row") {
					rowColors[i] = rule.color;
				} else {
					(cellColors[i] ??= {})[rule.col] = rule.color;
				}
			}
		}
	}
	return { rowColors, cellColors };
}

/** Compact storage representation for data.json (JSON object keys are strings). */
export function normalizeViewState(raw: unknown): FileViewState {
	if (!raw || typeof raw !== "object") return {};
	const state = raw as Record<string, unknown>;
	const result: FileViewState = {};

	const normalizeSort = (raw: unknown): SortLevel | null => {
		if (!raw || typeof raw !== "object") return null;
		const s = raw as Record<string, unknown>;
		if (
			typeof s.col !== "number" ||
			(s.direction !== "asc" && s.direction !== "desc")
		) return null;
		return {
			col: s.col,
			direction: s.direction,
			mode: SORT_MODES.includes(s.mode as SortMode) ? (s.mode as SortMode) : "natural",
		};
	};
	const single = normalizeSort(state.sort);
	if (single) result.sort = single;
	if (Array.isArray(state.sorts)) {
		const levels = state.sorts.map(normalizeSort).filter((s): s is SortLevel => !!s);
		if (levels.length) result.sorts = levels;
	}
	if (state.filter && typeof state.filter === "object") {
		const f = state.filter as Record<string, unknown>;
		result.filter = {
			query: typeof f.query === "string" ? f.query : "",
			col: typeof f.col === "number" ? f.col : null,
		};
	}
	for (const key of ["rowColors", "colColors"] as const) {
		const map = state[key];
		if (map && typeof map === "object") {
			const normalized: Record<number, HighlightColor> = {};
			for (const [index, color] of Object.entries(map as Record<string, unknown>)) {
				const num = Number(index);
				if (!Number.isNaN(num) && HIGHLIGHT_COLORS.includes(color as HighlightColor)) {
					normalized[num] = color as HighlightColor;
				}
			}
			result[key] = normalized;
		}
	}
	if (Array.isArray(state.pinnedRows)) {
		result.pinnedRows = state.pinnedRows.filter((n): n is number => typeof n === "number");
	}
	if (Array.isArray(state.pinnedColumns)) {
		result.pinnedColumns = state.pinnedColumns.filter((n): n is number => typeof n === "number");
	}
	if (Array.isArray(state.hiddenRows)) {
		result.hiddenRows = state.hiddenRows.filter((n): n is number => typeof n === "number");
	}
	if (typeof state.cleanView === "boolean") {
		result.cleanView = state.cleanView;
	}
	if (Array.isArray(state.rules)) {
		result.rules = state.rules
			.filter((r): r is Record<string, unknown> => !!r && typeof r === "object")
			.filter(
				(r) =>
					typeof r.col === "number" &&
					COLOR_RULE_OPERATORS.includes(r.operator as ColorRuleOperator) &&
					HIGHLIGHT_COLORS.includes(r.color as HighlightColor) &&
					(r.target === "row" || r.target === "cell")
			)
			.map((r, idx) => ({
				id: typeof r.id === "string" ? r.id : `rule-${idx}`,
				col: r.col as number,
				operator: r.operator as ColorRuleOperator,
				value: typeof r.value === "string" ? r.value : "",
				color: r.color as HighlightColor,
				target: r.target as ColorRuleTarget,
			}));
	}
	if (Array.isArray(state.savedViews)) {
		result.savedViews = state.savedViews
			.filter((v): v is Record<string, unknown> => !!v && typeof v === "object" && typeof v.name === "string")
			.map((v) => ({
				...normalizeViewState(v),
				name: v.name as string,
			}));
	}
	if (Array.isArray(state.filterPresets)) {
		result.filterPresets = state.filterPresets
			.filter((p): p is Record<string, unknown> => !!p && typeof p === "object" && typeof p.name === "string")
			.map((p) => ({
				name: p.name as string,
				filter: {
					query: typeof (p.filter as Record<string, unknown> | undefined)?.query === "string"
						? ((p.filter as Record<string, unknown>).query as string)
						: "",
					col: typeof (p.filter as Record<string, unknown> | undefined)?.col === "number"
						? ((p.filter as Record<string, unknown>).col as number)
						: null,
				},
			}));
	}
	return result;
}
