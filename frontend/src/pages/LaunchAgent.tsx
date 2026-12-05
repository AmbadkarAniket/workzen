import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Circle,
  FileText,
  Loader2,
  Rocket,
  Search,
  Sparkles,
  Upload,
} from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { api, errorText, queueTask, taskFailure, uploadResume, type Item, type Task } from "@/lib/api";
import { Container } from "@/components/layout/Container";
import { BgDoodle } from "@/components/motion/BgDoodle";
import { PageShell } from "@/components/motion/PageShell";
import { Stagger, StaggerItem } from "@/components/motion/Reveal";
import { Badge, Eyebrow } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { RecordPicker } from "@/components/ui/record-picker";
import { ease, springSoft } from "@/lib/motion";
import { cx } from "@/lib/utils";

const jobTypes = ["Internship", "Full-time", "Both"] as const;
type JobType = (typeof jobTypes)[number];

const steps = [
  { title: "Queueing your search", detail: "The worker receives your brief." },
  { title: "Scoring public job listings", detail: "Current listings are ranked against your skills and preferences." },
  { title: "Ready for review", detail: "Open the saved results to see your matches." },
];

export default function LaunchAgent() {
  const [role, setRole] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState<JobType>("Internship");
  const [skills, setSkills] = useState("");
  const [file, setFile] = useState<File>();
  const [params] = useSearchParams();
  const initialResume = params.get("resume") ?? "";
  const [selectedResume, setSelectedResume] = useState(/^[0-9a-f]{24}$/i.test(initialResume) ? initialResume : "");
  const [uploadedResume, setUploadedResume] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const inFlight = useRef(false);
  const [consent, setConsent] = useState(false);
  const [analysisId, setAnalysisId] = useState("");
  const [error, setError] = useState("");
  const [pollError, setPollError] = useState("");
  const [pollVersion, setPollVersion] = useState(0);
  const [task, setTask] = useState<Task>();
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!task || (task.status !== "queued" && task.status !== "running")) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const result = await api<Item<Task>>("/agent-tasks/" + task._id, { signal: controller.signal });
        if (!controller.signal.aborted) setTask(result.data);
      } catch (error) {
        if (!controller.signal.aborted) setPollError(errorText(error));
      }
    }, 1800);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [task, pollVersion]);

  const skillChips = skills
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);

  const handleLaunch = async () => {
    if (inFlight.current || task?.status === "queued" || task?.status === "running") return;
    if (role.trim().length < 2) {
      setError("Tell the agent which role you are looking for.");
      return;
    }
    inFlight.current = true;
    setSubmitting(true);
    setError("");
    setPollError("");
    setAnalysisId("");
    try {
      const employmentTypes = jobType === "Internship" ? ["Internship"] :
        jobType === "Full-time" ? ["Full time", "Full-time"] : ["Internship", "Full time", "Full-time"];
      const selectedSkills = [...new Set(skillChips)];
      if (selectedSkills.length > 30 || selectedSkills.some(skill => skill.length > 100)) throw new Error("Enter up to 30 skills of at most 100 characters.");
      let resumeId = selectedResume || uploadedResume;
      if (file && !resumeId) {
        resumeId = (await uploadResume(file)).data._id;
        setUploadedResume(resumeId);
      }
      const match = await queueTask({ type: "job-matching", brief: {
        targetRole: role.trim(), location: location.trim() || undefined, employmentTypes,
        skills: selectedSkills.length ? selectedSkills : undefined,
      } });
      setTask(match.data);
      if (resumeId && consent) {
        try {
          setAnalysisId((await queueTask({ type: "resume-analysis", resumeId, allowExternalAI: true })).data._id);
        } catch (error) {
          setError("Matching is queued. Resume analysis could not be queued. " + errorText(error));
        }
      }
    } catch (error) { setError(errorText(error)); }
    finally { inFlight.current = false; setSubmitting(false); }
  };

  const handleReset = () => { setTask(undefined); setError(""); setPollError(""); setAnalysisId(""); };
  function chooseFile(next?: File) {
    setFile(next);
    setSelectedResume("");
    setUploadedResume("");
    setConsent(false);
  }
  function chooseSaved(id: string) {
    setSelectedResume(id);
    setFile(undefined);
    setUploadedResume("");
    setConsent(false);
    if (fileInput.current) fileInput.current.value = "";
  }
  const handleResume = (event: ChangeEvent<HTMLInputElement>) => chooseFile(event.target.files?.[0]);
  const resumeName = file?.name;
  const current = task?.status === "completed" ? steps.length : task?.status === "running" ? 1 : 0;
  const running = submitting || task?.status === "queued" || task?.status === "running";
  const phase = task?.status === "completed" ? "done" : running ? "running" : "idle";
  const progress = current / steps.length;

  return (
    <PageShell>
      <section className="relative overflow-hidden pb-16 pt-32 md:pb-24 md:pt-40">
        <div className="dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <BgDoodle icon={Search} tint="sky" className="left-[3%] top-[22%]" label="Scanning..." rotate={-8} />
        <BgDoodle icon={Briefcase} tint="mint" size="sm" className="right-[3%] top-[14%]" rotate={10} delay={0.2} />
        <BgDoodle icon={Sparkles} tint="sun" size="sm" className="left-[48%] top-[40%]" rotate={-6} delay={0.4} />

        <Container className="relative z-10 flex flex-col gap-12">
          <Stagger className="flex flex-col items-center gap-6 text-center">
            <StaggerItem>
              <Eyebrow>Launch agent</Eyebrow>
            </StaggerItem>
            <StaggerItem>
              <h1 className="max-w-3xl text-3xl font-extrabold md:text-4xl">
                Tell the agent what you want, then{" "}
                <span className="text-primary-500">watch it work</span>
              </h1>
            </StaggerItem>
            <StaggerItem>
              <p className="max-w-2xl text-base text-ink-600">
                Add your target role and an optional text resume. Follow your match as the agent searches
                and ranks listings from the connected job boards.
              </p>
            </StaggerItem>
          </Stagger>

          <div className="grid gap-8 lg:grid-cols-2">
            {/* ------------------------- Brief ------------------------- */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 24 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.7, ease }}
            >
              <Card tone="sticker" padding="lg" className="flex flex-col gap-6">
                <h2 className="text-xl font-extrabold">Your brief</h2>

                <Field
                  label="Target role"
                  placeholder="Frontend developer, data analyst..." maxLength={100}
                  value={role}
                  onChange={(event) => setRole(event.target.value)}
                  error={error}
                  disabled={running}
                />

                <Field
                  label="Location"
                  placeholder="City, or Remote" maxLength={100}
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  disabled={running}
                />

                <div className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-ink-800">Job type</span>
                  <div
                    role="radiogroup"
                    aria-label="Job type"
                    className="grid grid-cols-3 gap-1 rounded-md bg-paper-200 p-1"
                  >
                    {jobTypes.map((type) => (
                      <button
                        key={type}
                        type="button"
                        role="radio"
                        aria-checked={jobType === type}
                        disabled={running}
                        onClick={() => setJobType(type)}
                        className="relative h-10 rounded-md text-sm font-semibold disabled:cursor-not-allowed"
                      >
                        {jobType === type && (
                          <motion.span
                            layoutId="job-type"
                            className="absolute inset-0 rounded-md border-2 border-outline bg-surface"
                            transition={springSoft}
                          />
                        )}
                        <span
                          className={cx(
                            "relative z-10 transition-colors duration-200",
                            jobType === type ? "text-ink-900" : "text-ink-600",
                          )}
                        >
                          {type}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Field
                    label="Skills"
                    placeholder="React, Python, SQL" maxLength={1200}
                    helper="Separate skills with commas."
                    value={skills}
                    onChange={(event) => setSkills(event.target.value)}
                    disabled={running}
                  />
                  <div className="flex min-h-8 flex-wrap gap-2">
                    <AnimatePresence>
                      {[...new Set(skillChips)].map((skill) => (
                        <motion.span
                          key={skill}
                          layout
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          transition={springSoft}
                        >
                          <Badge tone="primary">{skill}</Badge>
                        </motion.span>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-ink-800">Resume (optional)</span>
                  <RecordPicker kind="resumes" value={selectedResume} onChange={chooseSaved} disabled={running} />
                  <motion.div
                    className="relative flex flex-col items-center gap-2 rounded-lg border-2 border-dashed border-ink-300 bg-paper-100 px-6 py-8 text-center transition-colors duration-200 focus-within:border-primary-500 hover:border-primary-500 hover:bg-primary-50"
                    onDragOver={event => event.preventDefault()}
                    onDrop={event => {
                      event.preventDefault();
                      if (!running) chooseFile(event.dataTransfer.files[0]);
                    }}
                    whileHover={{ y: -2, scale: 1.01 }}
                    transition={springSoft}
                  >
                    {resumeName ? (
                      <FileText className="h-6 w-6 text-primary-500" aria-hidden="true" />
                    ) : (
                      <Upload className="h-6 w-6 text-ink-500" aria-hidden="true" />
                    )}
                    <p className="text-sm text-ink-800">
                      {resumeName || "Drop your resume here, or click to browse"}
                    </p>
                    <p className="text-xs text-ink-500">UTF-8 .txt, up to 32 KiB</p>
                    <input
                      ref={fileInput}
                      type="file"
                      accept=".txt,text/plain"
                      aria-label="Upload resume"
                      onChange={handleResume}
                      disabled={running}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
                    />
                  </motion.div>
                  {file && <div><Button type="button" variant="ghost" size="sm" disabled={running} onClick={() => chooseSaved("")}>Remove selected file</Button></div>}
                </div>

                {(file || selectedResume) && <label className="flex items-center justify-between gap-4 rounded-md border border-ink-200 px-4 py-4">
                  <span><strong className="text-sm">Analyze this resume</strong><span className="block text-xs text-ink-500">Allow the configured AI provider to analyze it for this run.</span></span>
                  <input type="checkbox" role="switch" checked={consent} disabled={running} onChange={event => setConsent(event.target.checked)} />
                </label>}
                {error && <p role="alert" className="text-sm text-danger">{error}</p>}
                {analysisId && <ButtonLink to={"/dashboard/activity/" + analysisId} size="sm">View resume analysis</ButtonLink>}

                <Button size="lg" onClick={handleLaunch} loading={running} className="w-full">
                  {running ? "Agent is running" : "Launch agent"}
                  {!running && <Rocket className="h-4 w-4" aria-hidden="true" />}
                </Button>
              </Card>
            </motion.div>

            {/* ------------------------- Console ------------------------- */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 24 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.7, delay: 0.1, ease }}
            >
              <Card tone="sticker" padding="lg" className="flex h-full flex-col gap-6">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-xl font-extrabold">Agent activity</h2>
                  {phase === "idle" && <Badge>{task?.status === "failed" ? "Failed" : "Idle"}</Badge>}
                  {phase === "running" && <Badge tone="primary">{task?.status === "queued" ? "Queued" : "Running"}</Badge>}
                  {phase === "done" && <Badge tone="success">Ready for review</Badge>}
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-paper-200">
                  <motion.div
                    className="h-full origin-left rounded-full bg-primary-500"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: progress }}
                    transition={{ duration: 0.6, ease }}
                  />
                </div>

                <ol className="flex flex-col gap-4">
                  {steps.map((step, index) => {
                    const status =
                      phase === "done" || index < current
                        ? "done"
                        : phase === "running" && index === current
                          ? "running"
                          : "pending";
                    return (
                      <motion.li
                        key={step.title}
                        className="flex items-start gap-4"
                        animate={{ opacity: status === "pending" ? 0.5 : 1 }}
                        transition={{ duration: 0.4, ease }}
                      >
                        <span className="mt-1 flex h-4 w-4 shrink-0 items-center justify-center">
                          {status === "done" && (
                            <motion.span
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={springSoft}
                              className="flex"
                            >
                              <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" />
                            </motion.span>
                          )}
                          {status === "running" && (
                            <motion.span
                              className="flex"
                              animate={{ rotate: 360 }}
                              transition={{ repeat: Infinity, duration: 0.9, ease: "linear" }}
                            >
                              <Loader2 className="h-4 w-4 text-primary-500" aria-hidden="true" />
                            </motion.span>
                          )}
                          {status === "pending" && (
                            <Circle className="h-4 w-4 text-ink-300" aria-hidden="true" />
                          )}
                        </span>
                        <div>
                          <p className="text-sm font-medium">{step.title}</p>
                          <p className="text-sm text-ink-500">{step.detail}</p>
                        </div>
                      </motion.li>
                    );
                  })}
                </ol>

                <AnimatePresence>
                  {phase === "done" && (
                    <motion.div
                      initial={{ opacity: 0, y: 16, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 16 }}
                      transition={{ duration: 0.5, ease }}
                      className="flex flex-col gap-4 rounded-md border-2 border-outline bg-primary-50 p-6"
                    >
                      <p className="text-sm text-ink-900">
                        {task?.result?.matches?.length ? `${task.result.matches.length} matches are ready for review.` :
                          task?.result?.search?.availableListings === 0 ?
                          'No current listings are available. A connected job board needs to be refreshed.' :
                          'No titles matched this role on the connected job boards. Try a broader role or browse available jobs.'}
                      </p>
                      {task?.result?.search && <p className="text-sm text-ink-600">
                        {task.result.search.availableListings} current listings available; {task.result.search.rankedListings} ranked for this search.
                        Location and job type affect scoring. Results cover connected boards only.
                      </p>}
                      <div className="flex flex-wrap gap-2">
                        <ButtonLink to={"/dashboard/activity/" + task?._id} size="sm">
                          Review matches
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </ButtonLink>
                        {!task?.result?.matches?.length && <ButtonLink to="/dashboard/jobs" size="sm" variant="ghost">Browse available jobs</ButtonLink>}
                        <Button size="sm" variant="ghost" onClick={handleReset}>
                          Run again
                        </Button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {task?.status === "failed" && <p role="alert" className="text-sm text-danger">{taskFailure(task.error)}</p>}
                {task && phase !== "done" && <ButtonLink to={"/dashboard/activity/" + task._id} size="sm" variant="ghost">Open run details</ButtonLink>}
                {pollError && <div className="flex flex-col gap-2"><p role="alert" className="text-sm text-danger">{pollError}</p>
                  <Button size="sm" onClick={() => { setPollError(""); setPollVersion(value => value + 1); }}>Retry status check</Button>
                </div>}

              </Card>
            </motion.div>
          </div>
        </Container>
      </section>
    </PageShell>
  );
}
