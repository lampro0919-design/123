import type { UserId, UserSettings } from "./users";
import { sbGetSettings, sbSaveSettings } from "./supabaseStorage";

export async function getSettings(userId: UserId): Promise<UserSettings> {
  return sbGetSettings(userId);
}

export async function saveSettings(userId: UserId, settings: Partial<UserSettings>): Promise<UserSettings> {
  return sbSaveSettings(userId, settings);
}
