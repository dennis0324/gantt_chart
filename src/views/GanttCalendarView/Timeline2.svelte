<script lang="ts">
	type ValueOf<T> = T[keyof T];
	import { Day } from "@/utils/date";
	import { timeLineStore } from "@/modules/settings/ModuleTimeline";
	import { gestureStore } from "@modules/settings/ModuleGesture";
	import { viewPortStore } from "@modules/settings/ModuleViewPort";
	import { onMount } from "svelte";

	export let width = 1200;
	export let height = 400;
	export let baseDate: Day = new Day();

	$: scale = timeLineStore.$scale;
	$: vwWidth = timeLineStore.$viewportWidth;

	let translateX = 0;
	let isDragging = false;
	let lastPointerX = 0;
	// const baseWith = 15;
	// const totalWidth = width * 3;

	const minScale = 0.001;
	const maxScale = 1000;

	let svgElement: SVGSVGElement;
	let containerElement: HTMLDivElement;

	// Define time intervals in milliseconds
	const INTERVALS = {
		HOUR: (d: Day) => 60 * 60 * 1000,
		DAY: (d: Day) => 24 * 60 * 60 * 1000,
		MONTH: (d: Day) => d.count("day") * 24 * 60 * 60 * 1000, // Approximate
		YEAR: (d: Day) => d.count("month") * 24 * 60 * 60 * 1000,
		DECADE: (d: Day) => 10 * d.count("month") * 24 * 60 * 60 * 1000,
		CENTURY: (d: Day) => 100 * d.count("month") * 24 * 60 * 60 * 1000,
		MILLENNIUM: (d: Day) => 1000 * d.count("month") * 24 * 60 * 60 * 1000,
	};

	const getInterval = (d: Day, formatter: ValueOf<typeof INTERVALS>) => {
		return formatter(d);
	};

	// Zoom levels configuration: 1000y, 100y, 10y, 1y, 12m, 1d, 1h
	const ZOOM_LEVELS = [
		{
			name: "millennium",
			interval: INTERVALS.MILLENNIUM,
			minScale: 0.001,
			maxScale: 0.01,
			color: "#444",
			weight: 3,
			format: (date: Date) =>
				`${Math.floor(date.getFullYear() / 1000) * 1000}s`,
		},
		{
			name: "century",
			interval: INTERVALS.CENTURY,
			minScale: 0.008,
			maxScale: 0.08,
			color: "#555",
			weight: 2.5,
			format: (date: Date) => `${Math.floor(date.getFullYear() / 100) * 100}s`,
		},
		{
			name: "decade",
			interval: INTERVALS.DECADE,
			minScale: 0.06,
			maxScale: 0.6,
			color: "#666",
			weight: 2,
			format: (date: Date) => `${Math.floor(date.getFullYear() / 10) * 10}s`,
		},
		{
			name: "year",
			interval: INTERVALS.YEAR,
			minScale: 0.5,
			maxScale: 275,
			color: "#777",
			weight: 2,
			format: (date: Date) => date.getFullYear().toString(),
		},
		{
			name: "month",
			interval: INTERVALS.MONTH,
			minScale: 225,
			maxScale: 500,
			color: "#888",
			weight: 1.5,
			format: (date: Date) =>
				date.toLocaleDateString("en", { month: "short", year: "numeric" }),
		},
		{
			name: "day",
			interval: INTERVALS.DAY,
			minScale: 475,
			maxScale: 775,
			color: "#999",
			weight: 1,
			format: (date: Date) =>
				date.toLocaleDateString("en", { month: "short", day: "numeric" }),
		},
		{
			name: "hour",
			interval: INTERVALS.HOUR,
			minScale: 725,
			maxScale: 1000,
			color: "#aaa",
			weight: 0.5,
			format: (date: Date) =>
				`${date.getHours().toString().padStart(2, "0")}:00`,
		},
	];

	$: pixelsPerMs = $scale / 1000; // Adjust base scale factor so scale=1 shows years appropriately
	$: visibleTicks = generateVisibleTicks($scale, translateX);
	$: minTickSpacing = width / 15; // Ensure at least 15 ticks fit on screen

	interface Tick {
		x: number;
		date: Date;
		level: string;
		color: string;
		weight: number;
		opacity: number;
		label: string;
	}

	function generateVisibleTicks(scale: number, translateX: number): Tick[] {
		// Validate inputs to prevent NaN
		if (
			!isFinite(scale) ||
			!isFinite(translateX) ||
			!isFinite(pixelsPerMs) ||
			pixelsPerMs <= 0
		) {
			return [];
		}

		const viewportLeft = -translateX;
		const viewportRight = width - translateX;

		const allTicks: Tick[] = [];
		const temp: string[] = [];

		// Generate ticks for each zoom level
		ZOOM_LEVELS.forEach((level) => {
			const { interval } = level;
			const opacity = calculateLevelOpacity(scale, level);

			if (minScale > scale || scale > maxScale) {
				// Skip levels that are not visible at this scale
				return;
			}
			// if (opacity <= 0.01) return; // Skip nearly invisible levels
			// console.log(level.name, opacity);

			const intervalUnit = getInterval(baseDate, interval);
			// Calculate how many pixels this interval takes up
			const intervalPixels = intervalUnit * pixelsPerMs;
			temp.push([level.name, intervalPixels, scale].join(": "));

			// Limit the number of ticks to prevent infinite loops
			const maxTicks = 1000;
			let tickCount = 0;
		});
		return allTicks;
	}

	function calculateLevelOpacity(scale: number, level: any): number {
		const { minScale, maxScale } = level;

		// Full opacity when scale is within the level's optimal range
		if (scale >= minScale && scale <= maxScale) {
			return 1.0;
		}

		// Fade in when approaching from below
		if (scale < minScale) {
			const fadeRange = minScale * 0.25; // Fade in over 50% of the min scale
			const fadeStart = Math.max(0.001, minScale - fadeRange);
			if (scale <= fadeStart) return 0;
			return (scale - fadeStart) / fadeRange;
		}

		// Fade out when exceeding optimal range
		if (scale > maxScale) {
			const fadeRange = maxScale * 1.5; // Fade out over 150% of max scale
			const fadeEnd = maxScale + fadeRange;
			if (scale >= fadeEnd) return 0;
			return 1 - (scale - maxScale) / fadeRange;
		}

		return 0;
	}

	function reset() {
		console.log("Resetting timeline");
		// scale = 1; // Default scale
		translateX = width / 2;
	}

	function getViewport() {
		return {
			left: containerElement.scrollLeft,
			width: containerElement.clientWidth,
			top: containerElement.scrollTop,
			height: containerElement.clientHeight,
			offsetLeft: containerElement.offsetLeft,
		};
	}

	onMount(() => {
		viewPortStore(getViewport);
	});
