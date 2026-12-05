import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { RecordPicker } from "@/components/ui/record-picker";
import { type AccountData, type Item, type Job, type Match, type Page, type Task, taskFailure, taskLabels } from "@/lib/api";
import { Content, Empty, Feedback, Heading, control, useLoad, usePage } from "@/lib/workspace";
import { useRun } from "./WorkspaceRecords";

const stack = "flex flex-col gap-4";
const statuses = ["queued", "running", "completed", "failed"];

function MatchCard({ report }: { report: Match }) {
  const job = useLoad<Item<Job>>("/jobs/" + report.jobId);
  return <Card className={stack}><div className="flex flex-wrap items-center gap-3">
    <Link className="font-bold" to={"/dashboard/jobs/"+report.jobId}>{job.value?.data.title ?? "View matched role"}</Link>
    <Badge tone="primary">{report.score}/100</Badge>
  </div><p className="break-words">{report.explanation}</p></Card>;
}
function MatchList({ matches }: { matches: Match[] }) {
  return matches.length ? matches.map(report => <MatchCard key={report.jobId} report={report} />) :
    <Empty>No recent listings matched this run. <Link className="underline" to="/dashboard/jobs">Browse jobs</Link>.</Empty>;
}
export function Recommendations() {
  const resource=useLoad<Page<Task>>("/agent-tasks?type=job-matching&status=completed&limit=1");
  const run=useRun();
  return <><Heading title="Recommendations"><Button loading={run.busy} onClick={() => void run.queue({type:"job-matching"})}>Run job matching</Button></Heading>
    <Feedback error={run.error} /><Content resource={resource}>{({data}) => data[0]?.result?.matches ?
      <><Link className="underline" to={"/dashboard/activity/"+data[0]._id}>View completed run</Link><MatchList matches={data[0].result.matches} /></> :
      <Empty>Run job matching to see recommendations for your profile.</Empty>}</Content></>;
}
const idOrEmpty = (value: string | null) => /^[0-9a-f]{24}$/i.test(value ?? "") ? value ?? "" : "";
const assistantTypes = Object.keys(taskLabels).filter(type=>type!=="job-discovery");
export function Assistant() {
  const [params]=useSearchParams();
  return <AssistantForm key={params.toString()} initial={params} />;
}
function AssistantForm({initial}:{initial:URLSearchParams}) {
  const requested=initial.get("task")??"";
  const [type,setType]=useState(assistantTypes.includes(requested)?requested:"career-guidance");
  const [job,setJob]=useState(idOrEmpty(initial.get("job")));
  const [resume,setResume]=useState(idOrEmpty(initial.get("resume")));
  const [consent,setConsent]=useState(false);
  const run=useRun();
  const resumeTask=type.startsWith("resume-");
  const interview=type==="interview-preparation";
  const blocked=resumeTask && (!resume || !consent) || interview && !job;
  return <><Heading title="AI assistant" /><Card tone="sticker"><form className={stack} onSubmit={event=>{
    event.preventDefault(); if(blocked) return;
    const fields=new FormData(event.currentTarget);
    void run.queue({type,...(type==="career-guidance"&&{question:fields.get("question")}),
      ...(resumeTask&&{resumeId:resume,allowExternalAI:consent}),...((resumeTask||interview)&&job&&{jobId:job})});
  }}>
    <label>Task<select className={control} value={type} disabled={run.busy} onChange={event=>{setType(event.target.value);setConsent(false);}}>
      {assistantTypes.map(key=><option key={key} value={key}>{taskLabels[key]}</option>)}
    </select></label>
    {type==="career-guidance" && <label>Your question<textarea className={control} name="question" rows={4} maxLength={2000} required /></label>}
    {resumeTask && <><RecordPicker kind="resumes" value={resume} onChange={value=>{setResume(value);setConsent(false);}} required disabled={run.busy} />
      <label className="flex items-center gap-2"><input type="checkbox" checked={consent} onChange={event=>setConsent(event.target.checked)} /> Allow the configured AI provider to analyze this resume.</label></>}
    {(resumeTask||interview)&&<RecordPicker kind="jobs" value={job} onChange={setJob} required={interview} disabled={run.busy} />}
    <Feedback error={run.error} /><div><Button type="submit" loading={run.busy} disabled={blocked}>Run task</Button></div>
  </form></Card></>;
}
function TaskRows({tasks,empty}:{tasks:Task[];empty:string}) {
  return tasks.length ? tasks.map(task=><Link key={task._id} to={"/dashboard/activity/"+task._id}><Card interactive className="flex flex-wrap items-center justify-between gap-3">
    <span className="font-bold">{taskLabels[task.type]??task.type}</span><Badge>{task.status}</Badge></Card></Link>) : <Empty>{empty}</Empty>;
}
export function Activity() {
  const [type,setType]=useState("");
  const [status,setStatus]=useState("");
  const resource=usePage<Task>("/agent-tasks",{...(type&&{type}),...(status&&{status})});
  return <><Heading title="Agent activity"><ButtonLink variant="ghost" to="/dashboard/assistant">Run a task</ButtonLink></Heading>
    <Card className="grid gap-3 sm:grid-cols-2">
      <label>Task type<select className={control} value={type} onChange={event=>{resource.reset();setType(event.target.value);}}>
        <option value="">All tasks</option>{Object.entries(taskLabels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label>
      <label>Status<select className={control} value={status} onChange={event=>{resource.reset();setStatus(event.target.value);}}>
        <option value="">All statuses</option>{statuses.map(value=><option key={value}>{value}</option>)}</select></label>
    </Card><Content resource={resource}>{({data})=><TaskRows tasks={data} empty={type||status?"No runs match these filters.":"No agent runs yet."}/>}</Content>{resource.pager}</>;
}
export function Discovery() {
  const account=useLoad<AccountData>("/profile");
  const history=usePage<Task>(account.value?.capabilities?.jobDiscovery ? "/agent-tasks" : "", {type:"job-discovery"});
  const run=useRun();
  return <><Link to="/dashboard/jobs">Discover jobs</Link><Heading title="Job discovery" />
    <Content resource={account}>{({capabilities})=>capabilities?.jobDiscovery ? <>
      <Card className={stack}><p>{capabilities.discoveryConfigured?"Import listings from the configured public job boards.":"No job boards are configured. Ask your administrator to connect a board."}</p>
        <Feedback error={run.error} /><div><Button loading={run.busy} disabled={!capabilities.discoveryConfigured} onClick={()=>void run.queue({type:"job-discovery"})}>Run job discovery</Button></div></Card>
      <Content resource={history}>{({data})=><TaskRows tasks={data} empty="No discovery runs yet." />}</Content>{history.pager}
    </>:<Empty>Job discovery is available to operator accounts.</Empty>}</Content></>;
}
export function TaskDetail() {
  const {id}=useParams();
  const resource=useLoad<Item<Task>>("/agent-tasks/"+id);
  const task=resource.value?.data;
  const {reload}=resource;
  const run=useRun();
  useEffect(()=>{
    if(task?.status!=="queued"&&task?.status!=="running")return;
    const timer=window.setTimeout(reload,1800);
    return ()=>window.clearTimeout(timer);
  },[task,reload]);
  return <><Link to="/dashboard/activity">All agent runs</Link><Content resource={resource}>{({data})=><>
    <Heading title={taskLabels[data.type]??data.type}><Badge>{data.status}</Badge></Heading>
    {data.status==="queued"&&<Empty>Waiting for an available worker.</Empty>}
    {data.status==="running"&&<Empty>The worker is processing your request.</Empty>}
    {data.status==="failed"&&<Card className={stack}>
      <Feedback error={taskFailure(data.error)} />
      {data.type.startsWith("resume-")?<ButtonLink variant="ghost" to={"/dashboard/assistant?"+new URLSearchParams({
        task:data.type,resume:String(data.input?.resumeId??""),job:String(data.input?.jobId??""),
      })}>Review inputs and retry</ButtonLink>:<div><Button loading={run.busy} onClick={()=>void run.queue({...data.input,type:data.type})}>Run again</Button></div>}
      <Feedback error={run.error} />
    </Card>}
    {data.result?.matches && (data.result.matches.length ? <MatchList matches={data.result.matches} /> :
      <Card className={stack}>
        <p>{data.result?.search?.availableListings === 0 ? 'No current listings are available. A connected job board needs to be refreshed.' :
          'No titles matched this role on the connected job boards. Try a broader role or browse available listings.'}</p>
        <Feedback error={run.error} />
        <div className="flex flex-wrap gap-3">
          <Button loading={run.busy} onClick={() => void run.queue({ ...data.input, type: "job-matching" })}>Run this search again</Button>
          <ButtonLink variant="ghost" to="/dashboard/jobs">Browse jobs</ButtonLink>
        </div>
      </Card>)}
    {data.result?.text&&<Card className="whitespace-pre-wrap break-words">{data.result.text}</Card>}
    {data.result?.byStatus&&<Card className={stack}><h2 className="font-bold">{data.result.total} tracked applications</h2>
      {Object.entries(data.result.byStatus).map(([key,count])=><p key={key}>{key} · {count}</p>)}
      <Link to="/dashboard/applications">Open application tracker</Link></Card>}
    {data.result?.sources&&<Card className={stack}><h2 className="font-bold">{data.result.listings} listings processed</h2>
      {data.result.sources.map(source=><p key={source.board}>{source.board} · {source.status}</p>)}
      <Link to="/dashboard/jobs">Browse jobs</Link></Card>}
    {data.result?.matched!==undefined&&<Card>{data.result.optedOut?"Scheduled alerts are disabled. ":data.result.matched+" eligible matches. "}
      <Link className="underline" to={data.result.optedOut?"/dashboard/profile":"/dashboard/notifications"}>{data.result.optedOut?"Open profile":"View notifications"}</Link></Card>}
  </>}</Content></>;
}
