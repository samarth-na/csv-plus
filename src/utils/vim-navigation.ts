/**
 * Vim-style navigation and visual selection for the CSV table view.
 *
 * Coordinates are *display* positions: `row` indexes into the ordered list of
 * visible rows (after sort/filter/hide), `col` is the original column index.
 * Pure functions here are unit-tested independently of the DOM.
 */

export type VimMode = "normal" | "visual" | "visual-line";

export interface VimPos {
	row: number;
	col: number;
}

export interface VimSelection {
	mode: VimMode;
	anchor: VimPos;
	cursor: VimPos;
}

export interface VisualRange {
	startRow: number;
	endRow: number;
	startCol: number;
	endCol: number;
}

const clamp = (n: number, min: number, max: number) => Math.min(Math.max(n, min), max);

/** Move a vim cursor in display coordinates; returns null for non-movement keys. */
export function moveVimCursor(
	pos: VimPos,
	key: string,
	rowCount: number,
	colCount: number
): VimPos | null {
	if (rowCount <= 0 || colCount <= 0) return null;
	switch (key) {
		case "h":
		case "ArrowLeft":
			return { ...pos, col: clamp(pos.col - 1, 0, colCount - 1) };
		case "l":
		case "ArrowRight":
			return { ...pos, col: clamp(pos.col + 1, 0, colCount - 1) };
		case "k":
		case "ArrowUp":
			return { ...pos, row: clamp(pos.row - 1, 0, rowCount - 1) };
		case "j":
		case "ArrowDown":
			return { ...pos, row: clamp(pos.row + 1, 0, rowCount - 1) };
		case "0":
			return { ...pos, col: 0 };
		case "$":
			return { ...pos, col: colCount - 1 };
		case "gg":
			return { ...pos, row: 0 };
		case "G":
			return { ...pos, row: rowCount - 1 };
		default:
			return null;
	}
}

/** Rectangular range of display positions covered by a visual selection. */
export function getVisualRange(sel: VimSelection): VisualRange | null {
	if (sel.mode === "normal") return null;
	return {
		startRow: Math.min(sel.anchor.row, sel.cursor.row),
		endRow: Math.max(sel.anchor.row, sel.cursor.row),
		startCol: sel.mode === "visual-line" ? 0 : Math.min(sel.anchor.col, sel.cursor.col),
		endCol: sel.mode === "visual-line" ? Number.MAX_SAFE_INTEGER : Math.max(sel.anchor.col, sel.cursor.col),
	};
}

/** Original `row:col` keys of every cell covered by the visual selection. */
export function getSelectedCellKeys(
	sel: VimSelection,
	displayRows: number[],
	colCount: number
): Set<string> {
	const keys = new Set<string>();
	const range = getVisualRange(sel);
	if (!range) return keys;
	for (let r = range.startRow; r <= range.endRow && r < displayRows.length; r++) {
		const origRow = displayRows[r];
		const endCol = Math.min(range.endCol, colCount - 1);
		for (let c = range.startCol; c <= endCol; c++) keys.add(`${origRow}:${c}`);
	}
	return keys;
}

/** Copy the visual selection as TSV rows (rectangle for `v`, full rows for `V`). */
export function extractSelectionTsv(
	tableData: string[][],
	sel: VimSelection,
	displayRows: number[],
	colCount: number
): string {
	const range = getVisualRange(sel);
	if (!range) return "";
	const lines: string[] = [];
	for (let r = range.startRow; r <= range.endRow && r < displayRows.length; r++) {
		const row = tableData[displayRows[r]] || [];
		const endCol = Math.min(range.endCol, colCount - 1);
		const cols: string[] = [];
		for (let c = range.startCol; c <= endCol; c++) cols.push(row[c] ?? "");
		lines.push(cols.join("\t"));
	}
	return lines.join("\n");
}
