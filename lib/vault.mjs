export const VAULT_LIMIT=3*1024*1024;
export const VAULT_COUNT=50;
export function validUuid(value){return typeof value==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(value)}
export function validPaperName(value){return typeof value==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}_[a-zA-Z0-9_-]{1,80}\.(pdf|jpg|png|webp)$/.test(value)}
export function paperKey(home,name){if(!validUuid(home)||!validPaperName(name))throw new Error("Invalid document path.");return home+"/"+name}
