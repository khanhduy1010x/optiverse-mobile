import { format, isToday, isYesterday, startOfDay } from 'date-fns';

export const formatDateTime = (timestamp: number) => {
	return format(new Date(timestamp), 'MMM d HH:mm yyyy');
}

export const formatDisplayDate = (timestamp: number) => {
	const date = new Date(timestamp);
	const day = startOfDay(date); 

	if (isToday(day)) {
		return `Today, ${format(day, 'MMM d')}`;
	} else if (isYesterday(day)) {
		return `Yesterday, ${format(day, 'MMM d')}`;
	} else {
		return format(day, 'MMM d');
	}
};

export const groupByDateForSectionList = <
	T extends Record<string, any>,
	K extends keyof T
>(
	arr: T[],
	timeKey: K
): { title: string; data: T[] }[] => {
	const grouped = arr.reduce<Record<string, T[]>>((acc, item) => {
		const timeValue = item[timeKey];
		if (typeof timeValue !== 'number') return acc;

		const key = formatDisplayDate(timeValue);
		if (!acc[key]) acc[key] = [];
		acc[key].push(item);
		return acc;
	}, {});

	return Object.keys(grouped)
		.map((key) => ({
			title: key,
			data: grouped[key].sort(
				(a, b) => (b[timeKey] as number) - (a[timeKey] as number)
			),
		}))
		.sort(
			(a, b) =>
				(b.data[0][timeKey] as number) - (a.data[0][timeKey] as number)
		);
};