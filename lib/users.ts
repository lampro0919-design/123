export const USERS = {
  웅덩: {
    displayName: "웅덩",
    quickWorkTimes: ["08:00", "08:10", "08:40", "08:50"],
    defaultOffset: 40,
    defaultWakeOffset: 30,
  },
  문도: {
    displayName: "문도",
    quickWorkTimes: ["08:20", "08:30"],
    defaultOffset: 55,
    defaultWakeOffset: 30,
  },
} as const;

export type UserSettings = {
  quickWorkTimes: string[];
  defaultOffset: number;
  defaultWakeOffset: number;
};

export type UserId = keyof typeof USERS;
export const DEFAULT_USER: UserId = "웅덩";
export const USER_COOKIE = "current_user";

export function isValidUser(val: string | undefined): val is UserId {
  return val === "웅덩" || val === "문도";
}
