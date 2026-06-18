import type { DailyPlan, DailyPlanInput, DayType, DDay } from "./types";
import type { UserId } from "./users";
import { sbGetPlan, sbGetMonthPlans, sbUpsertPlan, sbUpdateCommute, sbGetAllDDays, sbAddDDay, sbDeleteDDay } from "./supabaseStorage";

export async function getPlan(userId: UserId, date: string): Promise<DailyPlan | null> {
  return sbGetPlan(userId, date);
}

export async function getMonthPlans(userId: UserId, year: number, month: number): Promise<DailyPlan[]> {
  return sbGetMonthPlans(userId, year, month);
}

export async function savePlan(userId: UserId, input: DailyPlanInput): Promise<DailyPlan> {
  return sbUpsertPlan(userId, input);
}

export async function setRangeDayType(userId: UserId, startDate: string, endDate: string, dayType: DayType): Promise<void> {
  const { getDatesBetween } = await import("./date");
  const dates = getDatesBetween(startDate, endDate);
  await updateCommute(userId, dates, null, 40);
}

export async function updateCommute(userId: UserId, dates: string[], workStart: string | null, commuteOffsetMinutes: number): Promise<void> {
  return sbUpdateCommute(userId, dates, workStart, commuteOffsetMinutes);
}

export async function getAllDDays(userId: UserId): Promise<DDay[]> {
  return sbGetAllDDays(userId);
}

export async function addDDay(userId: UserId, dday: Omit<DDay, "id" | "createdAt">): Promise<DDay> {
  return sbAddDDay(userId, dday);
}

export async function deleteDDay(userId: UserId, id: string): Promise<void> {
  return sbDeleteDDay(userId, id);
}
