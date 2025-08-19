<script lang="ts">
	// import * as d3 from "d3";
	import { onMount } from "svelte";
	import Timeline2 from "./Timeline2.svelte";
	import {
		viewPortStore,
		type Viewport,
	} from "@modules/settings/ModuleViewPort";
	import { timeLineStore } from "@/modules/settings/ModuleTimeline";

	const getViewport = (): Viewport => {
		if (!container) {
			return { left: 0, width: 0, top: 0, height: 0, offsetLeft: 0 };
		}
		const vp = {
			left: container.scrollLeft,
			width: container.clientWidth,
			top: container.scrollTop,
			height: container.clientHeight,
			offsetLeft: container.offsetLeft,
		};
		return vp;
	};

	let container: HTMLDivElement;
	// const height = $state(height )
	$: height = 600;
	$: width = 1200;

	$: scale = timeLineStore.$scale;

	// Update viewport when container changes
	$: if (container) {
		viewPortStore(getViewport);
	}

	onMount(() => {
		// Initial viewport update
		if (container) {
			viewPortStore(getViewport);
		}
	});
</script>

<!-- "yearly", "daily", "weekly", "grid", "yearlyGrid" -->
<div class="gantt-calendar-view" bind:this={container}>
	<Timeline2 {width} {height} />
	{$scale}

	<!-- <div class="legend"> -->
	<!-- 	<div class="legend-item"> -->
	<!-- 		<div class="legend-color status-planning"></div> -->
	<!-- 		Planning -->
	<!-- 	</div> -->
	<!-- 	<div class="legend-item"> -->
	<!-- 		<div class="legend-color status-in-progress"></div> -->
	<!-- 		In Progress -->
	<!-- 	</div> -->
	<!-- 	<div class="legend-item"> -->
	<!-- 		<div class="legend-color status-review"></div> -->
	<!-- 		In Review -->
	<!-- 	</div> -->
	<!-- 	<div class="legend-item"> -->
	<!-- 		<div class="legend-color status-completed"></div> -->
	<!-- 		Completed -->
	<!-- 	</div> -->
	<!-- 	<div class="legend-item"> -->
	<!-- 		<div class="legend-color status-blocked"></div> -->
	<!-- 		Blocked -->
	<!-- 	</div> -->
	<!-- 	<div class="legend-item"> -->
	<!-- 		<div -->
	<!-- 			class="legend-color" -->
	<!-- 			style="background: #1f6feb; border-radius: 50%;" -->
	<!-- 		></div> -->
	<!-- 		Milestone -->
	<!-- 	</div> -->
	<!-- 	<div class="legend-item"> -->
	<!-- 		<div class="legend-color" style="background: #f85149; width: 2px;"></div> -->
	<!-- 		Today -->
	<!-- 	</div> -->
	<!-- </div> -->
</div>

<style>
	.gantt-calendar-view {
		padding: 0px;
		background-color: var(--background-primary);
		color: var(--text-normal);
		height: 100%;
		overflow: auto;
		box-shadow: 0 16px 32px rgba(1, 4, 9, 0.85);
		position: relative;
		display: flex;
		flex-direction: column;
	}
</style>
