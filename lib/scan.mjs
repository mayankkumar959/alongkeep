export const MAX_SCAN_BYTES=3*1024*1024;
export const scanKinds=["assets","insurance_policies","home_services","unknown"];
function clean(value,max){return typeof value==="string"?value.trim().slice(0,max):""}
export function normalizeScan(value){
 if(!value||typeof value!=="object"||Array.isArray(value))throw new Error("Invalid scan result.");
 const kind=scanKinds.includes(value.kind)?value.kind:"unknown";
 let date=clean(value.date,10);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date!==value.date?.trim())date="";
 if(date){const d=new Date(date+"T00:00:00Z");if(!Number.isFinite(d.valueOf())||d.toISOString().slice(0,10)!==date)date=""}
 const detail=clean(value.detail,120);
 return {kind,name:clean(value.name,200),detail:kind==="home_services"&&!["amc","lpg","maintenance","other"].includes(detail)? "":detail,extra:clean(value.extra,120),date};
}
