<script lang="ts">
	import Timeline from "./Timeline.svelte";

	// Example date range - 6 months
	const startDate = new Date("2024-01-01");
	const endDate = new Date("2024-06-30");

	const margin = { top: 80, right: 40, bottom: 40, left: 50 };
</script>

<div class="timeline-container">
	<h3>Timeline Component Example</h3>
	<p>Scroll to zoom, drag to pan. Center point stays fixed during zoom.</p>

	<Timeline width={1200} height={764} {margin} {startDate} {endDate} />

	<div class="controls">
		<p>Features:</p>
		<ul>
			<li>✅ No D3 dependency - pure Svelte</li>
			<li>✅ SVG-based rendering</li>
			<li>✅ All layers in single SVG</li>
			<li>✅ Fixed center point during zoom</li>
			<li>✅ Density-based layer visibility</li>
			<li>✅ Mouse wheel zoom + horizontal scroll pan</li>
			<li>✅ Pinch to zoom on touch devices</li>
		</ul>

		<div class="interaction-guide">
			<p><strong>Desktop:</strong></p>
			<ul>
				<li>Vertical scroll/wheel: Zoom in/out at cursor position</li>
				<li>Horizontal scroll or Shift+scroll: Pan left/right</li>
				<li>Drag: Pan timeline around</li>
			</ul>
			<p>
				<strong>Touch:</strong> Pinch gesture to zoom, single finger drag to pan
			</p>
		</div>
	</div>
</div>

<style>
	.timeline-container {
		padding: 20px;
		font-family:
			system-ui,
			-apple-system,
			sans-serif;
	}

	.controls {
		margin-top: 20px;
		padding: 15px;
		background: #f5f5f5;
		border-radius: 8px;
	}

	.controls ul {
		margin: 10px 0;
		padding-left: 20px;
	}

	.controls li {
		margin: 5px 0;
	}

	.interaction-guide {
		margin-top: 15px;
		padding: 10px;
		background: #e8f4fd;
		border-radius: 4px;
		border-left: 4px solid #0066cc;
	}

	.interaction-guide p {
		margin: 5px 0;
		font-size: 14px;
	}

	.interaction-guide ul {
		margin: 5px 0 10px 20px;
		padding: 0;
	}

	.interaction-guide li {
		margin: 3px 0;
		font-size: 13px;
	}
</style>

