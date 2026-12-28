export const zhCN = {
  buttons: {
    undo: '撤销',
    redo: '重做',
    addRow: '添加行',
    deleteRow: '删除行',
    addColumn: '添加列',
    deleteColumn: '删除列',
    resetColumnWidth: '重置列宽',
    sourceMode: '源码模式',
    tableMode: '表格模式',
    insertRowBefore: '上方插入行',
    insertRowAfter: '下方插入行',
    toggleHeaderRow: '首行为表头',
    toggleHeaderRowOn: '将首行作为表头显示',
    toggleHeaderRowOff: '取消首行表头',
    sortColumn: '排序列',
    sortCycle: '升序 / 降序 / 恢复原序',
    filterPlaceholder: '筛选行...',
    filterAllColumns: '所有列',
    clearFilter: '清除筛选',
    cleanViewOn: '退出纯净视图（显示编辑控件）',
    cleanViewOff: '纯净视图（隐藏编辑控件）',
    showHiddenRows: '显示隐藏行（{count}）',
    colorPalette: '颜色',
    selectedRow: '已选行 {row}',
    selectedColumn: '已选列 {col}',
    noSelection: '请先点击行号或列头',
    appliedColors: '已应用的颜色',
    clearAllColors: '清除所有颜色',
    removeColor: '移除{color}',
    customize: '自定义',
    delete: '删除',
    rules: '规则',
    rulesHint: '条件着色（从上到下，下方规则覆盖上方）',
    anyColumn: '任意列',
    addRule: '添加规则',
    noRules: '暂无条件着色规则',
    targetRow: '整行',
    targetCell: '匹配单元格',
    sortCustom: '排序',
    sortAddLevel: '添加排序层级',
    sortClear: '清除排序',
    sortModeNatural: '自然',
    sortModeNumeric: '数值',
    sortModeText: '文本',
    sortModeDate: '日期'
  },
  operators: {
    is: '等于',
    isNot: '不等于',
    contains: '包含',
    notContains: '不包含',
    startsWith: '开头为',
    isEmpty: '为空',
    gt: '>',
    lt: '<',
    regex: '匹配正则'
  },
  colors: {
    blue: '高亮蓝色',
    green: '高亮绿色',
    amber: '高亮琥珀色',
    red: '高亮红色',
    purple: '高亮紫色',
    cyan: '高亮青色',
    teal: '高亮蓝绿色',
    pink: '高亮粉色',
    orange: '高亮橙色',
    lime: '高亮浅绿色',
    indigo: '高亮靛蓝色',
    gray: '高亮灰色'
  },
  editBar: {
    placeholder: '编辑选中单元格...'
  },
  csv: {
    error: '错误',
    parsingFailed: 'CSV解析失败，请检查文件格式',
    parseWarning: 'CSV解析提示:'
  },
  settings: {
    fieldSeparator: '字段分隔符',
    fieldSeparatorDesc: '用于分隔字段的字符（例如：逗号、分号、制表符）',
    quoteChar: '引号字符',
    quoteCharDesc: '用于包围含有特殊字符的字段'
  },
  search: {
    placeholder: '搜索表格内容...',
    noResults: '未找到匹配结果',
    moreResults: '还有 {count} 个结果...',
    rowColumn: '第{row}行，第{col}列'
  },
  table: {
    headerRow: '表头行',
    dataRow: '数据行'
  },
  contextMenu: {
    insertRowAbove: '上方插入行',
    insertRowBelow: '下方插入行',
    deleteRow: '删除本行',
    moveRowUp: '向上移动一行',
    moveRowDown: '向下移动一行',
    insertColLeft: '左侧插入列',
    insertColRight: '右侧插入列',
    deleteCol: '删除本列',
    moveColLeft: '向左移动一列',
    moveColRight: '向右移动一列',
    createNewCsv: '创建新 CSV 文件',
    copyRow: '复制本行为 TSV',
    sortAsc: '升序排序 (A → Z)',
    sortDesc: '降序排序 (Z → A)',
    clearSort: '清除排序',
    clearHighlight: '清除高亮',
    hideRow: '隐藏本行'
  }
  ,
  commands: {
    createNewCsv: '创建新 CSV 文件',
    fileExists: '文件已存在'
  },
  tableMessages: {
    atLeastOneRow: '至少需要保留一行',
    atLeastOneColumn: '至少需要保留一列'
  }
  ,
  notifications: {
    undo: '已撤销上一步操作',
    noMoreUndo: '没有更多可撤销的操作',
    redo: '已重做操作',
    noMoreRedo: '没有更多可重做的操作',
    virtualDisabledBySticky: '已固定行，因此对该文件关闭了行虚拟化，大文件可能变慢。取消固定行即可恢复。',
    headerRowProtected: '表头行不能被移动、删除或覆盖。'
  }
};
