import type {ReactNode} from "react";
const paths:Record<string,ReactNode>={
 home:<><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></>,
 things:<><rect x="3" y="7" width="18" height="14" rx="2"/><path d="M3 7 5 3h14l2 4M10 11h4"/></>,
 shield:<><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></>,
 bell:<><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
 paper:<><path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h8"/></>,
 settings:<><circle cx="12" cy="12" r="3"/><path d="m10 2-1 3-3 1-3-1-2 4 3 2v3l-2 2 2 4 3-1 3 1 1 3h3l1-3 3-1 3 1 2-4-2-2v-3l2-2-2-4-3 1-3-1-1-3z"/></>,
 plus:<path d="M12 5v14M5 12h14"/>,
 scan:<><path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M7 12h10"/><rect x="8" y="8" width="8" height="8" rx="1"/></>,
 arrow:<path d="M5 12h14m-6-6 6 6-6 6"/>, chevron:<path d="m9 18 6-6-6-6"/>, back:<path d="m14 6-6 6 6 6"/>,
 search:<><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></>,
 wrench:<path d="M14 6a5 5 0 0 0-7 6l-5 5a3 3 0 0 0 4 4l5-5a5 5 0 0 0 6-7l-3 3-2-2z"/>,
 calendar:<><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h2M14 14h2"/></>,
 logout:<><path d="M10 3H5v18h5M9 12h13m-4-4 4 4-4 4"/></>,
 check:<path d="m5 12 4 4L19 6"/>, refresh:<><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5 7a8 8 0 0 1 15 5M19 17a8 8 0 0 1-15-5"/></>, close:<path d="m6 6 12 12M18 6 6 18"/>
};
export default function Icon({name,size=20}:{name:string;size?:number}){return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">{paths[name]??paths.things}</svg>}
