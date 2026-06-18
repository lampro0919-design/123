import { cookies } from "next/headers";
import { getPlan } from "@/lib/storage";
import { isValidUser, DEFAULT_USER } from "@/lib/users";
import { getSettings } from "@/lib/settingsStorage";
import DailyPlanForm from "@/components/DailyPlanForm";

type Props = {
  params: Promise<{ date: string }>;
};

export default async function DayPage({ params }: Props) {
  const { date } = await params;
  const c = await cookies();
  const v = c.get("current_user")?.value;
  const userId = isValidUser(v) ? v : DEFAULT_USER;
  const settings = await getSettings(userId);

  let plan = null;
  try {
    plan = await getPlan(userId, date);
  } catch {}

  return (
    <div className="max-w-lg mx-auto px-4 py-6 pb-24 md:pb-6">
      <DailyPlanForm
        date={date}
        initialPlan={plan}
        defaultOffset={settings.defaultOffset}
        defaultWakeOffset={settings.defaultWakeOffset}
        quickWorkTimes={settings.quickWorkTimes}
      />
    </div>
  );
}
