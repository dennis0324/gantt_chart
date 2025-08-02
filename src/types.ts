import type { PaneType, WorkspaceMobileDrawer, WorkspaceTabs } from "obsidian";

declare module "obsidian" {
	interface WorkspaceLeaf {
		openTabSettingsLastOpenType?: PaneTypePatch;
		pinned: boolean;
	}

	interface WorkspaceParent {
		removeChild(leaf: WorkspaceLeaf): void;
		insertChild(index: number, leaf: WorkspaceLeaf): void;
		selectTabIndex(index: number): void;
		children: WorkspaceItem[];
	}

	interface WorkspaceTabs {
		children: WorkspaceLeaf[];
	}

	interface WorkspaceMobileDrawer {
		children: WorkspaceLeaf[];
	}
}

export type PaneTypePatch = PaneType | "same";

export const PLUGIN_VIEW_TYPES: Record<string, string[]> = {
	md: ["excalidraw", "kanban", "gantt-chart-view"],
};

export type TabGroup = WorkspaceTabs | WorkspaceMobileDrawer;
