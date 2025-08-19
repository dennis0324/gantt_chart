
export function Bind(
	target: any,
	propertyKey: string,
	descriptor: PropertyDescriptor
) {
	const originalMethod = descriptor.value;
	return {
		configurable: true,
		get() {
			// Bind once per instance
			const bound = originalMethod.bind(this);
			Object.defineProperty(this, propertyKey, {
				value: bound,
				configurable: true,
				writable: true,
			});
			return bound;
		},
	};
}


