"use client";
import {useState} from "react";
export default function Filters({children}){
 const [open,setOpen]=useState(false);
 return <><button type="button" className="mt-4 rounded border bg-white px-4 py-2 md:hidden" aria-expanded={open} aria-controls="filter-panel" onClick={()=>setOpen(!open)}>Search filters</button>
 <div id="filter-panel" className={(open?"block":"hidden")+" md:block"}>{children}</div></>;
}
