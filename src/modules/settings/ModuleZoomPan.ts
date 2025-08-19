import { get } from "svelte/store";
import { Bind } from "@modules/commons";
import { assert } from "@utils"
import { timeLineStore } from "./ModuleTimeline";

import { ModuleCallable } from "@modules/commons"

export interface ZoomSettings {
	origin: { x: number, y: number };
	translate: { x: number, y: number };
	scale: number;
}

type Optional<T> = T | null | undefined;


const WHEEL_SCALE_SPEEDUP = 2;
const WHEEL_TRANSLATION_SPEEDUP = 2;
const DELTA_LINE_MULTIPLIER = 8;
const DELTA_PAGE_MULTIPLIER = 24;
const MAX_WHEEL_DELTA = 24;

function limit(delta: number, max_delta: number) {
	return Math.sign(delta) * Math.min(max_delta, Math.abs(delta));
}

function normalizeWheel(e: WheelEvent) {
	let dx = e.deltaX;
	let dy = e.deltaY;
	if (e.shiftKey && dx === 0) {
		[dx, dy] = [dy, dx];
	}
	if (e.deltaMode === WheelEvent.DOM_DELTA_LINE) {
		dx *= DELTA_LINE_MULTIPLIER;
		dy *= DELTA_LINE_MULTIPLIER;
	} else if (e.deltaMode === WheelEvent.DOM_DELTA_PAGE) {
		dx *= DELTA_PAGE_MULTIPLIER;
		dy *= DELTA_PAGE_MULTIPLIER;
	}
	return [limit(dx, MAX_WHEEL_DELTA), limit(dy, MAX_WHEEL_DELTA)];
}


type ModuleZoomPanSetter = (doPan: Function, doZoom: Function) => void

export class ModuleZoomPan extends ModuleCallable<ModuleZoomPanSetter, Optional<ZoomSettings>> {
	private timer: Optional<NodeJS.Timeout> = null;
	private doPan: Function
	private doZoom: Function

	constructor() {
		super(
			(doPan, doZoom) => {
				this.doPan = doPan;
				this.doZoom = doZoom;
			}
			, null
		)
	}

	get settings() {
		return get(this)
	}

	@Bind
	end() {
		this._set(null);
	}

	@Bind
	handleWheel(e: WheelEvent) {
		if (e.cancelable !== false) {
			e.preventDefault();
		}

		let [dx, dy] = normalizeWheel(e);

		let settings = get<Optional<ZoomSettings>>(this);
		if (!settings) {
			settings = {
				origin: { x: e.clientX, y: e.clientY },
				scale: get(timeLineStore.$scale),
				translate: { x: 0, y: 0 }
			}
			this._set(settings)
		}

		settings = get<Optional<ZoomSettings>>(this);
		assert(settings, "settings should not be null at this point");

		if (e.ctrlKey || e.metaKey) {
			// pinch-zoom gesture
			let factor = dy <= 0 ?
				1 - WHEEL_SCALE_SPEEDUP * dy / 100 :
				1 / (1 + WHEEL_SCALE_SPEEDUP * dy / 100);
			settings = {
				origin: { x: e.clientX, y: e.clientY },
				scale: settings.scale * factor,
				translate: settings.translate
			}
		}
		else {
			settings = {
				origin: { x: e.clientX, y: e.clientY },
				scale: settings.scale,
				translate: {
					x:
						settings.translate.x -
						WHEEL_TRANSLATION_SPEEDUP * dx,
					y:
						settings.translate.y -
						WHEEL_TRANSLATION_SPEEDUP * dy
				}
			}
		}

		this._set(settings)
		timeLineStore.scale = settings.scale;
		if (this.timer) clearTimeout(this.timer);

		this.timer = setTimeout(this.end, 200)
	}

}

export const zoomStore = new ModuleZoomPan();

