import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import type { Item, Job, Resume } from "@/lib/api";
import { Content, Feedback, control, useLoad, usePage } from "@/lib/workspace";

const stack = "flex flex-col gap-4";
export function RecordPicker({ kind,value,onChange,required,disabled }: {
  kind:"jobs"|"resumes"; value:string; onChange:(value:string)=>void; required?:boolean; disabled?:boolean;
}) {
  const [draft,setDraft]=useState("");
  const [q,setQuery]=useState("");
  const resource=usePage<Job|Resume>("/"+kind,q ? {q} : {});
  const offPage=value && !resource.value?.data.some(item=>item._id===value);
  const selected=useLoad<Item<Job|Resume>>(offPage ? "/"+kind+"/"+value : undefined);
  const name=(item:Job|Resume)=>"name" in item ? item.name : item.title+" · "+item.company;
  const search=()=>{resource.reset();setQuery(draft.trim());};
  return <div className={stack}>
    {kind==="jobs" && <div className="flex flex-wrap items-end gap-2">
      <Field label="Search job titles" value={draft} maxLength={100} onChange={event=>setDraft(event.target.value)}
        onKeyDown={event=>{if(event.key==="Enter"){event.preventDefault();search();}}} />
      <Button type="button" variant="ghost" onClick={search}>Search</Button>
    </div>}
    <Content resource={resource}>{({data})=><><label>{kind==="jobs" ? (required?"Job listing":"Job listing (optional)") : "Saved resume"}
      <select className={control} value={value} onChange={event=>onChange(event.target.value)} required={required} disabled={disabled}>
        <option value="">{required ? "Choose a record" : "None"}</option>
        {offPage && <option value={value}>{selected.value?.data ? name(selected.value.data) : "Previously selected record"}</option>}
        {data.map(item=><option key={item._id} value={item._id}>{name(item)}</option>)}
      </select></label>
      {data.length===0 && <p className="text-sm text-ink-500">{kind==="resumes" ? <Link className="underline" to="/dashboard/resumes">Upload a resume first</Link>:"No job listings found."}</p>}
      {resource.pager}</>}</Content>
    {offPage && selected.error && <Feedback error="That record is unavailable. Choose another one." />}
  </div>;
}
