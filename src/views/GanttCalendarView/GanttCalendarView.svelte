<script lang="ts">
	// import * as d3 from "d3";
	// import { onMount } from "svelte";
	// import { Timeline } from "./timeline";

	import Timeline from "./Timeline.svelte";
	import { Platform } from "obsidian";

	// Example date range - 6 months
	const startDate = new Date("2024-01-01");
	const endDate = new Date("2025-01-01");

	const margin = { top: 80, right: 40, bottom: 40, left: 50 };
	let translateX = 0;
	console.log(translateX);

	// Detect device type using Obsidian Platform API
	const deviceType = Platform.isMacOS
		? "mac"
		: Platform.isMobile
			? "mobile"
			: "desktop";
</script>

<!-- "yearly", "daily", "weekly", "grid", "yearlyGrid" -->
<div class="gantt-calendar-view" style="transform: translateX({translateX}px);">
	<Timeline
		width={1200}
		height={674}
		{margin}
		{startDate}
		{endDate}
		{deviceType}
	/>
	<!-- <div bind:this={container}></div> -->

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
		overflow: hidden;
		box-shadow: 0 16px 32px rgba(1, 4, 9, 0.85);
		position: relative;
	}

	.timeline-container {
		overflow-x: auto;
		height: 100%;
	}

	.timeline {
		min-width: 1200px;
		padding: 0;
	}

	.timeline-header {
		display: flex;
		background-color: #161b22;
		border-bottom: var(--modal-border-width) solid var(--modal-border-color);
		position: sticky;
		top: 0;
		z-index: 10;
	}

	.task-column {
		width: 300px;
		padding: 12px 16px;
		border-right: var(--modal-border-width) solid var(--modal-border-color);
		font-weight: 600;
		font-size: 14px;
		color: #f0f6fc;
		background-color: #21262d;
	}

	.months-header {
		display: flex;
		flex: 1;
	}

	.month {
		flex: 1;
		text-align: center;
		padding: 12px 8px;
		font-weight: 600;
		font-size: 12px;
		color: #8b949e;
		border-right: var(--modal-border-width) solid var(--modal-border-color);
		text-transform: uppercase;
		letter-spacing: 0.5px;
	}

	.task-row {
		display: flex;
		border-bottom: var(--modal-border-width) solid var(--modal-border-color);
		min-height: 56px;
		transition: background-color 0.2s ease;
	}

	.task-row:hover {
		background-color: rgba(56, 139, 253, 0.05);
	}

	.task-info {
		width: 300px;
		padding: 12px 16px;
		border-right: var(--modal-border-width) solid var(--modal-border-color);
		display: flex;
		flex-direction: column;
		justify-content: center;
	}

	.task-title {
		font-weight: 500;
		font-size: 14px;
		color: #f0f6fc;
		margin-bottom: 4px;
	}

	.task-assignee {
		font-size: 12px;
		color: #8b949e;
		display: flex;
		align-items: center;
		gap: 6px;
	}

	.assignee-avatar {
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: linear-gradient(45deg, #238636, #2ea043);
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 8px;
		font-weight: bold;
		color: white;
	}

	.timeline-content {
		flex: 1;
		position: relative;
		display: flex;
	}

	.month-column {
		flex: 1;
		border-right: var(--modal-border-width) solid var(--modal-border-color);
		position: relative;
	}

	.task-bar {
		position: absolute;
		height: 24px;
		border-radius: 6px;
		top: 50%;
		transform: translateY(-50%);
		display: flex;
		align-items: center;
		padding: 0 8px;
		font-size: 11px;
		font-weight: 500;
		color: white;
		cursor: pointer;
		transition: all 0.2s ease;
		box-shadow: 0 1px 3px rgba(1, 4, 9, 0.12);
	}

	.task-bar:hover {
		transform: translateY(-50%) scale(1.02);
		box-shadow: 0 4px 12px rgba(1, 4, 9, 0.25);
	}

	.status-planning {
		background: linear-gradient(135deg, #8b949e, #6e7681);
	}
	.status-in-progress {
		background: linear-gradient(135deg, #1f6feb, #388bfd);
	}
	.status-review {
		background: linear-gradient(135deg, #fb8500, #ffb224);
	}
	.status-completed {
		background: linear-gradient(135deg, #238636, #2ea043);
	}
	.status-blocked {
		background: linear-gradient(135deg, #da3633, #f85149);
	}

	.progress-indicator {
		position: absolute;
		top: 0;
		left: 0;
		height: 100%;
		background: rgba(255, 255, 255, 0.2);
		border-radius: 6px;
		transition: width 0.3s ease;
	}

	.milestone {
		position: absolute;
		top: 50%;
		transform: translateY(-50%);
		width: 12px;
		height: 12px;
		background: #1f6feb;
		border: 2px solid #0d1117;
		/* border-right: var(--modal-border-width) solid var(--modal-border-color); */
		border-radius: 50%;
		box-shadow: 0 0 0 2px #1f6feb;
	}

	.today-line {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 2px;
		background: #f85149;
		left: 16.67%; /* Positioned at current month */
		z-index: 5;
		box-shadow: 0 0 4px rgba(248, 81, 73, 0.5);
	}

	.legend {
		position: absolute;
		width: 80%;
		bottom: 1rem;
		left: 50%;
		transform: translateX(-50%);
		border-radius: var(--radius-m);
		border: var(--modal-border-width) solid var(--modal-border-color);

		padding: 16px 24px;
		background-color: #161b22;
		display: flex;
		gap: 24px;
		flex-wrap: wrap;
	}

	.legend-item {
		display: flex;
		align-items: center;
		gap: 8px;
		font-size: 12px;
		color: #8b949e;
	}

	.legend-color {
		width: 12px;
		height: 12px;
		border-radius: 3px;
	}

	/* @media (max-width: 768px) { */
	/* 	.timeline-container { */
	/* 		font-size: 12px; */
	/* 	} */
	/**/
	/* 	.task-column, */
	/* 	.task-info { */
	/* 		width: 250px; */
	/* 	} */
	/* } */

	.gantt-task-bar {
		position: absolute;
		height: 24px;
		top: 8px;
		border-radius: 4px;
		cursor: pointer;
		box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
		display: flex;
		align-items: center;
		min-width: 20px;
		z-index: 2;
		transition: all 0.2s ease;
	}
	.gantt-task-bar {
		position: absolute;
		height: 24px;
		top: 8px;
		border-radius: 4px;
		cursor: pointer;
		box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
		display: flex;
		align-items: center;
		min-width: 20px;
		z-index: 2;
		transition: all 0.2s ease;
	}
	.gantt-task-text {
		padding: 0 8px;
		color: white;
		font-size: 11px;
		font-weight: 500;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		z-index: 2;
		position: relative;
		text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
	}

	.gantt-resize-handle {
		position: absolute;
		width: 8px;
		height: 100%;
		cursor: col-resize;
		z-index: 3;
	}

	.gantt-resize-start {
		left: -4px;
		border-left: 2px solid rgba(255, 255, 255, 0.5);
	}

	.gantt-resize-end {
		right: -4px;
		border-right: 2px solid rgba(255, 255, 255, 0.5);
	}
</style>
