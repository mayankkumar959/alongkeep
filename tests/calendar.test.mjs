import {test} from "node:test";
import assert from "node:assert/strict";
import {calendarReminder} from "../lib/calendar.mjs";
const row={id:"12345678-1234-1234-1234-123456789abc",title:"AC service, check; filters",due_at:"2027-01-02T09:00:00+05:30",completed_at:null};
test("UTC timestamps and escaped event text",()=>{
 const ics=calendarReminder(row,new Date("2026-12-17T00:00:00Z"));
 assert.ok(ics.includes("DTSTART:20270102T033000Z"));
 assert.ok(ics.includes("SUMMARY:AC service\\, check\\; filters"));
 assert.ok(ics.includes("TRIGGER:-PT15M"));
});
test("long Unicode lines fold safely and CRLF cannot inject properties",()=>{
 const ics=calendarReminder({...row,title:"ह".repeat(90)+"\r\nATTENDEE:test"});
 for(const line of ics.split("\r\n"))assert.ok(Buffer.byteLength(line)<=75);
 assert.ok(!ics.includes("\r\nATTENDEE:"));
});
test("completed reminders and invalid dates are rejected",()=>{
 assert.throws(()=>calendarReminder({...row,completed_at:"2026-12-17"}));
 assert.throws(()=>calendarReminder({...row,due_at:"bad"}));
});
