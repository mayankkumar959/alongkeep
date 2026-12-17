export function toLocalDateTime(value) {
 const d = new Date(value);
 if (!Number.isFinite(d.getTime())) throw new Error("Invalid reminder date.");
 const pad = n => String(n).padStart(2,"0");
 return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join("-")+"T"+pad(d.getHours())+":"+pad(d.getMinutes());
}
export function reminderTimestamp(value) {
 if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) throw new Error("Choose a valid date and time.");
 const d = new Date(value);
 if (!Number.isFinite(d.getTime()) || toLocalDateTime(d)!==value) throw new Error("Choose a valid local date and time.");
 return d.toISOString();
}
export function reminderStatus(row, now = new Date()) {
 if(row.completed_at) return "Completed";
 const time = Date.parse(row.due_at);
 if(!Number.isFinite(time)) return "Invalid date";
 return time <= now.getTime() ? "Overdue" : "Upcoming";
}
export function reminderPayload(title,localDate) {
 const clean=title.trim();
 if(!clean||clean.length>200) throw new Error("Enter a title between 1 and 200 characters.");
 return {title:clean,due_at:reminderTimestamp(localDate)};
}
