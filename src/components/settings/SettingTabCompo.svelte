<script lang="ts">
	import GeneralTab from "./GeneralTab.svelte";
	import NoDuplicateOpenTab from "./NoDuplicateOpenTab.svelte";
	import OpenSourceTab from "./OpenSourceTab.svelte";
	import type { GanttChartPlugin } from "../main";

	export let plugin: GanttChartPlugin;

	// export let variable: number;
	export let displayIndex = 0;
	export let tabs = [
		{
			name: "General",
			compo: GeneralTab,
		},
		{
			name: "NoDuplicateOpen",
			compo: NoDuplicateOpenTab,
		},
		// {
		// 	name: "Connect",
		// 	compo: ConnectTab,
		// },
		{
			name: "OpenSource",
			compo: OpenSourceTab,
		},
	];

	const onClickTab = function (index: number) {
		displayIndex = index;
		console.log(displayIndex);
	};

	$: displayCompo = tabs[displayIndex].compo;

	const onKeyDown = (event: KeyboardEvent) => {
		console.log(event);
	};
</script>

<div class="modal-content vertical-tab-container gantt-chart-settings">
	<div class="retiblo-tab-header vertical-tab-header">
		<div class="vertical-tab-header-group">
			<div class="vertical-tab-header-group-title">Retiblo Setting</div>
			<div class="vertical-tab-header-group-items">
				{#each tabs as tab, index}
					<div
						on:click={() => onClickTab(index)}
						on:keydown={onKeyDown}
						aria-hidden="true"
						class={`vertical-tab-nav-item ${displayIndex === index ? "is-active" : ""} `}
					>
						{tab.name}
					</div>
				{/each}
			</div>
		</div>
	</div>
	<div class="vertical-tab-content-container">
		<div class="vertical-tab-content">
			<svelte:component this={displayCompo} {plugin}></svelte:component>
		</div>
	</div>
</div>

<style>
	.gantt-chart-settings {
		height: 100%;
		width: 100%;
	}
	.retiblo-tab-header {
		flex: 0 0 33% !important;
	}
	.selection {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		cursor: pointer;
		text-align: center;
	}
	.select-true {
		font-weight: bold;
	}
</style>
