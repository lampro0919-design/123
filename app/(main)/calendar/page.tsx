import { cookies } from "next/headers";
import { isValidUser, DEFAULT_USER } from "@/lib/users";
import { getSettings } from "@/lib/settingsStorage";
import CalendarTabs from "@/components/CalendarTabs";

export default async function CalendarPage() {
  const now = new Date();
  const c = await cookies();
  const v = c.get("current_user")?.value;
  const userId = isValidUser(v) ? v : DEFAULT_USER;
  const settings = await getSettings(userId);
  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <CalendarTabs initialYear={now.getFullYear()} initialMonth={now.getMonth() + 1} userId={userId} defaultWakeOffset={settings.defaultWakeOffset} />
    </div>
  );
}
