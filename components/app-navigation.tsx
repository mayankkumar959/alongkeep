"use client";
export type Screen="home"|"things"|"reminders"|"papers"|"settings";
const screens: {id:Screen;label:string;path:string}[]=[
 {id:"home",label:"Home",path:"M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"},
 {id:"things",label:"Things",path:"M4 7h16v14H4z M2 3h20v4H2z M9 11h6"},
 {id:"reminders",label:"Reminders",path:"M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4"},
 {id:"papers",label:"Papers",path:"M5 3h10l4 4v14H5z M14 3v5h5 M8 12h8 M8 16h8"},
 {id:"settings",label:"Settings",path:"M4 7h16 M4 12h16 M4 17h16 M8 4v6 M16 9v6 M10 14v6"}
];
export default function AppNavigation({screen,onChange,owner,disabled=false}:{screen:Screen;onChange:(s:Screen)=>void;owner:boolean;disabled?:boolean}){
 return <nav className="app-nav" aria-label="Main navigation">
 {screens.filter(s=>owner||s.id!=="papers").map(s=><button key={s.id} type="button" disabled={disabled} aria-current={screen===s.id?"page":undefined} onClick={()=>onChange(s.id)}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={s.path}/></svg><span>{s.label}</span></button>)}</nav>
}
