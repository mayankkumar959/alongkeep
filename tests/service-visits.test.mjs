import {test} from "node:test";
import assert from "node:assert/strict";
import {indiaDate,visitPayload} from "../lib/service-visits.mjs";
const now=new Date("2026-12-17T19:00:00Z");
test("India calendar date rolls over at local midnight",()=>assert.equal(indiaDate(now),"2026-12-18"));
test("visit validates date and amount",()=>{assert.deepEqual(visitPayload("2026-12-18","200.50"," refilled ",now),{p_date:"2026-12-18",p_cost:200.5,p_notes:"refilled"});for(const d of ["2026-02-30","2026-12-19","1899-01-01"])assert.throws(()=>visitPayload(d,"","",now));for(const c of ["-1","1.123","10000000000"])assert.throws(()=>visitPayload("2026-12-18",c,"",now));});
