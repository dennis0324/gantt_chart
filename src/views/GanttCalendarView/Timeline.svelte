<script lang="ts">
	import { onMount, createEventDispatcher } from "svelte";

	export let width = 1200;
	export let height = 320;
	export let margin = { top: 80, right: 40, bottom: 40, left: 50 };
	export let startDate: Date;
	export let endDate: Date;
	export let deviceType: "mac" | "mobile" | "desktop" = "desktop";
	let translateX = 0;
	// export let setTranslateX: (value: number) => void;

	const dispatch = createEventDispatcher();
	const MS_PER_HOUR = 1000 * 60 * 60;
	const MS_PER_DAY = 1000 * 60 * 60 * 24;

	let svgElement: SVGSVGElement;
	let scale = 1;
	let isDragging = false;
	let lastPointerX = 0;
	let centerX = width / 2;

	// Pinch gesture tracking
	let touches: Map<number, { x: number; y: number }> = new Map();
	let initialDistance = 0;
	let initialScale = 1;

	// Time range calculations
	$: totalTimeSpan = endDate.getTime() - startDate.getTime();
	$: pixelsPerMs = (width - margin.left - margin.right) / totalTimeSpan;
	$: scaledPixelsPerMs = pixelsPerMs * scale;
	$: density = Math.abs(1 / scaledPixelsPerMs) / MS_PER_HOUR;

	// Convert time to screen x position
	function timeToX(time: Date): number {
		const timeOffset = time.getTime() - startDate.getTime();
		return margin.left + timeOffset * scaledPixelsPerMs + translateX;
	}

	// Convert screen x to time
	function xToTime(x: number): Date {
		const timeOffset = (x - margin.left - translateX) / scaledPixelsPerMs;
		return new Date(startDate.getTime() + timeOffset);
	}

	// Density-based configuration finder
	function findDensityConfig(densityMap: [number, any][], value: number) {
		for (const [limit, config] of densityMap) {
			if (value < limit) return config;
		}
		return densityMap[densityMap.length - 1][1];
	}

	// Time interval generators (replacing D3 time intervals)
	function generateYearTicks(
		start: Date,
		end: Date,
		interval: "month" | "year",
	) {
		const ticks: Date[] = [];
		let current = new Date(start);

		if (interval === "month") {
			current.setUTCDate(1);
			current.setUTCHours(0, 0, 0, 0);

			while (current <= end) {
				ticks.push(new Date(current));
				current.setUTCMonth(current.getUTCMonth() + 1);
			}
		} else {
			current.setUTCMonth(0, 1);
			current.setUTCHours(0, 0, 0, 0);

			while (current <= end) {
				ticks.push(new Date(current));
				current.setUTCFullYear(current.getUTCFullYear() + 1);
			}
		}

		return ticks;
	}

	function generateDayTicks(
		start: Date,
		end: Date,
		interval: "day" | "month" | "quarter",
	) {
		const ticks: Date[] = [];
		let current = new Date(start);

		if (interval === "day") {
			current.setUTCHours(0, 0, 0, 0);

			while (current <= end) {
				ticks.push(new Date(current));
				current.setUTCDate(current.getUTCDate() + 1);
			}
		} else if (interval === "month") {
			current.setUTCDate(1);
			current.setUTCHours(0, 0, 0, 0);

			while (current <= end) {
				ticks.push(new Date(current));
				current.setUTCMonth(current.getUTCMonth() + 1);
			}
		} else {
			// quarter
			current.setUTCMonth(Math.floor(current.getUTCMonth() / 3) * 3, 1);
			current.setUTCHours(0, 0, 0, 0);

			while (current <= end) {
				ticks.push(new Date(current));
				current.setUTCMonth(current.getUTCMonth() + 3);
			}
		}

		return ticks;
	}

	function generateWeekTicks(start: Date, end: Date) {
		const ticks: Date[] = [];
		let current = new Date(start);

		// Set to Monday
		const dayOfWeek = current.getUTCDay();
		const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
		current.setUTCDate(current.getUTCDate() - daysToMonday);
		current.setUTCHours(0, 0, 0, 0);

		while (current <= end) {
			ticks.push(new Date(current));
			current.setUTCDate(current.getUTCDate() + 7);
		}

		return ticks;
	}

	function generateHourTicks(
		start: Date,
		end: Date,
		interval: 1 | 2 | 4 | 6 | 12 = 1,
	) {
		const ticks: Date[] = [];
		let current = new Date(start);

		// Round down to nearest hour
		current.setUTCMinutes(0, 0, 0);

		while (current <= end) {
			ticks.push(new Date(current));
			current.setUTCHours(current.getUTCHours() + interval);
		}

		return ticks;
	}

	// Format functions
	function formatYear(date: Date, isStartOfYear: boolean): string {
		if (isStartOfYear) {
			return `${date.getUTCFullYear()} – ${date.toLocaleDateString("en", { month: "long", timeZone: "UTC" })}`;
		}
		return date.toLocaleDateString("en", { month: "long", timeZone: "UTC" });
	}

	function formatDay(date: Date): string {
		return date.getUTCDate().toString();
	}

	function formatMonth(
		date: Date,
		format: "full" | "short" | "letter",
	): string {
		if (format === "full")
			return date.toLocaleDateString("en", { month: "long", timeZone: "UTC" });
		if (format === "short")
			return date.toLocaleDateString("en", { month: "short", timeZone: "UTC" });
		return date
			.toLocaleDateString("en", { month: "long", timeZone: "UTC" })
			.charAt(0);
	}

	function formatQuarter(date: Date): string {
		const quarter = Math.floor(date.getUTCMonth() / 3) + 1;
		return `Q${quarter}`;
	}

	function getWeekNumber(date: Date): number {
		const start = new Date(date.getUTCFullYear(), 0, 1);
		const days = Math.floor((date.getTime() - start.getTime()) / MS_PER_DAY);
		return Math.ceil((days + start.getDay() + 1) / 7);
	}

	function formatHour(date: Date, format: "24h" | "12h" | "short"): string {
		const hour = date.getUTCHours();

		if (format === "24h") {
			return hour.toString().padStart(2, "0") + ":00";
		} else if (format === "12h") {
			const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
			const ampm = hour < 12 ? "AM" : "PM";
			return `${hour12}:00 ${ampm}`;
		} else {
			// short
			return hour.toString();
		}
	}

	// Layer generators
	$: yearlyTicks = (() => {
		const config = findDensityConfig(
			[
				[3, { interval: "month", format: "mixed" }],
				[Infinity, { interval: "year", format: "year" }],
			],
			density,
		);

		const ticks = generateYearTicks(startDate, endDate, config.interval);
		return ticks
			.map((tick) => ({
				x: timeToX(tick),
				label:
					config.format === "year"
						? tick.getUTCFullYear().toString()
						: formatYear(
								tick,
								tick.getUTCMonth() === 0 && tick.getUTCDate() === 1,
							),
			}))
			.filter(
				(tick) => tick.x >= margin.left && tick.x <= width - margin.right,
			);
	})();

	$: dailyTicks = (() => {
		const config = findDensityConfig(
			[
				[1, { interval: "day", format: "day" }],
				[3, { interval: "day", format: "none" }],
				[8, { interval: "month", format: "full" }],
				[13, { interval: "month", format: "short" }],
				[22, { interval: "month", format: "letter" }],
				[33, { interval: "quarter", format: "quarter" }],
				[Infinity, { interval: "quarter", format: "none" }],
			],
			density,
		);

		let ticks;
		if (config.interval === "day") {
			ticks = generateDayTicks(startDate, endDate, "day");
		} else if (config.interval === "month") {
			ticks = generateDayTicks(startDate, endDate, "month");
		} else {
			ticks = generateDayTicks(startDate, endDate, "quarter");
		}

		return ticks
			.map((tick) => ({
				x: timeToX(tick),
				label:
					config.format === "day"
						? formatDay(tick)
						: config.format === "full"
							? formatMonth(tick, "full")
							: config.format === "short"
								? formatMonth(tick, "short")
								: config.format === "letter"
									? formatMonth(tick, "letter")
									: config.format === "quarter"
										? formatQuarter(tick)
										: "",
			}))
			.filter(
				(tick) => tick.x >= margin.left && tick.x <= width - margin.right,
			);
	})();

	$: weeklyTicks = (() => {
		const config = findDensityConfig(
			[
				[10, { format: "week" }],
				[33, { format: "none" }],
				[Infinity, { format: "none" }],
			],
			density,
		);

		const ticks = generateWeekTicks(startDate, endDate);
		return ticks
			.map((tick) => ({
				x: timeToX(tick),
				label: config.format === "week" ? getWeekNumber(tick).toString() : "",
				visible: density <= 33,
			}))
			.filter(
				(tick) => tick.x >= margin.left && tick.x <= width - margin.right,
			);
	})();

	$: hourlyTicks = (() => {
		const config = findDensityConfig(
			[
				[0.02, { interval: 1, format: "24h" }],
				[0.1, { interval: 1, format: "24h" }],
				[0.3, { interval: 2, format: "24h" }],
				[0.6, { interval: 4, format: "short" }],
				[1.2, { interval: 6, format: "short" }],
				[2.5, { interval: 12, format: "short" }],
				[Infinity, { interval: 12, format: "none" }],
			],
			density,
		);

		if (config.format === "none") {
			return [];
		}

		const ticks = generateHourTicks(startDate, endDate, config.interval);
		return ticks
			.map((tick) => ({
				x: timeToX(tick),
				label: config.format !== "none" ? formatHour(tick, config.format) : "",
				visible: density <= 2.5,
			}))
			.filter(
				(tick) => tick.x >= margin.left && tick.x <= width - margin.right,
			);
	})();

	$: gridTicks = (() => {
		const config = findDensityConfig(
			[
				[0.002, { type: "hour", interval: 1 }],
				[0.015, { type: "hour", interval: 2 }],
				[0.125, { type: "hour", interval: 6 }],
				[1, "day"],
				[8, "week"],
				[22, "month"],
				[Infinity, "quarter"],
			],
			density,
		);

		let ticks;
		if (typeof config === "object" && config.type === "hour") {
			ticks = generateHourTicks(startDate, endDate, config.interval);
		} else if (config === "day") {
			ticks = generateDayTicks(startDate, endDate, "day");
		} else if (config === "week") {
			ticks = generateWeekTicks(startDate, endDate);
		} else if (config === "month") {
			ticks = generateDayTicks(startDate, endDate, "month");
		} else {
			ticks = generateDayTicks(startDate, endDate, "quarter");
		}

		return ticks
			.map((tick) => ({
				x: timeToX(tick),
			}))
			.filter(
				(tick) => tick.x >= margin.left && tick.x <= width - margin.right,
			);
	})();

	$: yearlyGridTicks = (() => {
		const config = findDensityConfig(
			[
				[3, "month"],
				[Infinity, "year"],
			],
			density,
		);

		const ticks = generateYearTicks(startDate, endDate, config);
		return ticks
			.map((tick) => ({
				x: timeToX(tick),
			}))
			.filter(
				(tick) => tick.x >= margin.left && tick.x <= width - margin.right,
			);
	})();

	// Helper functions for pinch gestures
	function getDistance(
		touch1: { x: number; y: number },
		touch2: { x: number; y: number },
	): number {
		const dx = touch2.x - touch1.x;
		const dy = touch2.y - touch1.y;
		return Math.sqrt(dx * dx + dy * dy);
	}

	function getCenterPoint(
		touch1: { x: number; y: number },
		touch2: { x: number; y: number },
	): { x: number; y: number } {
		return {
			x: (touch1.x + touch2.x) / 2,
			y: (touch1.y + touch2.y) / 2,
		};
	}

	// Mouse/touch event handlers
	function handlePointerDown(event: PointerEvent) {
		event.preventDefault();
		const rect = svgElement.getBoundingClientRect();
		const touch = {
			x: event.clientX - rect.left,
			y: event.clientY - rect.top,
		};

		touches.set(event.pointerId, touch);

		if (touches.size === 1) {
			// Single touch - start dragging
			isDragging = true;
			lastPointerX = event.clientX;
			svgElement.setPointerCapture(event.pointerId);
		} else if (touches.size === 2) {
			// Two touches - start pinch gesture
			isDragging = false;
			const touchArray = Array.from(touches.values());
			initialDistance = getDistance(touchArray[0], touchArray[1]);
			initialScale = scale;

			// Update center point to the center of the two touches
			const center = getCenterPoint(touchArray[0], touchArray[1]);
			centerX = center.x;
		}
	}

	function handlePointerMove(event: PointerEvent) {
		console.log("Pinch gesture detected", touches);
		if (!isDragging && touches.size < 2) return;

		event.preventDefault();
		const rect = svgElement.getBoundingClientRect();
		const touch = {
			x: event.clientX - rect.left,
			y: event.clientY - rect.top,
		};

		touches.set(event.pointerId, touch);

		if (touches.size === 1 && isDragging) {
			// Single touch drag
			const deltaX = event.clientX - lastPointerX;
			translateX += deltaX;
			// setTranslateX(translateX);
			lastPointerX = event.clientX;
		} else if (touches.size === 2) {
			console.log("Pinch gesture detected");
			// Pinch gesture
			const touchArray = Array.from(touches.values());
			const currentDistance = getDistance(touchArray[0], touchArray[1]);
			const currentCenter = getCenterPoint(touchArray[0], touchArray[1]);

			if (initialDistance > 0) {
				// Calculate zoom factor
				const zoomFactor = currentDistance / initialDistance;
				const newScale = Math.max(
					0.1,
					Math.min(200, initialScale * zoomFactor),
				);

				// Store the old scale
				const oldScale = scale;

				// Calculate the center position relative to the current translation
				const centerRelativeX =
					(currentCenter.x - margin.left - translateX) / oldScale;

				// Apply the new scale
				scale = newScale;

				// Adjust translateX so the point under the finger center doesn't move
				translateX = currentCenter.x - margin.left - centerRelativeX * newScale;
				// setTranslateX(translateX);
			}
		}
	}

	function handlePointerUp(event: PointerEvent) {
		touches.delete(event.pointerId);

		if (touches.size === 0) {
			// No more touches
			isDragging = false;
			initialDistance = 0;
			initialScale = 1;
			svgElement.releasePointerCapture?.(event.pointerId);
		} else if (touches.size === 1) {
			// Back to single touch - resume dragging
			const remainingTouch = Array.from(touches.values())[0];
			isDragging = true;
			lastPointerX = event.clientX;
			centerX = width / 2; // Reset center to middle of screen
		}
	}

	function handleWheel(event: WheelEvent) {
		event.preventDefault();

		// Only handle wheel events if not in middle of pinch gesture
		if (touches.size >= 2) return;

		if (deviceType === "mac") {
			// Mac: pinch gestures are handled separately, horizontal scroll moves timeline
			if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
				// Horizontal scroll - pan left/right
				translateX -= event.deltaX;
			}
		} else if (deviceType === "mobile") {
			// Mobile: touch gestures are handled separately via pointer events
			// Wheel events are less common on mobile, but handle as horizontal scroll
			if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
				translateX -= event.deltaX;
			}
		} else {
			// Desktop: shift + scroll to move horizontally, scroll to zoom
			const isHorizontalScroll =
				event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY);

			if (isHorizontalScroll) {
				// Horizontal scroll - pan left/right
				const panDelta = event.deltaX !== 0 ? event.deltaX : event.deltaY;
				translateX -= panDelta;
			} else {
				// Vertical scroll - zoom in/out
				const rect = svgElement.getBoundingClientRect();
				const mouseX = event.clientX - rect.left;

				// Calculate zoom factor
				const zoomFactor = event.deltaY > 0 ? 0.9 : 1.1;
				const newScale = Math.max(0.1, Math.min(200, scale * zoomFactor));

				// Store the old scale
				const oldScale = scale;

				// Calculate the mouse position relative to the current translation
				const mouseRelativeX = (mouseX - margin.left - translateX) / oldScale;

				// Apply the new scale
				scale = newScale;

				// Adjust translateX so the point under the mouse cursor doesn't move
				translateX = mouseX - margin.left - mouseRelativeX * newScale;
			}
		}
	}

	function handleGestureStart(event: any) {
		console.log("Gesture start detected", event);

		if (deviceType === "mac") {
			console.log("asdf");
			event.preventDefault();
			initialScale = scale;
		}
	}

	function handleGestureChange(event: any) {
		if (deviceType === "mac") {
			event.preventDefault();
			const newScale = Math.max(0.1, Math.min(200, initialScale * event.scale));

			// Get mouse position for zoom center
			const rect = svgElement.getBoundingClientRect();
			const mouseX = event.clientX - rect.left;

			// Store the old scale
			const oldScale = scale;

			// Calculate the mouse position relative to the current translation
			const mouseRelativeX = (mouseX - margin.left - translateX) / oldScale;

			// Apply the new scale
			scale = newScale;

			// Adjust translateX so the point under the mouse cursor doesn't move
			translateX = mouseX - margin.left - mouseRelativeX * newScale;
		}
	}

	function handleGestureEnd(event: any) {
		if (deviceType === "mac") {
			event.preventDefault();
		}
	}

	function reset() {
		scale = 1;
		translateX = 0;
		// setTranslateX(translateX);
	}

	onMount(() => {
		centerX = width / 2;
	});
