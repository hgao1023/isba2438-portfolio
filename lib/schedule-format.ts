import type { Language } from "@/lib/content";
import type { ScheduleSlot } from "@/lib/schedule";

export function formatScheduleParts(
  slot: ScheduleSlot,
  lang: Language,
): { dateDisplay: string; timeDisplay: string } {
  const locale = lang === "zh" ? "zh-CN" : "en-US";
  const start = new Date(`${slot.date}T${slot.startTime}:00`);
  const end = new Date(`${slot.date}T${slot.endTime}:00`);

  const dateDisplay = start.toLocaleDateString(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
  const timeDisplay = `${start.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" })} – ${end.toLocaleTimeString(locale, { hour: "numeric", minute: "2-digit" })}`;

  return { dateDisplay, timeDisplay };
}
