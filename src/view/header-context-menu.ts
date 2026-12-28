import { i18n } from '../i18n';
import { HIGHLIGHT_COLORS, HighlightColor } from '../utils/table-view-state';

// src/view/header-context-menu.ts
// 表头（行/列）右键菜单逻辑

interface HeaderContextMenuOptions {
  onInsertRowAbove: (rowIndex: number) => void;
  onInsertRowBelow: (rowIndex: number) => void;
  onDeleteRow: (rowIndex: number) => void;
  onMoveRowUp: (rowIndex: number) => void;
  onMoveRowDown: (rowIndex: number) => void;
  onInsertColLeft: (colIndex: number) => void;
  onInsertColRight: (colIndex: number) => void;
  onDeleteCol: (colIndex: number) => void;
  onMoveColLeft: (colIndex: number) => void;
  onMoveColRight: (colIndex: number) => void;
  selectRow?: (rowIndex: number) => void;
  selectColumn?: (colIndex: number) => void;
  clearSelection?: () => void;
  onMenuClose?: () => void;
  // Fork enhancements
  onSortColumn?: (colIndex: number, direction: 'asc' | 'desc') => void;
  onClearSort?: () => void;
  onHighlightRow?: (rowIndex: number, color: HighlightColor | null) => void;
  onHighlightColumn?: (colIndex: number, color: HighlightColor | null) => void;
  onCopyRow?: (rowIndex: number) => void;
  onHideRow?: (rowIndex: number) => void;
}

interface MenuItem {
  label: string;
  onClick: () => void;
  separator?: boolean;
}

class MenuManager {
  menuEl: HTMLDivElement | null = null;
  outsideHandler: ((e: MouseEvent) => void) | null = null;
  keyHandler: ((e: KeyboardEvent) => void) | null = null;

  showMenu(items: MenuItem[], x: number, y: number, onClose?: () => void) {
    this.closeMenu();
    this.menuEl = document.body.createDiv({ cls: 'csv-header-context-menu menu' });
    Object.assign(this.menuEl.style, {
      position: 'absolute',
      left: `${x}px`,
      top: `${y}px`,
      zIndex: '9999',
      minWidth: '160px',
    });
    items.forEach(item => {
      if (item.separator) {
        this.menuEl!.createDiv({ cls: 'csv-header-context-menu-separator' });
        return;
      }
      const div = this.menuEl!.createDiv({
        cls: 'menu-item csv-header-context-menu-item',
        text: i18n.t(item.label) || item.label,
      });
      if (item.label.startsWith('colors.')) {
        const colorKey = item.label.split('.')[1];
        div.addClass(`csv-color-dot-${colorKey}`);
      }
      Object.assign(div.style, {
        padding: '6px 18px',
        cursor: 'pointer',
      });
      div.onclick = (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
        this.closeMenu();
        item.onClick();
      };
      div.onmouseenter = () => div.classList.add('is-hovered');
      div.onmouseleave = () => div.classList.remove('is-hovered');
    });
    // 绑定全局事件
    this.outsideHandler = (e) => {
      if (this.menuEl && !this.menuEl.contains(e.target as Node)) this.closeMenu(onClose);
    };
    this.keyHandler = (e) => {
      if (e.key === 'Escape') this.closeMenu(onClose);
    };
    window.setTimeout(() => {
      document.addEventListener('mousedown', this.outsideHandler!);
      document.addEventListener('keydown', this.keyHandler!);
    }, 0);
  }
  closeMenu(onClose?: () => void) {
    if (this.menuEl) {
      this.menuEl.remove();
      this.menuEl = null;
    }
    document.removeEventListener('mousedown', this.outsideHandler!);
    document.removeEventListener('keydown', this.keyHandler!);
    if (onClose) onClose();
  }
}

