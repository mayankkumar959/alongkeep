import {test} from "node:test";
import assert from "node:assert/strict";
import {validUuid,validPaperName,paperKey} from "../lib/vault.mjs";
const home="12345678-1234-1234-1234-123456789abc",name=home+"_bill.pdf";
test("vault keys stay inside the selected household",()=>{assert.equal(paperKey(home,name),home+"/"+name);assert.equal(validUuid(home),true);assert.equal(validPaperName(name),true);for(const bad of ["../"+name,"a/"+name,home+"_bad.html",home+"_bad.pdf/other",home+"_bad%2f.pdf"])assert.throws(()=>paperKey(home,bad));assert.throws(()=>paperKey("../other",name));});
