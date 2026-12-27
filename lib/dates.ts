export const dayKey = (date: Date | string) => new Date(date).toLocaleDateString("en-CA");

export const longDay = (date: Date | string) =>
  new Date(date).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });

export const shortDay = (date: Date | string) => new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export const clock = (date: Date | string) => new Date(date).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

export const lastDays = (count: number, today = new Date()) =>
  Array.from({ length: count }, (_, index) => {
    const day = new Date(today);
    day.setDate(today.getDate() - (count - 1 - index));
    return day;
  });

export function greeting(hour = new Date().getHours()) {
  if (hour < 12) return "Good morning,";
  return hour < 18 ? "Good afternoon," : "Good evening,";
}
