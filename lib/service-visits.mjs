export function indiaDate(now=new Date()){
 const parts=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now);
 const get=k=>parts.find(p=>p.type===k)?.value;
 return get("year")+"-"+get("month")+"-"+get("day");
}
export function visitPayload(date,cost,notes,now=new Date()){
 if(typeof date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<"1900-01-01"||date>indiaDate(now))throw new Error("Choose a valid past or current date.");
 const d=new Date(date+"T00:00:00Z");
 if(!Number.isFinite(d.valueOf())||d.toISOString().slice(0,10)!==date)throw new Error("Invalid date.");
 const amount=cost.trim();
 if(amount&&!/^\d{1,10}(\.\d{1,2})?$/.test(amount))throw new Error("Enter a valid nonnegative cost.");
 if(notes.trim().length>500)throw new Error("Notes are too long.");
 return {p_date:date,p_cost:amount?Number(amount):null,p_notes:notes.trim()||null};
}
