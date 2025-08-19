export type Optional<T> = T | null | undefined;

export type ClassProperties<C> = {
	[Key in keyof C as C[Key] extends Function ? never : Key]: C[Key]
}


