export function toLocalDateTime(value:string|Date):string;
export function reminderTimestamp(value:string):string;
export function reminderStatus(row:{due_at:string;completed_at:string|null},now?:Date):"Completed"|"Invalid date"|"Overdue"|"Upcoming";
export function reminderPayload(title:string,localDate:string):{title:string;due_at:string};
