export type DayType =
  | "normal"
  | "business_trip"
  | "personal"
  | "important"
  | "holiday";

export type DailyPlan = {
  id: string;
  date: string;
  dayType: DayType;
  customDayType?: string | null;
  workStart: string | null;
  commuteOffsetMinutes: number;
  lunchMenu: string | null;
  dinnerMenu: string | null;
  exerciseTime: string | null;
  exerciseMemo: string | null;
  mainEvent: string | null;
  memo: string | null;
  createdAt: string;
  updatedAt: string;
};

export type DailyPlanInput = {
  date: string;
  dayType: DayType;
  customDayType?: string | null;
  workStart?: string | null;
  commuteOffsetMinutes?: number;
  lunchMenu?: string | null;
  dinnerMenu?: string | null;
  exerciseTime?: string | null;
  exerciseMemo?: string | null;
  mainEvent?: string | null;
  memo?: string | null;
};

export const DAY_TYPE_LABELS: Record<DayType, string> = {
  normal: "일반",
  business_trip: "출장",
  personal: "개인",
  important: "중요",
  holiday: "휴가",
};

export type DDay = {
  id: string;
  name: string;
  targetDate: string;
  color: string;
  createdAt: string;
};

export const DDAY_COLORS = [
  { id: "red",    bg: "bg-red-100",    text: "text-red-700",    border: "border-red-200",    label: "🔴" },
  { id: "blue",   bg: "bg-blue-100",   text: "text-blue-700",   border: "border-blue-200",   label: "🔵" },
  { id: "green",  bg: "bg-green-100",  text: "text-green-700",  border: "border-green-200",  label: "🟢" },
  { id: "yellow", bg: "bg-yellow-100", text: "text-yellow-700", border: "border-yellow-200", label: "🟡" },
  { id: "purple", bg: "bg-purple-100", text: "text-purple-700", border: "border-purple-200", label: "🟣" },
  { id: "orange", bg: "bg-orange-100", text: "text-orange-700", border: "border-orange-200", label: "🟠" },
] as const;

export type DDayColorId = typeof DDAY_COLORS[number]["id"];

export const DAY_TYPE_COLORS: Record<DayType, { bg: string; text: string; badge: string }> = {
  normal: { bg: "bg-white", text: "text-gray-700", badge: "bg-gray-100 text-gray-600" },
  business_trip: { bg: "bg-blue-50", text: "text-blue-800", badge: "bg-blue-100 text-blue-700" },
  personal: { bg: "bg-purple-50", text: "text-purple-800", badge: "bg-purple-100 text-purple-700" },
  important: { bg: "bg-red-50", text: "text-red-800", badge: "bg-red-100 text-red-700" },
  holiday: { bg: "bg-green-50", text: "text-green-800", badge: "bg-green-100 text-green-700" },
};
