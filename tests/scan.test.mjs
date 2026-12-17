import {test} from "node:test";
import assert from "node:assert/strict";
import {normalizeScan} from "../lib/scan.mjs";
test("untrusted fields and invalid dates are discarded",()=>{
 assert.deepEqual(normalizeScan({kind:"evil",name:" A ",date:"2027-02-30",detail:[],secret:"ignored"}),{kind:"unknown",name:"A",detail:"",extra:"",date:""});
 assert.equal(normalizeScan({kind:"assets",date:"2027-02-01"}).date,"2027-02-01");
 assert.equal(normalizeScan({kind:"assets",date:"2027-02-01T00:00"}).date,"");
});
test("valid service kinds only",()=>{
 assert.equal(normalizeScan({kind:"home_services",detail:"amc"}).detail,"amc");
 assert.equal(normalizeScan({kind:"home_services",detail:"not valid"}).detail,"");
 assert.throws(()=>normalizeScan(null));
});
