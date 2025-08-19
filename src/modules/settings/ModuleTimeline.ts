// 모든 타임 라인의 정보는 해당 파일에 존재하며 
// timeline -> gesture -> zoom
// timeline -> viewport 
import { derived, writable } from "svelte/store"

import { Day } from "@/utils/date"
import type { Viewport } from "@modules/settings/ModuleViewPort"
import { Bind, type Writable } from "@modules/commons"

interface TimelineSettings {
	scale: number
	viewportDateInterval: {
		fromDateTime: Day,
		toDateTime: Day,
	},
	viewport: Viewport
}

class ModuleTimeline {
	private _set: Writable<TimelineSettings>["set"]
	private _update: Writable<TimelineSettings>["update"]
	public subscribe: Writable<TimelineSettings>["subscribe"]

	constructor() {
		const { set, update, subscribe } = writable<TimelineSettings>()
		this._set = set
		this._update = update
		this.subscribe = subscribe

		this._set({
			scale: 1,
			viewportDateInterval: {
				fromDateTime: new Day(),
				toDateTime: new Day(),
			},
			viewport: {
				left: 0,
				width: 0,
				top: 0,
				height: 0,
				offsetLeft: 0
			}
		})
	}

	@Bind
	set scale(value: number) {
		this._update((settings) => {
			settings.scale = value
			return settings
		})
	}

	set viewport(viewport: Viewport) {
		this._update((settings) => {
			settings.viewport = viewport
			return settings
		})
	}

	get $scale() {
		return derived(this, ($timeline) => $timeline.scale)
	}


	get $viewport() {
		return derived(this, ($timeline) => $timeline.viewport)
	}

	get $viewportWidth() {
		return derived(this, ($timeline) => $timeline.viewport.width * 2.5)
	}

	get viewportDateInterval() {
		return derived(this, ($timeline) => $timeline.viewportDateInterval)
	}

}

export type { TimelineSettings, ModuleTimeline }

export const timeLineStore = new ModuleTimeline()
