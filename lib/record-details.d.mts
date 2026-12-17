export type DetailDraft={model:string;start:string;notes:string;number:string;amount:string;interval:string};
export function detailDraft(kind:string,row:object):DetailDraft;
export function detailPayload(kind:string,draft:DetailDraft,endDate:string|null):Record<string,string|number|null>;