export function setupHeaderContextMenu(tableEl: HTMLElement, options: HeaderContextMenuOptions): () => void {
  const menuManager = new MenuManager();
  const handler = (event: MouseEvent) => {
    const target = event.target as HTMLElement;
    // 用 closest：表头模式下 th 里还有列名 span，右键可能落在子元素上（issue #39）
    const rowNumberCell = target.closest('.csv-row-number');
    const colNumberCell = target.closest('.csv-col-number');
    if (rowNumberCell) {
      event.preventDefault();
      const tr = rowNumberCell.closest('tr') as HTMLElement | null;
      if (!tr) return;
      // 用 data-row 而不是 indexOf：虚拟化时 tbody 里还有 spacer 行（issue #51）
      const rowIndex = Number(tr.dataset.row);
      if (Number.isNaN(rowIndex)) return;
      if (options.selectRow) options.selectRow(rowIndex);
      const items: MenuItem[] = [
        { label: 'contextMenu.insertRowAbove', onClick: () => options.onInsertRowAbove(rowIndex) },
        { label: 'contextMenu.insertRowBelow', onClick: () => options.onInsertRowBelow(rowIndex) },
        { label: 'contextMenu.deleteRow', onClick: () => options.onDeleteRow(rowIndex) },
        { label: 'contextMenu.moveRowUp', onClick: () => options.onMoveRowUp(rowIndex) },
        { label: 'contextMenu.moveRowDown', onClick: () => options.onMoveRowDown(rowIndex) },
      ];
      if (options.onCopyRow || options.onHideRow) {
        items.push({ label: '', onClick: () => {}, separator: true });
        if (options.onCopyRow) {
          items.push({ label: 'contextMenu.copyRow', onClick: () => options.onCopyRow!(rowIndex) });
        }
        if (options.onHideRow) {
          items.push({ label: 'contextMenu.hideRow', onClick: () => options.onHideRow!(rowIndex) });
        }
      }
      if (options.onHighlightRow) {
        items.push({ label: '', onClick: () => {}, separator: true });
        for (const color of HIGHLIGHT_COLORS) {
          items.push({
            label: `colors.${color}`,
            onClick: () => options.onHighlightRow!(rowIndex, color),
          });
        }
        items.push({
          label: 'contextMenu.clearHighlight',
          onClick: () => options.onHighlightRow!(rowIndex, null),
        });
      }
      menuManager.showMenu(items, event.pageX, event.pageY, () => {
        if (options.clearSelection) options.clearSelection();
        if (options.onMenuClose) options.onMenuClose();
      });
    } else if (colNumberCell) {
      event.preventDefault();
      const ths = Array.from(tableEl.querySelectorAll('.csv-col-number'));
      const colIndex = ths.indexOf(colNumberCell);
      if (colIndex < 0) return;
      if (options.selectColumn) options.selectColumn(colIndex);
      const items: MenuItem[] = [
        { label: 'contextMenu.insertColLeft', onClick: () => options.onInsertColLeft(colIndex) },
        { label: 'contextMenu.insertColRight', onClick: () => options.onInsertColRight(colIndex) },
        { label: 'contextMenu.deleteCol', onClick: () => options.onDeleteCol(colIndex) },
        { label: 'contextMenu.moveColLeft', onClick: () => options.onMoveColLeft(colIndex) },
        { label: 'contextMenu.moveColRight', onClick: () => options.onMoveColRight(colIndex) },
      ];
      if (options.onSortColumn || options.onHighlightColumn) {
        items.push({ label: '', onClick: () => {}, separator: true });
        if (options.onSortColumn) {
          items.push(
            { label: 'contextMenu.sortAsc', onClick: () => options.onSortColumn!(colIndex, 'asc') },
            { label: 'contextMenu.sortDesc', onClick: () => options.onSortColumn!(colIndex, 'desc') }
          );
          if (options.onClearSort) {
            items.push({ label: 'contextMenu.clearSort', onClick: () => options.onClearSort!() });
          }
        }
        if (options.onHighlightColumn) {
          items.push({ label: '', onClick: () => {}, separator: true });
          for (const color of HIGHLIGHT_COLORS) {
            items.push({
              label: `colors.${color}`,
              onClick: () => options.onHighlightColumn!(colIndex, color),
            });
          }
          items.push({
            label: 'contextMenu.clearHighlight',
            onClick: () => options.onHighlightColumn!(colIndex, null),
          });
        }
      }
      menuManager.showMenu(items, event.pageX, event.pageY, () => {
        if (options.clearSelection) options.clearSelection();
        if (options.onMenuClose) options.onMenuClose();
      });
    }
  };
  tableEl.addEventListener('contextmenu', handler);
  return () => {
    tableEl.removeEventListener('contextmenu', handler);
    menuManager.closeMenu();
  };
}
