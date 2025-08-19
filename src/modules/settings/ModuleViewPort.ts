import { derived, get, writable, type Readable } from "svelte/store";
import { zoomStore } from "./ModuleZoomPan";
import { Callable } from "@modules/commons";
import type { Optional, Writable } from "@modules/commons";

export interface Viewport {
	left: number;
	width: number;
	top: number;
	height: number;
	offsetLeft: number;
}

interface ModuleViewPortSetter {
	(getter: () => Viewport | Viewport): void;
}

class ModuleViewPort extends Callable<ModuleViewPortSetter> {
	public subscribe: Writable<Optional<Viewport>>["subscribe"];
	private _set: Writable<Optional<Viewport>>["set"];
	private _update: Writable<Optional<Viewport>>["update"];

	constructor() {
		super((getter: () => Viewport | Viewport) => {
			if (typeof getter === 'function')
				this._set(getter());
			else if (getter && typeof getter === 'object')
				this._set(getter)
		})
		const { set, update, subscribe } = writable<Viewport>();
		this._set = set;
		this._update = update;
		this.subscribe = subscribe;

	}

	get width() {
		return derived(this, ($viewport) => $viewport?.width || 0)
	}

	get height(): number {
		return get(this)?.height || 0
	}

	get left(): number {
		return get(this)?.left || 0;
	}

	get leftOffset(): number {
		return get(this)?.offsetLeft || 0;
	}

	get pageScale() {
		return derived(zoomStore, ($viewPort) => $viewPort?.scale ?? 1);
	}

	get diffAmount() {
		return derived([this.width, this.pageScale], ([$width, $pageScale]) =>
			($width ?? 1) * 24 / $pageScale
		)
	}
}

export const viewPortStore = new ModuleViewPort();


