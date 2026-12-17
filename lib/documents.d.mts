export const MAX_DOCUMENT_BYTES:number;
export const DOCUMENT_TYPES:Record<string,string>;
export function validateDocument(file:Pick<File,"name"|"type"|"size">):string;
export function documentName(file:Pick<File,"name"|"type"|"size">,id:string):string;
export function displayDocumentName(name:string):string;
export function isDocumentSignature(bytes:Uint8Array,type:string):boolean;
