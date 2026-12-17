const tables=new Set(["households","household_members","assets","insurance_policies","home_services","reminders","service_visits"]);
const rpc=new Set(["create_household_invite","accept_household_invite","list_household_invites","list_household_members","revoke_household_invite","change_household_member_role","record_service_visit","register_push_device","unregister_push_device"]);
export function allowedDataPath(path,method){
 if(!Array.isArray(path))return false;
 if(path.length===1&&tables.has(path[0]))return ["GET","HEAD","POST","PATCH","DELETE"].includes(method);
 return path.length===2&&path[0]==="rpc"&&rpc.has(path[1])&&method==="POST";
}
