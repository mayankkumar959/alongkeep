function timestamp(value){
 const d=new Date(value);
 if(!Number.isFinite(d.getTime()))throw new Error("Invalid calendar date.");
 return d.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}Z$/,"Z");
}
function escapeText(value){
 return String(value).replace(/\\/g,"\\\\").replace(/\r\n|\r|\n/g,"\\n").replace(/;/g,"\\;").replace(/,/g,"\\,");
}
function fold(line){
 const encoder=new TextEncoder();
 let result="",current="",count=0;
 for(const ch of line){
 const length=encoder.encode(ch).length;
 if(count+length>75){result+=current+"\r\n";current=" ";count=1}
 current+=ch;count+=length;
 }
 return result+current;
}
export function calendarReminder(row,now=new Date()){
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(row.id))throw new Error("Invalid reminder ID.");
 if(row.completed_at)throw new Error("Reopen completed reminders before exporting.");
 const title=String(row.title??"").trim().slice(0,200);
 if(!title)throw new Error("Reminder title is required.");
 const start=timestamp(row.due_at);
 return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//AlongKeep//Reminder Export//EN","CALSCALE:GREGORIAN","BEGIN:VEVENT","UID:"+row.id+"@alongkeep.local","DTSTAMP:"+timestamp(now),"DTSTART:"+start,"SUMMARY:"+escapeText(title),"BEGIN:VALARM","ACTION:DISPLAY","TRIGGER:-PT15M","DESCRIPTION:"+escapeText(title),"END:VALARM","END:VEVENT","END:VCALENDAR"].map(fold).join("\r\n")+"\r\n";
}
