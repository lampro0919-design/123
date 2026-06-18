import fs from "fs";
import path from "path";
import type { DailyPlan, DailyPlanInput, DayType } from "./types";
import { getDatesBetween } from "./date";
import type { UserId } from "./users";

const DATA_DIR = path.join(process.cwd(), "data");

function planFile(userId: UserId): string {
  const userFile = path.join(DATA_DIR, `plans_${userId}.json`);
  // 기존 plans.json → 웅덩 파일로 마이그레이션 (최초 1회)
  if (userId === "웅덩" && !fs.existsSync(userFile)) {
    const legacy = path.join(DATA_DIR, "plans.json");
    if (fs.existsSync(legacy)) {
      fs.copyFileSync(legacy, userFile);
    }
  }
  return userFile;
}

function ddayFile(userId: UserId): string {
  return path.join(DATA_DIR, `ddays_${userId}.json`);
}

function readAll(userId: UserId): Record<string, DailyPlan> {
  try {
    const file = planFile(userId);
    if (!fs.existsSync(file)) return {};
    return JSON.parse(fs.readFileSync(file, "utf-8"));
  } catch {
    return {};
  }
}

function writeAll(userId: UserId, data: Record<string, DailyPlan>) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(planFile(userId), JSON.stringify(data, null, 2), "utf-8");
}

export function fileGetPlan(userId: UserId, date: string): DailyPlan | null {
  return readAll(userId)[date] ?? null;
}

export function fileGetMonthPlans(userId: UserId, year: number, month: number): DailyPlan[] {
  const all = readAll(userId);
  const prefix = `${year}-${String(month).padStart(2, "0")}`;
  return Object.values(all)
    .filter((p) => p.date.startsWith(prefix))
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function fileSetRangeDayType(userId: UserId, startDate: string, endDate: string, dayType: DayType): void {
  const all = readAll(userId);
  const dates = getDatesBetween(startDate, endDate);
  const now = new Date().toISOString();
  for (const date of dates) {
    if (all[date]) {
      all[date] = { ...all[date], dayType, updatedAt: now };
    } else {
      all[date] = {
        id: crypto.randomUUID(), date, dayType,
        workStart: null, commuteOffsetMinutes: 40,
        lunchMenu: null, dinnerMenu: null,
        exerciseTime: null, exerciseMemo: null,
        mainEvent: null, memo: null,
        createdAt: now, updatedAt: now,
      };
    }
  }
  writeAll(userId, all);
}

export function fileUpdateCommute(userId: UserId, dates: string[], workStart: string | null, commuteOffsetMinutes: number): void {
  const all = readAll(userId);
  const now = new Date().toISOString();
  for (const date of dates) {
    if (all[date]) {
      all[date] = { ...all[date], workStart, commuteOffsetMinutes, updatedAt: now };
    } else {
      all[date] = {
        id: crypto.randomUUID(), date, dayType: "normal",
        workStart, commuteOffsetMinutes,
        lunchMenu: null, dinnerMenu: null,
        exerciseTime: null, exerciseMemo: null,
        mainEvent: null, memo: null,
        createdAt: now, updatedAt: now,
      };
    }
  }
  writeAll(userId, all);
}

export function fileUpsertPlan(userId: UserId, input: DailyPlanInput): DailyPlan {
  const all = readAll(userId);
  const existing = all[input.date];
  const now = new Date().toISOString();
  const plan: DailyPlan = {
    id: existing?.id ?? crypto.randomUUID(),
    date: input.date,
    dayType: input.dayType,
    customDayType: input.customDayType ?? null,
    workStart: input.workStart ?? null,
    commuteOffsetMinutes: input.commuteOffsetMinutes ?? 40,
    lunchMenu: input.lunchMenu ?? null,
    dinnerMenu: input.dinnerMenu ?? null,
    exerciseTime: input.exerciseTime ?? null,
    exerciseMemo: input.exerciseMemo ?? null,
    mainEvent: input.mainEvent ?? null,
    memo: input.memo ?? null,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
  all[input.date] = plan;
  writeAll(userId, all);
  return plan;
}

// D-day (유저별)
import type { DDay } from "./types";

function readDDays(userId: UserId): DDay[] {
  try {
    const file = ddayFile(userId);
    // 기존 ddays.json → 웅덩 파일로 마이그레이션
    if (userId === "웅덩" && !fs.existsSync(file)) {
      const legacy = path.join(DATA_DIR, "ddays.json");
      if (fs.existsSync(legacy)) fs.copyFileSync(legacy, file);
    }
    if (!fs.existsSync(file)) return [];
    return JSON.parse(fs.readFileSync(file, "utf-8"));
  } catch {
    return [];
  }
}

function writeDDays(userId: UserId, ddays: DDay[]) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(ddayFile(userId), JSON.stringify(ddays, null, 2), "utf-8");
}

export function fileGetAllDDays(userId: UserId): DDay[] {
  return readDDays(userId);
}

export function fileAddDDay(userId: UserId, dday: Omit<DDay, "id" | "createdAt">): DDay {
  const all = readDDays(userId);
  const newDDay: DDay = { ...dday, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
  writeDDays(userId, [...all, newDDay]);
  return newDDay;
}

export function fileDeleteDDay(userId: UserId, id: string): void {
  const all = readDDays(userId);
  writeDDays(userId, all.filter((d) => d.id !== id));
}
