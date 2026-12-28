/**
 * View-only table enhancements: sorting, filtering and highlight colors.
 *
 * Everything here works on *indices into the original tableData*, so the file
 * on disk is never reordered or rewritten by sorting/filtering/coloring.
 */

export type SortDirection = "asc" | "desc";

export interface SortState {
	col: number;
	direction: SortDirection;
}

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

export interface FileViewState {
	sort?: SortState | null;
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
}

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

/**
 * Returns the original row indices to display, in display order.
 * Rows before `startRow` (the first-row-as-header row) are never sorted or filtered.
 */
export function getDisplayRows(
	tableData: string[][],
	startRow: number,
	sort?: SortState | null,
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

	if (sort && sort.col >= 0) {
		const col = sort.col;
		const factor = sort.direction === "desc" ? -1 : 1;
		// Array.prototype.sort is stable, so ties keep their original order.
		indices.sort((a, b) => {
			const cmp = compareCells(tableData[a]?.[col] ?? "", tableData[b]?.[col] ?? "");
			return cmp !== 0 ? cmp * factor : a - b;
		});
	}

	return indices;
}

/** Compact storage representation for data.json (JSON object keys are strings). */
export function normalizeViewState(raw: unknown): FileViewState {
	if (!raw || typeof raw !== "object") return {};
	const state = raw as Record<string, unknown>;
	const result: FileViewState = {};

	if (
		state.sort &&
		typeof state.sort === "object" &&
		typeof (state.sort as Record<string, unknown>).col === "number" &&
		((state.sort as Record<string, unknown>).direction === "asc" ||
			(state.sort as Record<string, unknown>).direction === "desc")
	) {
		result.sort = state.sort as SortState;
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
	return result;
}
