import { useState, type FormEvent } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api, json, queueTask, uploadResume, type AccountData, type Item, type Job, type JobSource, type Page, type Profile, type Resume, type Task, taskLabels } from "@/lib/api";
import { Content, Empty, Feedback, Heading, control, useAction, useLoad, usePage } from "@/lib/workspace";

export function useRun() {
  const action = useAction();
  const navigate = useNavigate();
  return { ...action, queue: (data: Record<string, unknown>) => action.run(async () => {
    const task = await queueTask(data);
    navigate("/dashboard/activity/" + task.data._id);
  }) };
}
const group = "flex flex-wrap items-center gap-2";
const stack = "flex flex-col gap-4";
const statuses = ["saved","applied","interview","offer","rejected","withdrawn"];
type Application = { _id: string; jobId: string; status: string; notes?: string };
type Notice = { _id: string; jobId: string; message: string; read: boolean };

export function Overview() {
  const history = useLoad<Page<Task>>("/agent-tasks?limit=5");
  const applications = useLoad<Page<Application>>("/applications?limit=50");
  return <><Heading title="Overview"><ButtonLink to="/launch">Launch agent</ButtonLink></Heading>
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {([["jobs","Find jobs","sky"],["applications","Track applications","sun"],["resumes","Manage resumes","mint"],["assistant","Ask the assistant","lilac"]] as const).map(([to,label,tint]) =>
        <Link key={to} to={to}><Card tint={tint} interactive padding="sm"><h2 className="text-base font-bold">{label}</h2></Card></Link>)}
    </div>
    <div className="grid gap-6 lg:grid-cols-2">
    <Card className={stack}><h2 className="text-lg font-extrabold">Pipeline</h2>
      <Content resource={applications}>{({data,nextCursor}) => !data.length ?
        <p className="text-sm text-ink-500">Roles you track will appear here.</p> : <>
          {nextCursor && <p className="text-xs text-ink-500">Showing the latest 50 tracked roles.</p>}
          {statuses.map(status => {
            const count = data.filter(item => item.status === status).length;
            return <div key={status}><div className="flex justify-between text-sm capitalize"><span>{status}</span><span>{count}</span></div>
              <div className="h-2 rounded-full bg-paper-200"><div className="h-2 rounded-full bg-primary-500" style={{ width: (100 * count / data.length) + "%" }} /></div>
            </div>;
          })}
        </>}</Content>
    </Card>
    <Card className={stack}><h2 className="text-lg font-extrabold">Recent activity</h2>
      <Content resource={history}>{({data}) => data.length ? data.map(task =>
        <Link key={task._id} to={"activity/" + task._id} className="flex flex-wrap items-center justify-between gap-2">
          <span>{taskLabels[task.type] ?? task.type}</span><Badge>{task.status}</Badge>
        </Link>) : <p className="text-sm text-ink-500">Your agent runs will appear here.</p>}</Content>
    </Card>
    </div>
  </>;
}

