export const MAX_SCAN_BYTES:number;
export const scanKinds:readonly string[];
export type ScanResult={kind:"assets"|"insurance_policies"|"home_services"|"unknown";name:string;detail:string;extra:string;date:string};
export function normalizeScan(value:unknown):ScanResult;
