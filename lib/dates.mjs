export function daysUntil(date, today = new Date()) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const target = new Date(date + "T00:00:00Z");
  if (!Number.isFinite(target.valueOf()) || target.toISOString().slice(0,10) !== date) return null;
  const now = Date.UTC(today.getFullYear(),today.getMonth(),today.getDate());
  return Math.round((target.valueOf()-now)/86400000);
}
export function dueStatus(date, today = new Date()) {
  const n=daysUntil(date,today);
  if(n===null)return "No date";
  if(n<0)return "Overdue";
  if(n===0)return "Due today";
  if(n<=30)return "Due soon";
  return "Active";
}