export function Jobs() {
  const [filters, setFilters] = useState<Record<string, string>>({});
  const resource = usePage<Job>("/jobs", filters);
  const account = useLoad<AccountData>("/profile");
  const sources = useLoad<{data: JobSource[]}>("/job-sources");
  const searchFields = [["q", "Job title"], ["company", "Company"], ["location", "Location"]] as const;
  return <><Heading title="Discover jobs">{account.value?.capabilities?.jobDiscovery &&
    <ButtonLink to="/dashboard/jobs/discovery" variant="ghost">Manage discovery</ButtonLink>}</Heading>
    <Content resource={sources}>{({data}) => <Card className={stack}>
      <h2 className="font-bold">Connected job sources</h2>
      <p className="text-sm text-ink-600">Listings come from these public sources. Coverage varies by employer, role and location.</p>
      <div className={group}>{data.map(source => <Badge key={source.source}>{source.company} · {source.provider} · {source.status}</Badge>)}</div>
      {!data.length && <p>No job sources are configured.</p>}
    </Card>}</Content>
    <form className="flex flex-wrap items-end gap-3" onSubmit={event => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      const next: Record<string, string> = {};
      for (const [name] of searchFields) {
        const value = String(fields.get(name) ?? "").trim();
        if (value) next[name] = value;
      }
      resource.reset();
      resource.reload();
      setFilters(next);
    }} onReset={() => { resource.reset(); resource.reload(); setFilters({}); }}>
      {searchFields.map(([name, label]) => <Field key={name} name={name} label={label} maxLength={100} />)}
      <Button type="submit">Search</Button>
      <Button type="reset" variant="ghost">Clear filters</Button>
    </form>
    <Content resource={resource}>{({data}) => data.length ? data.map(job => <Card key={job._id} className={stack}>
      <h2 className="text-lg font-extrabold"><Link to={"/dashboard/jobs/" + job._id}>{job.title}</Link></h2>
      <p className="text-sm text-ink-600">{job.company}{job.location && " · " + job.location}</p>
      {job.sourceLabel && <p className="text-xs text-ink-500">Source: {job.sourceLabel}</p>}
      <div><ButtonLink size="sm" variant="ghost" to={"/dashboard/jobs/" + job._id}>View job</ButtonLink></div>
    </Card>) : <Empty>{Object.keys(filters).length ? "No recent listings match these filters." : "No recent listings. Check again after the next job-board refresh."}</Empty>}</Content>{resource.pager}
  </>;
}
export function JobDetail() {
  const { id } = useParams();
  const resource = useLoad<Item<Job>>("/jobs/" + id);
  return <><Link to="/dashboard/jobs">All jobs</Link><Content resource={resource}>{({data:job}) => <>
    <Heading title={job.title} /><Card className={stack}><p>{job.company} · {job.location || "Location unavailable"}</p>
    {job.employmentType && <p>{job.employmentType}</p>}{job.salary && <p>{job.salary}</p>}
    {job.sourceLabel && <p className="text-sm text-ink-600">Source: {job.sourceLabel}</p>}
    {job.sourceStatus === 'unknown' && <p role="status">The source can no longer confirm availability. Check the original listing.</p>}
    {job.sourceStatus === 'closed' && <p role="status">The source reports that this listing is closed.</p>}
    <p className="whitespace-pre-wrap break-words">{job.description || "The source did not provide a description."}</p>
    {job.descriptionTruncated && <p className="text-sm text-ink-600">This description was shortened. Open the original listing for the complete text.</p>}
    <div className={group}>
      {job.url?.startsWith("https://") && <a className="font-semibold underline" href={job.url} target="_blank" rel="noreferrer">Open original listing{job.sourceLabel ? ` on ${job.sourceLabel}` : ''}</a>}
      <ButtonLink to={"/dashboard/applications?job=" + id} variant="ghost">Track this role</ButtonLink>
      <ButtonLink to={"/dashboard/assistant?task=interview-preparation&job=" + id} variant="ghost">Prepare for interview</ButtonLink>
    </div></Card></>}</Content>
  </>;
}
function ApplicationForm({ jobId, item, onSave }: { jobId: string; item?: Application; onSave: () => void }) {
  const action = useAction();
  return <form className={stack} onSubmit={event => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    void action.run(async () => { await api("/applications", json("PUT",{...data,jobId})); onSave(); }, "Application saved.");
  }}>
    <label className={stack}>Status<select className={control} name="status" defaultValue={item?.status ?? "saved"}>{statuses.map(status => <option key={status}>{status}</option>)}</select></label>
    <Field label="Notes" name="notes" defaultValue={item?.notes ?? ""} maxLength={4000} />
    <Feedback {...action} /><div><Button type="submit" size="sm" loading={action.busy}>Save application</Button></div>
  </form>;
}
function ApplicationRow({ item, reload }: { item:Application; reload: () => void }) {
  const job = useLoad<Item<Job>>("/jobs/" + item.jobId);
  const action = useAction();
  return <Card className={stack}><h2 className="text-lg font-extrabold"><Link to={"/dashboard/jobs/"+item.jobId}>{job.value?.data.title ?? "Tracked role"}</Link></h2>
    <ApplicationForm item={item} jobId={item.jobId} onSave={reload} />
    <Feedback {...action} />
    <div><Button size="sm" variant="ghost" loading={action.busy} onClick={() => {
      if (window.confirm("Remove this application?")) void action.run(async () => { await api("/applications/"+item._id,{method:"DELETE"}); reload(); });
    }}>Remove application</Button></div>
  </Card>;
}
export function Applications() {
  const [params,setParams] = useSearchParams();
  const jobId = params.get("job");
  const resource = usePage<Application>("/applications");
  const current = useLoad<Page<Application>>(jobId ? "/applications?jobId="+encodeURIComponent(jobId) : undefined);
  const job = useLoad<Item<Job>>(jobId ? "/jobs/"+encodeURIComponent(jobId) : undefined);
  const summary = useRun();
  const [notice,setNotice] = useState("");
  return <><Heading title="Applications"><Button size="sm" variant="ghost" loading={summary.busy} onClick={() => void summary.queue({type:"application-tracking"})}>Summarize applications</Button></Heading>
    <Feedback error={summary.error} notice={notice} />
    {jobId && <Content resource={job}>{({data}) => <Card className={stack}><h2 className="text-lg font-extrabold">Track {data.title}</h2>
      <Content resource={current}>{({data}) => <ApplicationForm key={jobId} item={data[0]} jobId={jobId} onSave={() => {
        setParams({}, {replace:true}); setNotice("Application saved."); resource.reset(); resource.reload();
      }} />}</Content></Card>}</Content>}
    <Content resource={resource}>{({data}) => data.length ? data.map(item => <ApplicationRow key={item._id} item={item} reload={resource.reload} />) :
      <Empty>Track a role from <Link className="underline" to="/dashboard/jobs">Discover jobs</Link> to get started.</Empty>}</Content>{resource.pager}
  </>;
}
export function Resumes() {
  const resource = usePage<Resume>("/resumes");
  const action = useAction();
  function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = new FormData(form).get("resume") as File;
    void action.run(async () => { await uploadResume(file); form.reset(); resource.reset(); resource.reload(); }, "Resume uploaded.");
  }
  return <><Heading title="Resumes" /><Card><form className={stack} onSubmit={upload}>
    <Field label="Upload a resume" helper="UTF-8 .txt, up to 32 KiB" name="resume" type="file" accept=".txt,text/plain" required />
    <div><Button type="submit" loading={action.busy}>Upload resume</Button></div>
  </form></Card><Feedback {...action} />
    <Content resource={resource}>{({data}) => data.length ? data.map(item => <Card key={item._id} className={stack}>
      <Link className="break-words font-bold" to={"/dashboard/resumes/"+item._id}>{item.name}</Link>
      <p className="text-sm text-ink-500">{Math.ceil(item.bytes/1024)} KiB</p></Card>) : <Empty>No resumes uploaded.</Empty>}</Content>{resource.pager}
  </>;
}
export function ResumeDetail() {
  const { id } = useParams();
  const metadata = useLoad<Item<Resume>>("/resumes/"+id);
  const bytes = useLoad<string>(metadata.value ? "/resumes/"+id+"/content" : undefined,true);
  const action = useAction();
  const navigate = useNavigate();
  return <><Link to="/dashboard/resumes">All resumes</Link><Content resource={metadata}>{({data}) => <>
    <Heading title={data.name} /><Card className={stack}>
      <div className={group}>
        <ButtonLink size="sm" variant="ghost" to={"/launch?resume=" + id}>Use in Launch Agent</ButtonLink>
        {["resume-analysis","resume-improvement"].map(type => <ButtonLink key={type} size="sm" variant="ghost" to={"/dashboard/assistant?task="+type+"&resume="+id}>{taskLabels[type]}</ButtonLink>)}
        <Button size="sm" variant="ghost" disabled={bytes.value === undefined} onClick={() => {
          const url=URL.createObjectURL(new Blob([bytes.value ?? ""],{type:"text/plain"})); const link=document.createElement("a");
          link.href=url; link.download=data.name; link.click(); window.setTimeout(() => URL.revokeObjectURL(url),1000);
        }}>Download</Button>
        <Button size="sm" variant="ghost" loading={action.busy} onClick={() => {
          if (window.confirm("Delete this resume?")) void action.run(async () => { await api("/resumes/"+id,{method:"DELETE"}); navigate("/dashboard/resumes"); });
        }}>Delete resume</Button>
      </div><Feedback {...action} /><Content resource={bytes}>{text => <p className="whitespace-pre-wrap break-words">{text}</p>}</Content>
    </Card></>}</Content></>;
}
export function Notifications() {
  const resource = usePage<Notice>("/notifications");
  const action = useAction();
  const run = useRun();
  return <><Heading title="Notifications"><Button loading={run.busy} onClick={() => void run.queue({type:"job-notification"})}>Check for matches</Button></Heading>
    <Feedback error={action.error ?? run.error} />
    <Content resource={resource}>{({data}) => data.length ? data.map(item => <Card key={item._id} className={stack}>
      <p>{item.message}</p><div className={group}><ButtonLink size="sm" variant="ghost" to={"/dashboard/jobs/"+item.jobId}>View job</ButtonLink>
      {item.read ? <Badge>Read</Badge> : <Button size="sm" variant="ghost" loading={action.busy} onClick={() => void action.run(async () => {
        await api("/notifications/"+item._id,json("PATCH",{read:true})); resource.reload();
      })}>Mark as read</Button>}</div></Card>) : <Empty>No notifications yet. Scheduled alerts can be enabled in <Link to="/dashboard/profile" className="underline">Profile</Link>.</Empty>}</Content>{resource.pager}
  </>;
}
function ProfileEdit({ data }: { data: AccountData["data"] }) {
  const action = useAction();
  const profile = data.profile;
  return <Card><form className={stack} onSubmit={event => {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const list = (name:string) => [...new Set(String(fields.get(name)??"").split(",").map(value=>value.trim()).filter(Boolean))];
    const next:Profile={ skills:list("skills"), locations:list("locations"), employmentTypes:list("employmentTypes"),
      yearsExperience:Number(fields.get("yearsExperience")), autoNotify:fields.has("autoNotify") };
    void action.run(() => api("/profile",json("PUT",next)),"Profile saved.");
  }}>
    <Field label="Email" value={data.email} readOnly />
    <Field label="Skills" name="skills" defaultValue={profile?.skills?.join(", ")} helper="Separate values with commas." />
    <Field label="Locations" name="locations" defaultValue={profile?.locations?.join(", ")} />
    <Field label="Employment types" name="employmentTypes" defaultValue={profile?.employmentTypes?.join(", ")} />
    <Field label="Years of experience" name="yearsExperience" type="number" min="0" max="80" step="any" required defaultValue={profile?.yearsExperience ?? 0} />
    <label className="flex items-center gap-2"><input type="checkbox" name="autoNotify" defaultChecked={profile?.autoNotify} /> Scheduled job alerts</label>
    <Feedback {...action} /><div><Button type="submit" loading={action.busy}>Save profile</Button></div>
  </form></Card>;
}
export function Settings() {
  const resource = useLoad<AccountData>("/profile");
  return <><Heading title="Profile" /><Content resource={resource}>{({data}) => <ProfileEdit data={data} />}</Content></>;
}
export function Status() {
  const health = useLoad<{status:string}>("/health");
  const ready = useLoad<{status:string}>("/ready");
  return <><Heading title="Service status"><Button variant="ghost" onClick={() => {health.reload(); ready.reload();}}>Refresh status</Button></Heading>
  {([["Website API",health,"Online"],["Database connection",ready,"Ready"]] as const).map(([name,resource,label]) => <Card key={name} className={group}>
    <h2 className="font-bold">{name}</h2><Badge>{resource.error ? "Unavailable" : resource.value ? label : "Checking…"}</Badge>
  </Card>)}</>;
}
