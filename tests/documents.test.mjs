import {test} from "node:test";
import assert from "node:assert/strict";
import {validateDocument,documentName,displayDocumentName,isDocumentSignature,MAX_DOCUMENT_BYTES} from "../lib/documents.mjs";
const id="12345678-1234-1234-1234-123456789abc";
test("allowlisted formats and size limits",()=>{
 assert.equal(validateDocument({name:"bill.pdf",type:"application/pdf",size:10}),"pdf");
 for(const file of [{type:"text/html",size:10},{type:"image/svg+xml",size:10},{type:"image/png",size:0},{type:"image/png",size:MAX_DOCUMENT_BYTES+1}])assert.throws(()=>validateDocument(file));
});
test("safe names cannot introduce a storage path",()=>{
 const name=documentName({name:"../../invoice <script>.pdf",type:"application/pdf",size:8},id);
 assert.equal(name,id+"_invoice-script.pdf");
 assert.equal(displayDocumentName(name),"invoice-script.pdf");
 assert.throws(()=>documentName({name:"bill.pdf",type:"application/pdf",size:8},"../bad"));
});
test("reject mislabeled files",()=>{
 assert.equal(isDocumentSignature(Uint8Array.from([37,80,68,70,45]),"application/pdf"),true);
 assert.equal(isDocumentSignature(Uint8Array.from([60,104,116,109,108]),"application/pdf"),false);
 assert.equal(isDocumentSignature(Uint8Array.from([137,80,78,71,13,10,26,10]),"image/png"),true);
 assert.equal(isDocumentSignature(new Uint8Array(0),"image/jpeg"),false);
});
