export function assert<T>(val: T, message?: string): asserts val is NonNullable<T> {
	if (val === null || val === undefined) {
		throw new Error(message ?? 'Assertion failed: value is null or undefined');
	}
}
