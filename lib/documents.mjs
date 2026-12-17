export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;
export const DOCUMENT_TYPES = {"application/pdf":"pdf","image/jpeg":"jpg","image/png":"png","image/webp":"webp"};
export function validateDocument(file) {
 if (!file || !Object.hasOwn(DOCUMENT_TYPES,file.type)) throw new Error("Choose a PDF, JPEG, PNG or WebP file.");
 if (!Number.isSafeInteger(file.size) || file.size <= 0 || file.size > MAX_DOCUMENT_BYTES) throw new Error("File must be between 1 byte and 10 MB.");
 return DOCUMENT_TYPES[file.type];
}
export function documentName(file, id) {
 const ext=validateDocument(file);
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))throw new Error("Invalid document ID.");
 const clean=file.name.replace(/\.[^.]*$/,"").normalize("NFKD").replace(/[^a-zA-Z0-9 _-]/g,"").trim().replace(/ +/g,"-").slice(0,80)||"document";
 return id+"_"+clean+"."+ext;
}
export function displayDocumentName(name) {
 return name.replace(/^[0-9a-f-]{36}_/i,"");
}
export function isDocumentSignature(bytes,type){
 if(type==="application/pdf")return bytes.length>=5&&[37,80,68,70,45].every((v,i)=>bytes[i]===v);
 if(type==="image/jpeg")return bytes.length>=3&&bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
 if(type==="image/png")return bytes.length>=8&&[137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v);
 if(type==="image/webp")return bytes.length>=12&&[82,73,70,70].every((v,i)=>bytes[i]===v)&&[87,69,66,80].every((v,i)=>bytes[i+8]===v);
 return false;
}
