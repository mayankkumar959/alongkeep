import {test} from "node:test";
import assert from "node:assert/strict";
import {toLocalDateTime,reminderTimestamp,reminderStatus,reminderPayload} from "../lib/reminders.mjs";
test("local date conversion round trips",()=>{
 const local="2027-01-14T09:30";
 assert.equal(toLocalDateTime(reminderTimestamp(local)),local);
});
test("bad dates and blank titles are rejected",()=>{
 for(const value of ["2027-02-30T09:30","2027-01-01T25:00","", "junk"])assert.throws(()=>reminderTimestamp(value));
 assert.throws(()=>reminderPayload("   ","2027-01-01T09:30"));
 assert.equal(reminderPayload("  AC service  ","2027-01-01T09:30").title,"AC service");
});
test("completion takes priority over due time",()=>{
 const now=new Date("2027-01-14T10:00:00Z");
 assert.equal(reminderStatus({due_at:"2027-01-14T09:00:00Z",completed_at:null},now),"Overdue");
 assert.equal(reminderStatus({due_at:"2027-01-14T11:00:00Z",completed_at:null},now),"Upcoming");
 assert.equal(reminderStatus({due_at:"2027-01-14T09:00:00Z",completed_at:now.toISOString()},now),"Completed");
});
