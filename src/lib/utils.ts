import { format, parseISO } from "date-fns";
import { ko } from "date-fns/locale";

export function formatDateKorean(dateStr: string): string {
  const date = parseISO(dateStr);
  return format(date, "yyyy년 M월 d일 (EEE)", { locale: ko });
}

export function formatMonthKorean(dateStr: string): string {
  const date = parseISO(dateStr);
  return format(date, "yyyy년 M월", { locale: ko });
}

export function getVisitorId(): string {
  if (typeof window === "undefined") return "";
  let id = localStorage.getItem("dreami_visitor_id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("dreami_visitor_id", id);
  }
  return id;
}

export const CATEGORIES = [
  { value: "daily", label: "일상", emoji: "🐾" },
  { value: "walk", label: "산책", emoji: "🚶" },
  { value: "treats", label: "간식", emoji: "🦴" },
  { value: "bath", label: "목욕", emoji: "🛁" },
  { value: "vet", label: "병원", emoji: "🏥" },
  { value: "anniversary", label: "기념일", emoji: "🎂" },
] as const;

export function getCategoryLabel(value: string): { label: string; emoji: string } {
  const cat = CATEGORIES.find((c) => c.value === value);
  return cat ?? { label: value, emoji: "🐾" };
}
