export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });
}

export function formatDateShort(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("ko-KR", { month: "numeric", day: "numeric", weekday: "short" });
}

export function getTodayString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getDayOfWeek(dateStr: string): number {
  return new Date(dateStr + "T00:00:00").getDay();
}

export function getDayOfWeekLabel(dateStr: string): string {
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  return days[getDayOfWeek(dateStr)];
}

export function calcDepartureTime(workStart: string, offsetMinutes: number): string {
  const [h, m] = workStart.split(":").map(Number);
  const totalMins = h * 60 + m - offsetMinutes;
  const depH = Math.floor(((totalMins % (24 * 60)) + 24 * 60) % (24 * 60) / 60);
  const depM = ((totalMins % 60) + 60) % 60;
  return `${String(depH).padStart(2, "0")}:${String(depM).padStart(2, "0")}`;
}

export function calcWakeUpTime(departureTime: string, wakeOffsetMinutes = 30): string {
  const [h, m] = departureTime.split(":").map(Number);
  const totalMins = h * 60 + m - wakeOffsetMinutes;
  const wH = Math.floor(((totalMins % (24 * 60)) + 24 * 60) % (24 * 60) / 60);
  const wM = ((totalMins % 60) + 60) % 60;
  return `${String(wH).padStart(2, "0")}:${String(wM).padStart(2, "0")}`;
}

// toISOString()은 UTC 기준이라 KST에서 날짜가 하루 밀림 → 로컬 날짜 포맷 사용
function localDateStr(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + "T00:00:00");
  d.setDate(d.getDate() + days);
  return localDateStr(d);
}

export function getDatesBetween(start: string, end: string): string[] {
  const dates: string[] = [];
  const s = new Date(start + "T00:00:00");
  const e = new Date(end + "T00:00:00");
  if (s > e) return getDatesBetween(end, start);
  for (const d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
    dates.push(localDateStr(d));
  }
  return dates;
}

export function getMonthDates(year: number, month: number): string[] {
  const dates: string[] = [];
  const daysInMonth = new Date(year, month, 0).getDate();
  for (let d = 1; d <= daysInMonth; d++) {
    const m = String(month).padStart(2, "0");
    const day = String(d).padStart(2, "0");
    dates.push(`${year}-${m}-${day}`);
  }
  return dates;
}

export type CalendarCell = { date: string; isCurrentMonth: boolean };

export function getCalendarGrid(year: number, month: number): CalendarCell[] {
  const firstDay = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const grid: CalendarCell[] = [];

  // 앞 빈칸: 이전 달 날짜로 채움
  const { year: pY, month: pM } = month === 1 ? { year: year - 1, month: 12 } : { year, month: month - 1 };
  const prevDays = new Date(pY, pM, 0).getDate();
  for (let i = firstDay - 1; i >= 0; i--) {
    const d = prevDays - i;
    grid.push({ date: `${pY}-${String(pM).padStart(2, "0")}-${String(d).padStart(2, "0")}`, isCurrentMonth: false });
  }

  // 현재 달
  for (let d = 1; d <= daysInMonth; d++) {
    grid.push({ date: `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`, isCurrentMonth: true });
  }

  // 뒤 빈칸: 다음 달 날짜로 채움 (일요일까지)
  const { year: nY, month: nM } = month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 };
  const remainder = grid.length % 7;
  if (remainder !== 0) {
    for (let d = 1; d <= 7 - remainder; d++) {
      grid.push({ date: `${nY}-${String(nM).padStart(2, "0")}-${String(d).padStart(2, "0")}`, isCurrentMonth: false });
    }
  }
  return grid;
}

export function getPrevMonth(year: number, month: number): { year: number; month: number } {
  if (month === 1) return { year: year - 1, month: 12 };
  return { year, month: month - 1 };
}

export function getNextMonth(year: number, month: number): { year: number; month: number } {
  if (month === 12) return { year: year + 1, month: 1 };
  return { year, month: month + 1 };
}

export function formatTime(timeStr: string | null | undefined): string {
  if (!timeStr) return "";
  return timeStr.slice(0, 5);
}

export function calcDDayDiff(targetDate: string, today: string): number {
  const t = new Date(targetDate + "T00:00:00");
  const n = new Date(today + "T00:00:00");
  return Math.round((t.getTime() - n.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatDDayLabel(diff: number): string {
  if (diff === 0) return "D-day!";
  if (diff > 0) return `D-${diff}`;
  return `D+${Math.abs(diff)}`;
}
