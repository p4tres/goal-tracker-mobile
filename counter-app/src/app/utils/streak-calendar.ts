import type { Entry } from "../models/entry";

export type DayStatus = 'ok' | 'relapse' | 'none' | 'future';

export interface CalendarDay{
    day: number;
    status: DayStatus;
    isToday: boolean;
}

export interface CalendarMonth {
    label: string;
    leadingBlanks: number;
    days: CalendarDay[];
    okCount: number;
    relapseCount: number;
}

function dayKey(date: string | Date): string {
    const d = new Date(date);
    return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export function buildMonth(entries: Entry[], year: number, month: number, today = new Date()): CalendarMonth {
    const statusByDay = new Map<string, 'ok' | 'relapse'>();
    for (const entry of entries){
        if (entry.data.status){
            statusByDay.set(dayKey(entry.date), entry.data.status);
        }
    }

    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days: CalendarDay[] = [];

    for (let day = 1; day <= daysInMonth; day++){
        const date = new Date(year, month, day);
        const status: DayStatus = date > todayStart ? 'future' : (statusByDay.get(dayKey(date)) ?? 'none');
        days.push({ day, status, isToday: date.getTime() === todayStart.getTime() });
    }

    const firstWeekday = new Date(year, month, 1).getDay();

    return {
        label: new Date(year, month, 1).toLocaleDateString('sk-SK', { month: 'long', year: 'numeric' }),
        leadingBlanks: (firstWeekday + 6) % 7,
        days,
        okCount: days.filter((d) => d.status === 'ok').length,
        relapseCount: days.filter((d) => d.status === 'relapse').length,
    };
}