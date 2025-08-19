import { App, PluginSettingTab } from "obsidian";
import SettingTabCompo from "@components/settings/SettingTabCompo.svelte";

import type { GanttChartPlugin } from "../main";
import { mount, unmount } from "svelte";

export const NEW_TAB_PLACEMENTS = {
	"after-active": "After active tab",
	"after-pinned": "After pinned tabs",
	end: "At end",
};

export interface OpenTabSettingsPluginSettings {
	preventTabDuplicationOnlyPlugin: boolean;
	openInNewTab: boolean;
	deduplicateTabs: boolean;
	openInSameTabOnModClick: boolean;
	newTabPlacement: keyof typeof NEW_TAB_PLACEMENTS;
	openNewTabsInOtherTabGroup: boolean;
}

export const DEFAULT_SETTINGS: OpenTabSettingsPluginSettings = {
	preventTabDuplicationOnlyPlugin: true,
	openInNewTab: true,
	deduplicateTabs: true,
	openInSameTabOnModClick: false,
	newTabPlacement: "after-active",
	openNewTabsInOtherTabGroup: false,
};

export class ganttChartPluginSettingTab extends PluginSettingTab {
	plugin: GanttChartPlugin;
	component: ReturnType<typeof SettingTabCompo> | undefined = undefined;

	constructor(app: App, plugin: GanttChartPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		this.containerEl.empty();

		// Clean up existing component if it exists
		if (this.component) {
			unmount(this.component);
			this.component = undefined;
		}

		// Create Svelte component
		this.component = mount(SettingTabCompo, {
			target: this.containerEl,
			props: {
				plugin: this.plugin,
			},
		});
	}

	hide(): void {
		// Clean up Svelte component when settings tab is hidden
		if (this.component) {
			unmount(this.component);
			this.component = undefined;
		}
		super.hide();
	}
}
