import { Plugin, WorkspaceLeaf, moment, TFile, Notice } from "obsidian";
import { CSVView, VIEW_TYPE_CSV } from "./view";
import { SourceView, VIEW_TYPE_CSV_SOURCE } from "./source-view";
import { i18n } from "./i18n";
import { FileUtils } from "./utils/file-utils";
import { FileViewState, normalizeViewState } from "./utils/table-view-state";

interface CSVPluginSettings {
	csvSettings: string;
	preferredDelimiter?: string; // user global preference, e.g. ',' ';' '\t' or 'auto'
	/**
	 * 「首行为表头」模式按文件记录（issue #39）。
	 * 只存开启的文件，value 恒为 true；键是 vault 内的文件路径。
	 */
	headerRowFiles?: Record<string, boolean>;
	/** Per-file view-only enhancements (sort, filter, highlight colors, pinned lines). */
	viewStates?: Record<string, FileViewState>;
	/** Enable Vim-style cell navigation and visual selection in CSV views. */
	vimNavigation?: boolean;
}

const DEFAULT_SETTINGS: CSVPluginSettings = {
	csvSettings: "default",
	preferredDelimiter: 'auto',
	headerRowFiles: {},
	viewStates: {},
	vimNavigation: false,
};

export default class CSVPlugin extends Plugin {
	settings: CSVPluginSettings;

	async onload() {
		await this.loadSettings();

		// 使用 moment.locale() 来安全地获取 Obsidian 的当前语言设置
		i18n.setLocale(moment.locale());

		// 注册CSV视图类型
		this.registerView(
			VIEW_TYPE_CSV,
			(leaf: WorkspaceLeaf) => new CSVView(leaf)
		);

		// 注册源码视图类型
		this.registerView(
			VIEW_TYPE_CSV_SOURCE,
			(leaf: WorkspaceLeaf) => new SourceView(leaf)
		);

		// 将.csv文件扩展名与视图类型绑定
		this.registerExtensions(["csv"], VIEW_TYPE_CSV);

		// Command: create new csv file (from command palette) — direct creation, no modal
		this.addCommand({
			id: 'csv-lite-create-new-csv-file',
			name: i18n.t('commands.createNewCsv'),
			callback: () => {
				void this.createCsvInFolder('');
			}
		});

		// Command: toggle Vim-style cell navigation (visual mode included)
		this.addCommand({
			id: 'csv-plus-toggle-vim-navigation',
			name: i18n.t('commands.toggleVimNavigation'),
			callback: () => {
				void this.setVimNavigation(!this.settings.vimNavigation);
			}
		});

		// File explorer context menu: create csv file inside folder or next to file — direct creation
		this.registerEvent(
			this.app.workspace.on('file-menu', (menu, file) => {
				menu.addItem((item) => {
					item.setTitle(i18n.t('contextMenu.createNewCsv') || i18n.t('commands.createNewCsv'))
						.setIcon('file-plus')
						.onClick(() => {
							let defaultFolder = '';
							if (file.path) {
								// if path has a slash, take parent folder
								const idx = file.path.lastIndexOf('/');
								if (idx > 0) defaultFolder = file.path.substring(0, idx);
							}
							void this.createCsvInFolder(defaultFolder);
						});
				});
			})
		);

		// 文件重命名时把按文件记录的配置迁移到新路径（issue #39）
		this.registerEvent(
			this.app.vault.on('rename', (file, oldPath) => {
				let changed = false;
				const map = this.settings.headerRowFiles;
				if (map && map[oldPath]) {
					delete map[oldPath];
					map[file.path] = true;
					changed = true;
				}
				const views = this.settings.viewStates;
				if (views && views[oldPath]) {
					views[file.path] = views[oldPath];
					delete views[oldPath];
					changed = true;
				}
				if (changed) void this.saveSettings();
			})
		);
	}

	/** 该文件是否开启了「首行为表头」模式（issue #39） */
	isHeaderRowEnabled(path: string): boolean {
		return !!(path && this.settings.headerRowFiles?.[path]);
	}

	/** 记录/取消某文件的「首行为表头」模式（issue #39，非破坏性，只影响视图） */
	async setHeaderRowEnabled(path: string, enabled: boolean): Promise<void> {
		if (!path) return;
		const map = this.settings.headerRowFiles || (this.settings.headerRowFiles = {});
		if (enabled) {
			map[path] = true;
		} else {
			delete map[path];
		}
		await this.saveSettings();
	}

	/** Toggle Vim-style cell navigation globally for the plugin. */
	async setVimNavigation(enabled: boolean): Promise<void> {
		this.settings.vimNavigation = enabled;
		await this.saveSettings();
		for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE_CSV)) {
			(leaf.view as { updateVimMode?: () => void }).updateVimMode?.();
		}
	}

	/** 读取某个文件的视图增强状态（排序、筛选、高亮颜色、固定行列） */
	getViewState(path: string): FileViewState {
		return normalizeViewState(path ? this.settings.viewStates?.[path] : undefined);
	}

	/** 更新并持久化某个文件的视图增强状态（只影响视图，不改写 CSV） */
	async updateViewState(path: string, update: (state: FileViewState) => void): Promise<void> {
		if (!path) return;
		const map = this.settings.viewStates || (this.settings.viewStates = {});
		const state = normalizeViewState(map[path]);
		update(state);
		map[path] = state;
		await this.saveSettings();
	}

	// Create a new CSV in the given folder with an auto-incremented name if necessary
	private async createCsvInFolder(folder: string) {
		const baseName = 'new.csv';
		let name = baseName;
		let idx = 0;

		while (this.app.vault.getAbstractFileByPath(folder ? `${folder}/${name}` : name)) {
			idx++;
			name = `new-${idx}.csv`;
			if (idx > 1000) {
				new Notice(i18n.t('modal.errors.createFailed') || 'Failed to create file');
				return null;
			}
		}

		const path = folder ? `${folder}/${name}` : name;

		try {
			await FileUtils.withRetry(() => this.app.vault.create(path, ''));
			const created = this.app.vault.getAbstractFileByPath(path) as TFile | null;
			if (created) {
				await this.app.workspace.getLeaf(true).openFile(created);
			}
			return created;
		} catch (err) {
			console.error('CreateCsv: failed to create file', err);
			new Notice(i18n.t('modal.errors.createFailed') || 'Failed to create file');
			return null;
		}
	}

	onunload() {
		// 移除视图
		// this.app.workspace.detachLeavesOfType(VIEW_TYPE_CSV); // 删除此行
	}

	async loadSettings() {
		this.settings = Object.assign(
			{},
			DEFAULT_SETTINGS,
			await this.loadData()
		);
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}
