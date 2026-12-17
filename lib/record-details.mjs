const text=v=>String(v??"").trim();
const nullable=(v,max)=>text(v).slice(0,max)||null;
export function detailDraft(kind,row){
 return {model:text(row.model),start:text(kind==="assets"?row.purchased_on:row.starts_on),notes:text(row.notes),number:text(row.policy_number),amount:text(row.coverage_amount),interval:text(row.interval_days)};
}
function validDate(value){
 if(!value)return null;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value))throw new Error("Invalid date.");
 const d=new Date(value+"T00:00:00Z");
 if(!Number.isFinite(d.valueOf())||d.toISOString().slice(0,10)!==value)throw new Error("Invalid date.");
 return value;
}
export function detailPayload(kind,draft,endDate){
 if(kind==="assets"||kind==="insurance_policies"){
  const start=validDate(text(draft.start));
  if(start&&endDate&&start>endDate)throw new Error("Start date cannot be after expiry.");
  if(kind==="assets")return {model:nullable(draft.model,200),purchased_on:start,notes:nullable(draft.notes,1000)};
  const amount=text(draft.amount);
  if(amount&&!/^\d{1,12}(\.\d{1,2})?$/.test(amount))throw new Error("Enter a valid coverage amount.");
  return {policy_number:nullable(draft.number,120),coverage_amount:amount?Number(amount):null,starts_on:start};
 }
 if(kind==="home_services"){
  const interval=text(draft.interval);
  if(interval&&(!/^\d+$/.test(interval)||Number(interval)<1||Number(interval)>36500))throw new Error("Enter a service interval from 1 to 36500 days.");
  return {interval_days:interval?Number(interval):null};
 }
 throw new Error("Unknown record type.");
}
