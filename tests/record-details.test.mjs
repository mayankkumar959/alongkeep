import {test} from "node:test";
import assert from "node:assert/strict";
import {detailDraft,detailPayload} from "../lib/record-details.mjs";
test("asset dates and notes",()=>{const draft=detailDraft("assets",{model:"  X ",purchased_on:"2026-01-01",notes:"hello"});assert.deepEqual(detailPayload("assets",draft,"2027-01-01"),{model:"X",purchased_on:"2026-01-01",notes:"hello"});assert.throws(()=>detailPayload("assets",draft,"2025-01-01"));});
test("invalid policy amounts and service intervals",()=>{const draft=detailDraft("insurance_policies",{});assert.throws(()=>detailPayload("insurance_policies",{...draft,amount:"-1"},null));assert.equal(detailPayload("insurance_policies",{...draft,amount:"5000.50"},null).coverage_amount,5000.5);assert.throws(()=>detailPayload("home_services",{...draft,interval:"0"},null));assert.equal(detailPayload("home_services",{...draft,interval:"30"},null).interval_days,30);});