</script>

<div
	bind:this={containerElement}
	class="timeline2-container"
	style="width: 100%; height: 100%;"
	on:wheel={(e) => gestureStore.handleGesture(e)}
>
	<svg
		bind:this={svgElement}
		width="100%"
		height="100%"
		viewBox="0 0 {$vwWidth} {height}"
		class="timeline2-svg"
		style="cursor: {isDragging ? 'grabbing' : 'grab'};"
	>
		<!-- Grid lines -->
		<g class="grid-lines">
			{#each visibleTicks as tick}
				<line
					x1={tick.x}
					y1="0"
					x2={tick.x}
					y2={height}
					stroke={tick.color}
					stroke-width={tick.weight}
					opacity={tick.opacity}
					class="tick-line {tick.level}"
				/>
			{/each}
		</g>

		<!-- Labels -->
		<g class="labels" transform="translate(0, 25)">
			{#each visibleTicks as tick}
				<text
					x={tick.x + 5}
					y="0"
					font-size={tick.level === "year" || tick.level === "millennium"
						? "14"
						: "12"}
					font-weight={tick.level === "year" || tick.level === "millennium"
						? "600"
						: "400"}
					fill={tick.color}
					opacity={tick.opacity}
					class="tick-label {tick.level}"
				>
					{tick.label}
				</text>
			{/each}
		</g>

		<!-- Current time indicator -->
		<line
			x1={translateX + width / 2}
			y1="0"
			x2={translateX + width / 2}
			y2={height}
			stroke="#ff4444"
			stroke-width="2"
			stroke-dasharray="5,5"
			opacity="0.8"
			class="current-time-line"
		/>
	</svg>

	<!-- Controls -->
	<div class="controls">
		<button on:click={reset} class="reset-btn">Reset</button>
		<div class="zoom-info">Scale: {$scale.toFixed(3)}x</div>
		<div class="active-levels">
			{#each ZOOM_LEVELS as level}
				{@const opacity = calculateLevelOpacity($scale, level)}
				{#if opacity > 0.1}
					<span class="level-indicator" style="opacity: {opacity}">
						{level.name}
					</span>
				{/if}
			{/each}
		</div>
	</div>
</div>

<style>
	.timeline2-container {
		position: relative;
		overflow: hidden;
		background: var(--background-primary);
		border: 1px solid var(--border-color, #333);
		border-radius: 4px;
		flex: 1;
		min-height: 400px;
	}

	.timeline2-svg {
		user-select: none;
		touch-action: none;
	}

	.tick-line {
		pointer-events: none;
		transition: opacity 0.4s ease-in-out;
	}

	.tick-label {
		pointer-events: none;
		transition: opacity 0.4s ease-in-out;
		font-family: var(--font-interface);
	}

	.current-time-line {
		pointer-events: none;
	}

	.controls {
		position: absolute;
		top: 10px;
		right: 10px;
		display: flex;
		flex-direction: column;
		gap: 8px;
		align-items: flex-end;
	}

	.reset-btn {
		padding: 6px 12px;
		background: var(--interactive-accent);
		color: var(--text-on-accent);
		border: none;
		border-radius: 4px;
		cursor: pointer;
		font-size: 12px;
		transition: background-color 0.2s ease;
	}

	.reset-btn:hover {
		background: var(--interactive-accent-hover);
	}

	.zoom-info {
		font-size: 11px;
		color: var(--text-muted);
		background: var(--background-secondary);
		padding: 4px 8px;
		border-radius: 3px;
		min-width: 80px;
		text-align: center;
	}

	.active-levels {
		display: flex;
		flex-direction: column;
		gap: 2px;
		align-items: flex-end;
	}

	.level-indicator {
		font-size: 10px;
		color: var(--text-muted);
		background: var(--background-secondary);
		padding: 2px 6px;
		border-radius: 2px;
		transition: opacity 0.4s ease-in-out;
		text-transform: capitalize;
	}

	/* Level-specific styling */
	.millennium {
		stroke-width: 3;
	}
	.century {
		stroke-width: 2.5;
	}
	.decade {
		stroke-width: 2;
	}
	.year {
		stroke-width: 2;
	}
	.month {
		stroke-width: 1.5;
	}
	.day {
		stroke-width: 1;
	}
	.hour {
		stroke-width: 0.5;
	}
</style>
