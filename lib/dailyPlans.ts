import { supabase } from "./supabase";
import type { DailyPlan, DailyPlanInput } from "./types";

function mapRow(row: Record<string, unknown>): DailyPlan {
  return {
    id: row.id as string,
    date: row.date as string,
    dayType: row.day_type as DailyPlan["dayType"],
    workStart: row.work_start as string | null,
    commuteOffsetMinutes: row.commute_offset_minutes as number,
    lunchMenu: row.lunch_menu as string | null,
    dinnerMenu: row.dinner_menu as string | null,
    exerciseTime: row.exercise_time as string | null,
    exerciseMemo: row.exercise_memo as string | null,
    mainEvent: row.main_event as string | null,
    memo: row.memo as string | null,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

export async function getDailyPlan(date: string): Promise<DailyPlan | null> {
  const { data, error } = await supabase
    .from("daily_plans")
    .select("*")
    .eq("date", date)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return mapRow(data);
}

export async function getMonthlyPlans(year: number, month: number): Promise<DailyPlan[]> {
  const m = String(month).padStart(2, "0");
  const start = `${year}-${m}-01`;
  const end = `${year}-${m}-31`;
  const { data, error } = await supabase
    .from("daily_plans")
    .select("*")
    .gte("date", start)
    .lte("date", end)
    .order("date");
  if (error) throw error;
  return (data || []).map(mapRow);
}

export async function upsertDailyPlan(input: DailyPlanInput): Promise<DailyPlan> {
  const payload = {
    date: input.date,
    day_type: input.dayType,
    work_start: input.workStart || null,
    commute_offset_minutes: input.commuteOffsetMinutes ?? 40,
    lunch_menu: input.lunchMenu || null,
    dinner_menu: input.dinnerMenu || null,
    exercise_time: input.exerciseTime || null,
    exercise_memo: input.exerciseMemo || null,
    main_event: input.mainEvent || null,
    memo: input.memo || null,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("daily_plans")
    .upsert(payload, { onConflict: "date" })
    .select()
    .single();

  if (error) throw error;
  return mapRow(data);
}
