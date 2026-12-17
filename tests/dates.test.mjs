import {test} from "node:test";
import assert from "node:assert/strict";
import {daysUntil,dueStatus} from "../lib/dates.mjs";
const today=new Date(2026,11,17,14);
test("calendar days and statuses",()=>{
 assert.equal(daysUntil("2026-12-17",today),0);
 assert.equal(dueStatus("2026-12-17",today),"Due today");
 assert.equal(dueStatus("2026-12-16",today),"Overdue");
 assert.equal(dueStatus("2027-01-16",today),"Due soon");
 assert.equal(dueStatus("2027-01-17",today),"Active");
});
test("invalid and absent dates",()=>{
 for(const d of [null,"","2026-02-30","2026-13-01","junk"]) assert.equal(daysUntil(d,today),null);
});
