export class Day {
	private date: Date;

	// constructor(year: number, month: number, day: number);
	constructor(yOrDate?: number | Date, m?: number, d?: number) {
		if (yOrDate === undefined) {

			this.date = new Date();
		}
		else if (yOrDate instanceof Date)
			this.date = new Date(yOrDate.getFullYear(), yOrDate.getMonth(), yOrDate.getDate());
		else
			this.date = new Date(yOrDate, (m ?? 1) - 1, d ?? 1);
	}

	static today(): Day {
		return new Day(new Date());
	}

	getTime(): number {
		return this.date.getTime();
	}

	add(unit: 'day' | 'days' | 'month' | 'months' | 'year' | 'years', amount: number): Day {
		const d = new Date(this.date);
		switch (unit) {
			case 'day':
			case 'days':
				d.setDate(d.getDate() + amount);
				break;
			case 'month':
			case 'months':
				d.setMonth(d.getMonth() + amount);
				break;
			case 'year':
			case 'years':
				d.setFullYear(d.getFullYear() + amount);
				break;
			default:
				throw new Error(`Unsupported unit: ${unit}`);
		}
		return new Day(d);
	}

	subtract(unit: 'day' | 'days' | 'month' | 'months' | 'year' | 'years', amount: number): Day {
		return this.add(unit, -amount);
	}

	count(unit: 'day' | 'month' | 'year', to?: Day): number {
		const from = this.toDate();

		if (to) {
			const toDate = to.toDate();
			if (unit === 'day') return Math.floor((toDate.getTime() - from.getTime()) / 86400000);
			if (unit === 'month') return (toDate.getFullYear() - from.getFullYear()) * 12 + (toDate.getMonth() - from.getMonth());
			if (unit === 'year') return toDate.getFullYear() - from.getFullYear();
		} else {
			if (unit === 'day') return new Date(this.getYear(), this.getMonth(), 0).getDate();
			if (unit === 'month') return 12;
		}

		throw new Error(`Unsupported or undefined usage of unit: ${unit}`);
	}

	isBefore(other: Day): boolean {
		return this.date < other.date;
	}

	isAfter(other: Day): boolean {
		return this.date > other.date;
	}

	toDate(): Date {
		return new Date(this.date);
	}

	toString(): string {
		return this.date.toISOString().split('T')[0];
	}

	getYear(): number {
		return this.date.getFullYear();
	}

	getMonth(): number {
		return this.date.getMonth() + 1;
	}

	getDay(): number {
		return this.date.getDate();
	}

	getDayOfWeek(): number {
		return this.date.getDay(); // 0 = Sunday
	}
}
