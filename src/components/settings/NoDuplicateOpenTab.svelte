<script lang="ts">
	import type { GanttChartPlugin } from "@/main";
	import {
		NEW_TAB_PLACEMENTS,
		type OpenTabSettingsPluginSettings,
	} from "@/views/SettingTabView";

	export let plugin: GanttChartPlugin;

	let settings = { ...plugin.settings };

	async function updateSetting(
		key: keyof OpenTabSettingsPluginSettings,
		value: any,
	) {
		settings = { ...settings, [key]: value };
		await plugin.updateSettings({ [key]: value });
	}

	$: focusNewTab = plugin.app.vault.getConfig("focusNewTab") as boolean;

	function updateFocusNewTab(value: boolean) {
		plugin.app.vault.setConfig("focusNewTab", value);
	}
</script>

<div class="gantt-chart-settings vertical-tab-content">
	<h2>No duplicate Open Settings</h2>
	<div class="setting-item">
		<div class="setting-item-info">
			<div class="setting-item-name">Use Only in Gantt Chart Plugin</div>
			<div class="setting-item-description">
				Preventing duplicate open tabs only in Gantt Chart Plugin.
			</div>
		</div>

		<div class="setting-item-control">
			<div
				class="checkbox-container"
				class:is-enabled={settings.preventTabDuplicationOnlyPlugin}
				role="button"
				tabindex="0"
				on:keyup={() => {}}
				on:click={() =>
					updateSetting(
						"preventTabDuplicationOnlyPlugin",
						!settings.preventTabDuplicationOnlyPlugin,
					)}
			>
				<input
					type="checkbox"
					bind:checked={settings.preventTabDuplicationOnlyPlugin}
				/>
			</div>
		</div>
	</div>

	<div class="setting-item">
		<div class="setting-item-info">
			<div class="setting-item-name">Always open in new tab</div>
			<div class="setting-item-description">
				Open files in a new tab by default.
			</div>
		</div>

		<div class="setting-item-control">
			<div
				class="checkbox-container"
				class:is-enabled={settings.openInNewTab}
				role="button"
				tabindex="0"
				on:keyup={() => {}}
				on:click={() => updateSetting("openInNewTab", settings.openInNewTab)}
			>
				<input
					type="checkbox"
					bind:checked={settings.openInNewTab}
					disabled={settings.preventTabDuplicationOnlyPlugin}
				/>
			</div>
		</div>
	</div>

	<div class="setting-item">
		<div class="setting-item-info">
			<div class="setting-item-name">Prevent duplicate tabs</div>
			<div class="setting-item-description">
				If a tab is already open, switch to it instead of re-opening it.
			</div>
		</div>

		<div class="setting-item-control">
			<div
				class="checkbox-container"
				class:is-enabled={settings.deduplicateTabs}
				role="button"
				tabindex="0"
				on:keyup={() => {}}
				on:click={() =>
					updateSetting("deduplicateTabs", settings.deduplicateTabs)}
			>
				<input
					type="checkbox"
					bind:checked={settings.deduplicateTabs}
					disabled={settings.preventTabDuplicationOnlyPlugin}
				/>
			</div>
		</div>
	</div>

	<div class="setting-item" class:disabled={!settings.openInNewTab}>
		<div class="setting-item-info">
			<div class="setting-item-name">Open in same tab on ctrl/middle click</div>
			<div class="setting-item-description">
				When "Always open in new tab" is enabled, open in same tab when using
				Ctrl click or middle click.
			</div>
		</div>

		<div class="setting-item-control">
			<div
				class="checkbox-container"
				class:is-enabled={settings.openInSameTabOnModClick}
				role="button"
				tabindex="0"
				on:keyup={() => {}}
				on:click={() =>
					updateSetting(
						"openInSameTabOnModClick",
						settings.openInSameTabOnModClick,
					)}
			>
				<input
					type="checkbox"
					bind:checked={settings.openInSameTabOnModClick}
					disabled={settings.preventTabDuplicationOnlyPlugin}
				/>
			</div>
		</div>
	</div>

	<div class="setting-item">
		<div class="setting-item-info">
			<div class="setting-item-name">Focus explicit new tabs</div>
			<div class="setting-item-description">
				Immediately switch to new tabs opened via middle or ctrl click instead
				of opening them in the background. New tabs created by regular click
				will always focus regardless.
			</div>
		</div>

		<div class="setting-item-control">
			<div
				class="checkbox-container"
				class:is-enabled={focusNewTab}
				role="button"
				tabindex="0"
				on:keyup={() => {}}
				on:click={() => updateFocusNewTab(!focusNewTab)}
			>
				<input
					type="checkbox"
					checked={focusNewTab}
					disabled={settings.preventTabDuplicationOnlyPlugin}
				/>
			</div>
		</div>
	</div>

	<div class="setting-item">
		<div class="setting-item-info">
			<div class="setting-item-name">New tab placement</div>
			<div class="setting-item-description">Where to place new tabs.</div>
		</div>

		<div class="setting-item-control">
			<select
				bind:value={settings.newTabPlacement}
				on:change={() =>
					updateSetting("newTabPlacement", settings.newTabPlacement)}
			>
				{#each Object.entries(NEW_TAB_PLACEMENTS) as [key, label]}
					<option value={key}>{label}</option>
				{/each}
			</select>
		</div>
	</div>

	<div class="setting-item mod-toggle">
		<div class="setting-item-info">
			<div class="setting-item-name">
				Prefer opening new tabs in other tab group
			</div>
			<div class="setting-item-description">
				When the workspace is split, open links in the opposite panel.
			</div>
		</div>
		<div class="setting-item-control">
			<div
				class="checkbox-container"
				class:is-enabled={settings.openNewTabsInOtherTabGroup}
				role="button"
				tabindex="0"
				on:keyup={() => {}}
				on:click={() =>
					updateSetting(
						"openNewTabsInOtherTabGroup",
						!settings.openNewTabsInOtherTabGroup,
					)}
			>
				<input
					type="checkbox"
					bind:checked={settings.openNewTabsInOtherTabGroup}
				/>
			</div>
		</div>
		<!-- <div class="setting-item-control"> -->
		<!-- </div> -->
	</div>
</div>

<style>
	.setting-item:has(input[type="checkbox"]:disabled) {
		opacity: 0.5;
	}

	.checkbox-container:has(input[type="checkbox"]:disabled) {
		cursor: not-allowed;
	}

	h2 {
		margin-bottom: 20px;
		font-size: 24px;
		font-weight: bold;
		color: var(--text-normal);
	}

	input[type="checkbox"] {
		width: 16px;
		height: 16px;
		cursor: pointer;
	}

	input[type="checkbox"]:disabled {
		cursor: not-allowed;
	}

	select {
		padding: 4px 8px;
		border-radius: 4px;
		border: 1px solid var(--background-modifier-border);
		background-color: var(--background-primary);
		color: var(--text-normal);
		cursor: pointer;
		min-width: 150px;
	}

	select:focus {
		outline: 2px solid var(--interactive-accent);
		outline-offset: 1px;
	}
</style>
