# CSV Plus

**CSV Plus** is a fork of **[CSV Lite](https://github.com/LIUBINfighter/csv-lite)** by **[Jay Bridge (LIUBINfighter)](https://github.com/LIUBINfighter)**, released under the same [MIT License](./LICENSE). All original CSV viewing/editing functionality comes from CSV Lite; the additions below are fork enhancements.

> Original project: https://github.com/LIUBINfighter/csv-lite (author: Jay Bridge / LIUBINfighter, DOI: 10.5281/zenodo.18447042)
> This fork: https://github.com/samarth-na/csv-plus

## What CSV Plus adds

All enhancements are **view-only** — sorting, filtering, highlighting, hiding and saved views never rewrite your CSV file. The underlying file changes only when you explicitly edit cells or run row/column operations. View settings are stored per file in `.obsidian/plugins/csv-plus/data.json`.

### Customize popup (Sort / Rules / Colors / Views / Export)
A single **Customize** button in the toolbar opens a tabbed popup:

- **Sort** — multi-column sorting with per-level column, Ascending/Descending, and comparison mode (**Natural**, **Numeric**, **Text**, **Date** including `DD/MM/YY`). Shift+click a column header's sort button to add a sort level; active sort indicators show `▲1`, `▲2`, etc.
- **Rules** — conditional color rules, e.g. `status is new → green row`. Operators: `is`, `is not`, `contains`, `does not contain`, `starts with`, `is empty`, `>`, `<`, `matches regex`; apply to the **whole row** or **matching cells**; 12 colors; delete any rule. Later rules override earlier ones; manual colors take precedence.
- **Colors** — 12-color palette (blue, green, amber, red, purple, cyan, teal, pink, orange, lime, indigo, gray) for the selected row or column; click an active swatch or the applied-color chip to remove it, or clear all colors.
- **Views** — save/load/update/delete named snapshots of sort, filter, rules, colors, hidden rows, pinned lines and clean view; plus **filter presets** with one-click chips under the filter bar.
- **Export** — copy visible (sorted/filtered) rows as **TSV** or a **Markdown table**, or export them to a new `.csv` file in the same folder.

### Other additions
- **Filter bar** — free-text filter across all columns or a single selected column.
- **Row hiding** — hover a row number for the eye-off button (or right-click → "Hide this row"); restore via "Show hidden rows (N)".
- **Clean view** — eye toggle in the view header hides all editing chrome for a clean read of the CSV.
- **Pinned lines & active row highlight** — pinned rows/columns are remembered per file; the active/selected row is highlighted.
- **Vim navigation & Visual mode** — toggle via the `Vim` toolbar button or command palette **`CSV Plus: Toggle Vim navigation`**:
  - Normal: `h/j/k/l` or arrows, `0`/`$` first/last column, `gg`/`G` first/last visible row, `i`/`Enter` edit cell, `/` focus filter, `Esc` from insert commits and returns to normal.
  - Visual: `v` rectangular cell selection, `V` full-row selection, `y` yank as TSV, `d` clear selected cells (undoable), `Esc` exit.
- **Hover-only column sort button** — column header sort arrows appear on hover; active sort indicators stay visible.
- **Plugin id `csv-plus` (v1.9.0)** — separate from community `csv-lite` so Obsidian plugin updates cannot overwrite this fork.

### Build from source
```bash
npm ci
npm run build   # tsc + esbuild -> main.js
npm test        # jest
```
Copy `main.js`, `styles.css`, and `manifest.json` to `<vault>/.obsidian/plugins/csv-plus/`, then enable **CSV Plus** in Obsidian settings.

## Credits

CSV Plus is built directly on [CSV Lite](https://github.com/LIUBINfighter/csv-lite), created by **Jay Bridge ([@LIUBINfighter](https://github.com/LIUBINfighter))**, licensed under the MIT License. Original README and upstream documentation follow below.

---

[中文版本 Readme](./README_zh.md)

[![DOI](https://zenodo.org/badge/953422745.svg)](https://doi.org/10.5281/zenodo.18447042) ![Obsidian Download](https://img.shields.io/badge/dynamic/json?logo=obsidian&color=%23483699&label=Downloads&query=$%5B%22csv-lite%22%5D.downloads&url=https%3A%2F%2Fraw.githubusercontent.com%2Fobsidianmd%2Fobsidian-releases%2Fmaster%2Fcommunity-plugin-stats.json) ![Total Downloads](https://img.shields.io/github/downloads/LIUBINfighter/csv-lite/total?style=flat&label=Total%20Downloads) ![GitHub Issues](https://img.shields.io/github/issues/LIUBINfighter/csv-lite?style=flat&label=Issues) ![GitHub Last Commit](https://img.shields.io/github/last-commit/LIUBINfighter/csv-lite?style=flat&label=Last%20Commit)


<!-- ![image](https://github.com/user-attachments/assets/6d956e79-4be7-4172-92e2-6f14ddba0dda) -->

<!-- ![test-sample](./asssets/test-sample.png) -->
<!-- ![v1.0.2 support searching](./asssets/searching.png) -->

![v1.1.0](./asssets/1.1.0-action-menu.png)

## Introduction

Keep your mind on track! Don't waste time creating fancy tables.

A plugin designed to view and edit `CSV files` directly within Obsidian.

-   **View** CSV files in a clean, readable table.
-   **Search** the entire file to quickly find data (`esc` to clean).
-   **Navigate** easily with numbered rows and columns.
-   **Pin** the selected column so it's always visible.
-   **Toggle** between the table view and raw source-mode.
-   **Edit** cells directly by clicking and typing.
-   **Manage** rows and columns (add, delete, move) with a simple right-click on the header.
-   **Create** new CSV files: use the command palette or right-click in the File Explorer to quickly create a new `.csv` file. A unique name like `new.csv` or `new-1.csv` will be generated automatically.
- **Switch Delimiter Non‑Destructively**: Auto‑detects the file delimiter (comma, semicolon, tab, etc.). Changing the delimiter in the toolbar only re-parses the view; it does NOT rewrite your file. Your original delimiter is preserved when saving edits.
- **Clickable URLs**: Plain-text URLs and Markdown-style links (`[text](url)`) in cells are automatically detected and rendered as clickable links. Click a link to open it in your browser, or click the edit button (✎) to edit the cell content.
- **First Row as Header**: Toggle "Header Row" in the toolbar to show the first row as column headers (like Sheets). The choice is remembered per file, only affects the view, and never rewrites your file. Double-click a header to rename it in place.

I have a plan to design my own database using json and csv only. If you have fancy idea about tables or csv, please feel free to issue (I will consider it in csv-lite or my new plugin) or search it in community. <!-- For in-markdown edit, I recommend `anyblock` with a much more complex syntax. -->

## Why Another CSV Plugin?

There are so many CSV plugins. Why choose this one?

Because it is designed to be simple and straightforward. It also keeps up with the latest Obsidian API and typings. No fancy features—just open and edit.

## Philosophy

- No fancy UI, SAY NO TO
        - modals
        - sidebar
        - settingTab <!-- - Readme. Actually it's important to update readme, I hope you won't notice this line QAQ [#33](https://github.com/LIUBINfighter/csv-lite/issues/33) -->
        - other online docs & tutorials
- All functions of the ui components above will be covered in a single File view.
- All in TextFileView/workspace.
- No more pollution to your vault, all metadata store in `./.obsidian/plugins/csv` in json format. (Currently no `data.json`)
- Every function must be completed within 3 steps:
    0. Locate it visually
    1. Click/Hotkey
    2. Input (if needed)
    3. Confirm/Leave
- The interface should remain minimal yet functional.
- Users shouldn't need to leave their workflow environment.
- CSV manipulation should be as natural as text editing.

## Purpose

This plugin enhances Obsidian's functionality by allowing users to work with CSV (Comma-Separated Values) files seamlessly within their vault, eliminating the need to switch between different applications for CSV handling.

### Delimiter Handling Philosophy

Team repositories or shared datasets often mix delimiter styles (`,` `;` `\t`). For safety:

1. The plugin auto-detects the delimiter when opening a file.
2. The dropdown ("Auto, , ;") lets you temporarily re-interpret the file without changing it on disk.
3. Saving edits (cell changes, row/column operations) writes the file back using the ORIGINAL detected delimiter, not the one you temporarily selected—unless the file already used that delimiter.
4. This prevents accidental mass diffs in version control or breaking pipelines that assume a specific separator.

If you ever need an explicit “convert delimiter” feature, open an issue—we’ll gate it behind a confirmation instead of doing it silently.

## Getting Started

Install the plugin through Obsidian's community plugins section and start viewing your CSV files directly in your notes.

## Trouble Shooting

You can [issue here](https://github.com/LIUBINfighter/csv-lite/issues/new).

> if you encounter any problems exactly with csv, download `test/test-sample.csv` to see what's different from the test csv file. Issue with an screenshot will help us fix it faster.
