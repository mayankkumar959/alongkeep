export type Household={id:string;name:string;owner_id:string};
export type Kind="assets"|"insurance_policies"|"home_services";
export type RecordRow={id:string;name:string;household_id:string;category?:string;brand?:string|null;warranty_ends_on?:string|null;insurer?:string;expires_on?:string|null;kind?:string;provider?:string|null;next_due_on?:string|null;model?:string|null;purchased_on?:string|null;notes?:string|null;policy_number?:string|null;coverage_amount?:number|null;currency?:string;starts_on?:string|null;interval_days?:number|null};
export const config={assets:{label:"Things",date:"warranty_ends_on",dateLabel:"Warranty ends",detail:"category",detailLabel:"Category",extra:"brand",extraLabel:"Brand"},insurance_policies:{label:"Insurance",date:"expires_on",dateLabel:"Policy expires",detail:"insurer",detailLabel:"Insurer",extra:null,extraLabel:""},home_services:{label:"Services",date:"next_due_on",dateLabel:"Next due",detail:"kind",detailLabel:"Service type",extra:"provider",extraLabel:"Provider"}} as const;
export const empty={name:"",detail:"",extra:"",date:""};
export const kinds=Object.keys(config) as Kind[];
export function dateOf(row:RecordRow,k:Kind){return row[config[k].date]??null}
export function errorMessage(e:unknown){return e&&typeof e==="object"&&"message" in e?String(e.message):String(e)}
