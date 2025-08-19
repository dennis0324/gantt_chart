import { ItemView, WorkspaceLeaf, TFile } from "obsidian";
import { GanttCalendarView } from "./GanttCalendarView";
// import { ZoomHandler } from "@/modules/settings/ModuleZoom";

import type { ViewState, ViewStateResult } from "obsidian";
import type { GanttChartPlugin } from "../main";
import { mount, unmount } from "svelte";

export const VIEW_TYPE_GANTT = "gantt-chart-view";

type GanttChartViewState = ViewState & {
	file?: string | null; // Optional file path
};

type GanttChartViewResult = ViewStateResult & {
	file?: TFile | null; // Optional file reference
};

interface GanttTask {
	id: string;
	name: string;
	startDate: Date;
	endDate: Date;
	progress: number; // 0-100
	dependencies: string[];
	color: string;
	description?: string;
}

interface GanttMetaData {
	startDate: string;
	endDate: string;
	scale: number;
}
interface GanttMarkdownData {
	tasks: GanttTask[];
	metadata: GanttMetaData;
}

export class GanttChartView extends ItemView {
	ganttCalendar: ReturnType<typeof GanttCalendarView> | undefined;
	file: TFile | null = null;
	plugin: GanttChartPlugin;
	tasks: GanttTask[] = [];
	metadata: GanttMetaData = {} as GanttMetaData;
	// zoomHandler: ZoomHandler;

	constructor(leaf: WorkspaceLeaf, plugin: GanttChartPlugin) {
		super(leaf);
		this.plugin = plugin;
		// this.zoomHandler = new ZoomHandler();
	}

	getMetaData(): GanttMetaData {
		return this.metadata
	}

	getViewType(): string {
		return VIEW_TYPE_GANTT;
	}
	getDisplayText(): string {
		if (this.file) {
			return this.file.basename;
		}
		return "Gantt Chart";
	}

	getState(): any {
		return {
			file: this.file?.path || null,
		};
	}

	async setState(
		state: GanttChartViewState,
		result: GanttChartViewResult,
	): Promise<void> {
		await super.setState(state, result);

		// Set the file if provided in state
		if (state?.file) {
			this.file = this.plugin.app.vault.getAbstractFileByPath(
				state.file,
			) as TFile;
		}
	}
	onload() {
		super.onload();
	}

	async onOpen() {
		super.onOpen();
		// Attach the Svelte component to the ItemViews content element and provide the needed props.
		this.ganttCalendar = mount(GanttCalendarView, {
			target: this.contentEl,
			props: {
				view: this,
				// zoomHandler: this.zoomHandler
			},
		});

		this.addAction("edit", "Switch to Text View", async () => {
			if (this.file) {
				// Set flag to prevent auto-switch back to gantt
				(this.plugin as any).skipAutoSwitch = true;
				await this.leaf.setViewState({
					type: "markdown",
					state: { file: this.file.path },
					active: true,
				});
			}
		});
	}

	async onClose() {
		if (this.ganttCalendar) {
			unmount(this.ganttCalendar);
		}
	}

	parseMarkdownToTasks(content: string): GanttMarkdownData {
		const lines = content.split("\n");
		const tasks: GanttTask[] = [];
		let metadata = {
			startDate: this.startDate.toISOString().split("T")[0],
			endDate: this.endDate.toISOString().split("T")[0],
			scale: this.scale,
		};

		let currentTask: Partial<GanttTask> = {};
		let inTaskBlock = false;

		for (const line of lines) {
			const trimmed = line.trim();

			// Parse metadata
			if (trimmed.startsWith("startDate:")) {
				metadata.startDate = trimmed.split(":")[1].trim();
			} else if (trimmed.startsWith("endDate:")) {
				metadata.endDate = trimmed.split(":")[1].trim();
			} else if (trimmed.startsWith("scale:")) {
				metadata.scale = parseFloat(trimmed.split(":")[1].trim());
			}

			// Parse tasks
			if (trimmed.startsWith("## ")) {
				// Save previous task
				if (currentTask.id) {
					tasks.push(currentTask as GanttTask);
				}
				// Start new task
				currentTask = {
					id:
						Date.now().toString() +
						Math.random().toString(36).substr(2, 9),
					name: trimmed.substring(3),
					dependencies: [],
					progress: 0,
					color: "#3498db",
				};
				inTaskBlock = true;
			} else if (inTaskBlock && trimmed.includes(":")) {
				const [key, value] = trimmed.split(":").map((s) => s.trim());
				switch (key.toLowerCase()) {
					case "start":
						currentTask.startDate = new Date(value);
						break;
					case "end":
						currentTask.endDate = new Date(value);
						break;
					case "progress":
						currentTask.progress = parseInt(value.replace("%", ""));
						break;
					case "color":
						currentTask.color = value;
						break;
					case "dependencies":
						currentTask.dependencies = value
							? value.split(",").map((s) => s.trim())
							: [];
						break;
					case "description":
						currentTask.description = value;
						break;
				}
			}
		}



	}
}
