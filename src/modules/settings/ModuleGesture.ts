import { Bind, type Writable } from "@/modules/commons";
import { zoomStore } from "./ModuleZoomPan";

interface GestureSettings {


}

class ModuleGesture {
	private _set: Writable<GestureSettings>["set"];
	private _update: Writable<GestureSettings>["update"];
	public subscribe: Writable<GestureSettings>["subscribe"];
	constructor() { }


	@Bind
	handleGesture(e: WheelEvent) {
		zoomStore.handleWheel(e);
	}






}

export const gestureStore = new ModuleGesture();
