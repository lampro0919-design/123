import { createClient } from "@supabase/supabase-js";
import type { DailyPlan, DailyPlanInput, DDay } from "./types";
import type { UserId, UserSettings } from "./users";
import { USERS } from "./users";

function sb() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

function rowToPlan(row: Record<string, unknown>): DailyPlan {
  return {
    id: row.id as string,
    date: row.date as string,
    dayType: row.day_type as DailyPlan["dayType"],
    customDayType: row.custom_day_type as string | null,
    workStart: row.work_start as string | null,
    commuteOffsetMinutes: row.commute_offset_minutes as number,
    lunchMenu: row.lunch_menu as string | null,
    dinnerMenu: row.dinner_menu as string | null,
    exerciseTime: row.exercise_time as string | null,
    exerciseMemo: row.exercise_memo as string | null,
    mainEvent: row.main_event as string | null,
    memo: row.memo as string | null,
    createdAt: (row.updated_at as string) ?? new Date().toISOString(),
    updatedAt: (row.updated_at as string) ?? new Date().toISOString(),
  };
}

export async function sbGetPlan(userId: UserId, date: string): Promise<DailyPlan | null> {
  const { data } = await sb().from("plans").select("*").eq("user_id", userId).eq("date", date).maybeSingle();
  return data ? rowToPlan(data) : null;
}

export async function sbGetMonthPlans(userId: UserId, year: number, month: number): Promise<DailyPlan[]> {
  const prefix = `${year}-${String(month).padStart(2, "0")}`;
  const { data } = await sb().from("plans").select("*").eq("user_id", userId).like("date", `${prefix}%`);
  return (data ?? []).map(rowToPlan);
}

export async function sbUpsertPlan(userId: UserId, input: DailyPlanInput): Promise<DailyPlan> {
  const { data, error } = await sb().from("plans").upsert({
    user_id: userId,
    date: input.date,
    day_type: input.dayType,
    custom_day_type: input.customDayType ?? null,
    work_start: input.workStart ?? null,
    commute_offset_minutes: input.commuteOffsetMinutes ?? 40,
    lunch_menu: input.lunchMenu ?? null,
    dinner_menu: input.dinnerMenu ?? null,
    exercise_time: input.exerciseTime ?? null,
    exercise_memo: input.exerciseMemo ?? null,
    main_event: input.mainEvent ?? null,
    memo: input.memo ?? null,
    updated_at: new Date().toISOString(),
  }, { onConflict: "user_id,date" }).select().single();
  if (error) throw error;
  return rowToPlan(data);
}

export async function sbUpdateCommute(userId: UserId, dates: string[], workStart: string | null, commuteOffsetMinutes: number): Promise<void> {
  const { data: existing } = await sb().from("plans").select("*").eq("user_id", userId).in("date", dates);
  const existingMap = new Map((existing ?? []).map((r: Record<string, unknown>) => [r.date as string, r]));
  const rows = dates.map(date => {
    const ex = existingMap.get(date);
    return {
      user_id: userId,
      date,
      day_type: (ex?.day_type as string) ?? "normal",
      custom_day_type: (ex?.custom_day_type as string | null) ?? null,
      work_start: workStart,
      commute_offset_minutes: commuteOffsetMinutes,
      lunch_menu: (ex?.lunch_menu as string | null) ?? null,
      dinner_menu: (ex?.dinner_menu as string | null) ?? null,
      exercise_time: (ex?.exercise_time as string | null) ?? null,
      exercise_memo: (ex?.exercise_memo as string | null) ?? null,
      main_event: (ex?.main_event as string | null) ?? null,
      memo: (ex?.memo as string | null) ?? null,
      updated_at: new Date().toISOString(),
    };
  });
  await sb().from("plans").upsert(rows, { onConflict: "user_id,date" });
}

export async function sbGetAllDDays(userId: UserId): Promise<DDay[]> {
  const { data } = await sb().from("ddays").select("*").eq("user_id", userId).order("target_date");
  return (data ?? []).map((row: Record<string, unknown>) => ({
    id: row.id as string,
    name: row.name as string,
    targetDate: row.target_date as string,
    color: row.color as string,
    createdAt: new Date().toISOString(),
  }));
}

export async function sbAddDDay(userId: UserId, dday: Omit<DDay, "id" | "createdAt">): Promise<DDay> {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const { data, error } = await sb().from("ddays").insert({
    id, user_id: userId, name: dday.name, target_date: dday.targetDate, color: dday.color,
  }).select().single();
  if (error) throw error;
  return { id: data.id, name: data.name, targetDate: data.target_date, color: data.color, createdAt: new Date().toISOString() };
}

export async function sbDeleteDDay(userId: UserId, id: string): Promise<void> {
  await sb().from("ddays").delete().eq("user_id", userId).eq("id", id);
}

function defaultSettings(userId: UserId): UserSettings {
  const u = USERS[userId];
  return { quickWorkTimes: [...u.quickWorkTimes], defaultOffset: u.defaultOffset, defaultWakeOffset: u.defaultWakeOffset };
}

export async function sbGetSettings(userId: UserId): Promise<UserSettings> {
  const { data } = await sb().from("settings").select("*").eq("user_id", userId).maybeSingle();
  if (!data) return defaultSettings(userId);
  return { quickWorkTimes: data.quick_work_times ?? [], defaultOffset: data.default_offset, defaultWakeOffset: data.default_wake_offset };
}

export async function sbSaveSettings(userId: UserId, settings: Partial<UserSettings>): Promise<UserSettings> {
  const current = await sbGetSettings(userId);
  const updated = { ...current, ...settings };
  await sb().from("settings").upsert({
    user_id: userId,
    default_offset: updated.defaultOffset,
    default_wake_offset: updated.defaultWakeOffset,
    quick_work_times: updated.quickWorkTimes,
  }, { onConflict: "user_id" });
  return updated;
}