</script>

<svg
	bind:this={svgElement}
	{width}
	{height}
	viewBox="0 0 {width} {height}"
	class="timeline"
	on:pointerdown={handlePointerDown}
	on:pointermove={handlePointerMove}
	on:pointerup={handlePointerUp}
	on:pointercancel={handlePointerUp}
	on:wheel={handleWheel}
	on:gesturestart={deviceType === "mac" ? handleGestureStart : null}
	on:gesturechange={deviceType === "mac" ? handleGestureChange : null}
	on:gestureend={deviceType === "mac" ? handleGestureEnd : null}
	style=" height: auto; transform: translateX({translateX}px); cursor: {isDragging &&
	touches.size <= 1
		? 'grabbing'
		: 'grab'}; touch-action: none; "
>
	<!-- Yearly Grid -->
	<g class="yearly-grid" transform="translate(0,{margin.top})">
		{#each yearlyGridTicks as tick}
			<line
				x1={tick.x}
				y1="0"
				x2={tick.x}
				y2={height - margin.top - margin.bottom}
				stroke="#e0e0e0"
				stroke-width="1"
			/>
		{/each}
	</g>

	<!-- Grid -->
	<g class="grid" transform="translate(0,{margin.top})">
		{#each gridTicks as tick}
			<line
				x1={tick.x}
				y1="0"
				x2={tick.x}
				y2={height - margin.top - margin.bottom}
				stroke="#f0f0f0"
				stroke-width="0.5"
			/>
		{/each}
	</g>

	<!-- Yearly Axis -->
	<g class="yearly" transform="translate(0,{margin.top - 60})">
		{#each yearlyTicks as tick}
			<g>
				<line
					x1={tick.x}
					y1="-10"
					x2={tick.x}
					y2="8"
					stroke="#333"
					stroke-width="1.5"
				/>
				<text
					x={tick.x + 8}
					y="0"
					text-anchor="start"
					font-size="14"
					font-weight="600"
					fill="#333"
				>
					{tick.label}
				</text>
			</g>
		{/each}
	</g>

	<!-- Daily Axis -->
	<g class="daily" transform="translate(0,{margin.top - 35})">
		{#each dailyTicks as tick}
			<g>
				<line
					x1={tick.x}
					y1="-8"
					x2={tick.x}
					y2="0"
					stroke="#333"
					stroke-width="1.2"
				/>
				{#if tick.label}
					<text
						x={tick.x + 7}
						y="0"
						text-anchor="start"
						font-size="13"
						fill="#333"
					>
						{tick.label}
					</text>
				{/if}
			</g>
		{/each}
	</g>

	<!-- Weekly Axis -->
	<g class="weekly" transform="translate(0,{margin.top - 10})">
		{#each weeklyTicks as tick}
			<g>
				<line
					x1={tick.x}
					y1="-8"
					x2={tick.x}
					y2="0"
					stroke="#333"
					stroke-width="1"
					style="visibility: {tick.visible ? 'visible' : 'hidden'}"
				/>
				{#if tick.label}
					<text
						x={tick.x + 7}
						y="0"
						text-anchor="start"
						font-size="12"
						fill="#333"
					>
						{tick.label}
					</text>
				{/if}
			</g>
		{/each}
	</g>

	<!-- Hourly Axis -->
	<g class="hourly" transform="translate(0,{margin.top + 15})">
		{#each hourlyTicks as tick}
			<g>
				<line
					x1={tick.x}
					y1="0"
					x2={tick.x}
					y2="8"
					stroke="#666"
					stroke-width="0.8"
					style="visibility: {tick.visible ? 'visible' : 'hidden'}"
				/>
				{#if tick.label}
					<text
						x={tick.x + 4}
						y="20"
						text-anchor="start"
						font-size="10"
						fill="#666"
					>
						{tick.label}
					</text>
				{/if}
			</g>
		{/each}
	</g>
</svg>

<style>
	.timeline {
		user-select: none;
		overflow: hidden;
	}

	.timeline text {
		pointer-events: none;
	}
</style>
