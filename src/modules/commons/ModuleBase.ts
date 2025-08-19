import { writable } from 'svelte/store';


export type Writable<T> = ReturnType<typeof writable<T>>;

export class Callable<T extends Function> extends Function {
	constructor(f: T) {
		super()
		Object.setPrototypeOf(f, new.target.prototype)
		return f
	}
}


export class ModuleBase<T> {
	private _set: Writable<T>["set"];
	private _update: Writable<T>["update"];
	public subscribe: Writable<T>["subscribe"];

	constructor(value: T) {
		const { subscribe, set, update } = writable<T>(value);
		this.subscribe = subscribe;
		this._set = set;
		this._update = update;
	}
}


export class ModuleCallable<T extends (...args: any[]) => void, V> extends Callable<T> {
	protected _set: Writable<V>["set"];
	protected _update: Writable<V>["update"];
	public subscribe: Writable<V>["subscribe"];

	constructor(f: T, value: V) {
		super(f)


		const { subscribe, set, update } = writable<V>(value);
		this.subscribe = subscribe;
		this._set = set;
		this._update = update;
	}
}
