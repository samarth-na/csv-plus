# CSV Plus

CSV Plus is a fork of [CSV Lite](https://github.com/LIUBINfighter/csv-lite) by [Jay Bridge (LIUBINfighter)](https://github.com/LIUBINfighter), created for the Obsidian community plugin ecosystem. It keeps CSV Lite's table editor and adds view-only power tools for sorting, conditional colors, saved views, filtering, exporting, and Vim-style keyboard navigation.

Original project: https://github.com/LIUBINfighter/csv-lite
This fork: https://github.com/samarth-na/csv-plus
License: MIT (same as upstream; see [LICENSE](./LICENSE))

## Features

Everything below is **view-only**: your CSV file is never reordered, filtered, recolored, or stripped of hidden rows. The file is written only when you edit cells or explicitly add/delete/move rows and columns. Per-file view settings are saved in `.obsidian/plugins/csv-plus/data.json`.

### Customize popup
One **Customize** button in the toolbar opens a tabbed panel:

| Tab | What it does |
| --- | --- |
| **Sort** | Multi-column sort levels, each with its own column, Ascending/Descending, and comparison mode: Natural, Numeric, Text, or Date (including `DD/MM/YY`). Shift+click a column's ↕ button to add a sort level; sorted headers show `▲1`, `▲2` badges. |
| **Rules** | Conditional color rules such as `status is new → green row`. Operators: `is`, `is not`, `contains`, `does not contain`, `starts with`, `is empty`, `>`, `<`, `matches regex`. Target either the whole row or matching cells. 12 colors; each rule has a Delete button. Lower rules override higher ones; manual colors win over rules. |
| **Colors** | 12-color palette for the selected row or column (click a row number or column header first). Click an active swatch or the applied-color chip with `×` to remove a color, or clear all. |
| **Views** | Save, load, update, and delete named snapshots of your entire view (sorts, filter, rules, colors, hidden rows, pins, clean view). Also save named **filter presets** that appear as one-click chips below the filter bar. |
| **Export** | Copy the currently visible rows as TSV or a Markdown table, or write them to a new `.csv` file in the same folder. |

### Toolbar & table interactions
- **Filter bar**: type to filter rows across all columns or restrict to one column from the dropdown; `×` or `Esc` clears.
- **Hide rows**: hover a row number for the eye-off button, or right-click → "Hide this row". Use "Show hidden rows (N)" in the toolbar to restore them.
- **Clean view**: the eye icon in the view header hides all toolbars and editing controls; click it again to bring them back.
- **Row & column highlights**: clicking a row number or cell highlights the row; hovering a column header reveals hover-only sort and pin buttons.
- **Pinned lines**: pin rows or columns from the pin icons; pinned state is remembered per file.
- **Right-click menus**: row and column headers offer insert/delete/move, copy row as TSV, sorting, highlight colors, and hide row.

### Vim navigation & Visual mode
Toggle with the **Vim** toolbar button or the command palette command `CSV Plus: Toggle Vim navigation`. Works in normal and clean view.

| Mode | Keys |
| --- | --- |
| Normal | `h/j/k/l` or arrow keys to move, `0`/`$` first/last column, `gg`/`G` first/last visible row, `/` focus filter, `i` or `Enter` edit active cell, `Esc` from insert commits and returns to Normal |
| Visual | `v` rectangular cell selection, `V` full-row selection, `y` copy selection as TSV, `d` clear selected cells (undo with `Ctrl+Z`), `Esc` exit |
| Normal | `dd` delete the whole active row (undo with `Ctrl+Z`, redo with `Ctrl+Shift+Z`) |

The active cell has a blue outline; selected cells and rows are tinted. Navigation follows the current sort, filter, and hidden-row state.

## Install & build

Copy `main.js`, `styles.css`, and `manifest.json` into `<vault>/.obsidian/plugins/csv-plus/`, then enable **CSV Plus** under Obsidian's community plugins.

To build from source:

```bash
npm ci
npm run build   # typecheck + esbuild bundle -> main.js
npm test        # Jest unit tests
```

The plugin id is `csv-plus` (version `1.9.0`), kept separate from the community `csv-lite` id so official plugin updates cannot overwrite this fork.

## Credits

- **Original author**: Jay Bridge ([@LIUBINfighter](https://github.com/LIUBINfighter)) — [CSV Lite](https://github.com/LIUBINfighter/csv-lite), MIT License.
- **Fork maintainer**: [samarth-na](https://github.com/samarth-na) — CSV Plus additions and maintenance.
