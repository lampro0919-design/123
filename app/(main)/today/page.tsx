import { redirect } from "next/navigation";
import { getTodayString } from "@/lib/date";

export default function TodayPage() {
  redirect(`/day/${getTodayString()}`);
}
