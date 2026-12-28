export const enUS = {
  buttons: {
    undo: 'Undo',
    redo: 'Redo',
    addRow: 'Add row',
    deleteRow: 'Delete row',
    addColumn: 'Add column',
    deleteColumn: 'Delete column',
    resetColumnWidth: 'Reset column width',
    sourceMode: 'Source Mode',
    tableMode: 'Table Mode',
    toggleHeaderRow: 'Header Row',
    toggleHeaderRowOn: 'Treat the first row as a header',
    toggleHeaderRowOff: 'Stop treating the first row as a header',
    sortColumn: 'Sort column (Shift+click: add sort level)',
    sortCycle: 'Sort ascending / descending / original',
    filterPlaceholder: 'Filter rows...',
    filterAllColumns: 'All columns',
    clearFilter: 'Clear filter',
    cleanViewOn: 'Exit clean view (show editing controls)',
    cleanViewOff: 'Clean view (hide editing controls)',
    showHiddenRows: 'Show hidden rows ({count})',
    colorPalette: 'Colors',
    selectedRow: 'Selected row {row}',
    selectedColumn: 'Selected column {col}',
    noSelection: 'Select a row number or column header first',
    appliedColors: 'Applied colors',
    clearAllColors: 'Clear all colors',
    removeColor: 'Remove {color}',
    customize: 'Customize',
    delete: 'Delete',
    rules: 'Rules',
    rulesHint: 'Conditional colors (top to bottom, lower rules override)',
    anyColumn: 'Any column',
    addRule: 'Add rule',
    noRules: 'No conditional color rules yet',
    targetRow: 'Whole row',
    targetCell: 'Matching cell',
    sortCustom: 'Sort',
    sortAddLevel: 'Add sort level',
    sortClear: 'Clear sort',
    sortModeNatural: 'Natural',
    sortModeNumeric: 'Numeric',
    sortModeText: 'Text',
    sortModeDate: 'Date'
  },
  operators: {
    is: 'is',
    isNot: 'is not',
    contains: 'contains',
    notContains: 'does not contain',
    startsWith: 'starts with',
    isEmpty: 'is empty',
    gt: '>',
    lt: '<',
    regex: 'matches regex'
  },
  colors: {
    blue: 'Highlight blue',
    green: 'Highlight green',
    amber: 'Highlight amber',
    red: 'Highlight red',
    purple: 'Highlight purple',
    cyan: 'Highlight cyan',
    teal: 'Highlight teal',
    pink: 'Highlight pink',
    orange: 'Highlight orange',
    lime: 'Highlight lime',
    indigo: 'Highlight indigo',
    gray: 'Highlight gray'
  },
  editBar: {
    placeholder: 'Edit selected cell...'
  },
  csv: {
    error: 'Error',
    parsingFailed: 'Failed to parse CSV. Please check file format.',
    parseWarning: 'CSV parse warning:'
  },
  settings: {
    fieldSeparator: 'Field Separator',
    fieldSeparatorDesc: 'The character used to separate fields (e.g., comma, semicolon, tab)',
    quoteChar: 'Quote Character',
    quoteCharDesc: 'Character used to enclose fields containing special characters'
  },
  search: {
    placeholder: 'Search table content...',
    noResults: 'No matching results found',
    moreResults: '{count} more results...',
    rowColumn: 'Row {row}, Column {col}'
  },
  table: {
    headerRow: 'Header Row',
    dataRow: 'Data Row'
  },
  contextMenu: {
    insertRowAbove: 'Insert row above',
    insertRowBelow: 'Insert row below',
    deleteRow: 'Delete this row',
    moveRowUp: 'Move row up',
    moveRowDown: 'Move row down',
    insertColLeft: 'Insert column left',
    insertColRight: 'Insert column right',
    deleteCol: 'Delete this column',
    moveColLeft: 'Move column left',
    moveColRight: 'Move column right',
    createNewCsv: 'Create new CSV file',
    copyRow: 'Copy row as TSV',
    sortAsc: 'Sort A → Z (ascending)',
    sortDesc: 'Sort Z → A (descending)',
    clearSort: 'Clear sort',
    clearHighlight: 'Clear highlight',
    hideRow: 'Hide this row'
  }
  ,
  commands: {
    createNewCsv: 'Create new CSV file',
    fileExists: 'File already exists'
  },
  tableMessages: {
    atLeastOneRow: 'At least one row must remain',
    atLeastOneColumn: 'At least one column must remain'
  }
  ,
  notifications: {
    undo: 'Undid last action',
    noMoreUndo: 'There is nothing more to undo',
    redo: 'Redid action',
    noMoreRedo: 'There is nothing more to redo',
    virtualDisabledBySticky: 'Rows are pinned, so row virtualization is disabled for this file — large files may become slow. Unpin rows to re-enable it.',
    headerRowProtected: 'The header row cannot be moved, deleted or overwritten.'
  }
};
