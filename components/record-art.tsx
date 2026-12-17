import type {Kind,RecordRow} from "../lib/records";
export function artKind(kind:Kind,row:RecordRow){
 const s=[row.name,row.category,row.kind,row.brand].filter(Boolean).join(" ").toLowerCase();
 if(kind==="insurance_policies")return "health";
 if(/lpg|refill|gas cylinder/.test(s))return "lpg";
 if(/refrigerator|fridge/.test(s))return "fridge";
 if(/washing|laundry/.test(s))return "wm";
 if(/air condition|\bac\b/.test(s))return "ac";
 if(/purifier|\bro\b/.test(s))return "ro";
 if(/\btv\b|television/.test(s))return "tv";
 if(/inverter/.test(s))return "inverter";
 if(/geyser/.test(s))return "geyser";
 if(/mattress/.test(s))return "mattress";
 if(/mixer/.test(s))return "mixer";
 return kind==="home_services"?"service":"generic";
}
export function RecordArt({kind,row,compact=false}:{kind:Kind;row:RecordRow;compact?:boolean}){
 const art=artKind(kind,row);
 return <div className={"record-art"+(compact?" compact-art":"")} data-art={art} role="img" aria-label="Illustrative category image">{(art==="generic"||art==="service")&&<svg viewBox="0 0 64 64" width="64" height="64" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={art==="generic"?"M10 19 32 8l22 11v27L32 57 10 46z M10 19l22 12 22-12 M32 31v26 M21 14l22 12":"M38 12a13 13 0 0 0-15 17L10 42a7 7 0 0 0 10 10l13-13a13 13 0 0 0 17-15l-9 9-10-10z"}/></svg>}</div>
}
