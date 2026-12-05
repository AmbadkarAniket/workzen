import axios from "axios";

const transport = axios.create({ baseURL: "/api/v1", timeout: 15000, validateStatus: () => true });
type Tokens = { accessToken: string; refreshToken: string };
let session: Tokens | undefined;
let rotation: { version: number; pending: Promise<void> } | undefined;
let version = 0;
const subscribers = new Set<() => void>();

export function subscribe(listener: () => void) {
  subscribers.add(listener);
  return () => { subscribers.delete(listener); };
}
function setSession(value?: Tokens) {
  session = value;
  subscribers.forEach(listener => listener());
}
export function errorText(error: unknown) {
  return error instanceof Error ? error.message : "The request failed.";
}
class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}
async function request<T>(path: string, options: RequestInit, token?: string, text = false): Promise<T> {
  const headers = new Headers(options.headers);
  if (token) headers.set("Authorization", "Bearer " + token);
  const response = await transport.request({
    url: path, method: options.method, headers: Object.fromEntries(headers),
    data: options.body, signal: options.signal ?? undefined, responseType: text ? "text" : "json",
  });
  if (response.status < 200 || response.status >= 300) {
    let body = response.data;
    if (typeof body === "string") {
      try { body = JSON.parse(body); } catch { body = null; }
    }
    throw new ApiError(response.status, body?.error?.message ?? (response.status === 503 ? "The service is temporarily unavailable." : "Request failed."));
  }
  if (response.status === 204) return undefined as T;
  return response.data as T;
}
export function json(method: string, data: unknown): RequestInit {
  return { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) };
}
export async function openSession(mode: "login" | "register", email: string, password: string, displayName?: string) {
  const value = await request<Tokens>("/auth/" + mode, json("POST", { email, password, displayName: mode === "register" ? displayName : undefined }));
  version++;
  setSession(value);
}
export async function closeSession() {
  try { await api("/auth/logout", { method: "POST" }); }
  finally { version++; setSession(); }
}
export function signedIn() { return Boolean(session); }
export async function api<T>(path: string, options: RequestInit = {}, text = false): Promise<T> {
  const previous = session;
  const started = version;
  try { return await request<T>(path, options, previous?.accessToken, text); }
  catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401 || !previous || !session ||
      started !== version || options.signal?.aborted) throw error;
    if (session === previous) {
      // Share one rotation across simultaneous requests because refresh tokens are single-use.
      if (rotation?.version !== started) rotation = { version: started, pending: request<Tokens>("/auth/refresh", json("POST", { refreshToken: previous.refreshToken }))
        .then(value => { if (session === previous) setSession(value); })
        .catch(error => { if (session === previous && error instanceof ApiError && error.status === 401) setSession(); throw error; })
        .finally(() => { if (rotation?.version === started) rotation = undefined; }) };
      await rotation.pending;
    }
    if (!session || started !== version) throw error;
    return request<T>(path, options, session.accessToken, text);
  }
}

export type Page<T> = { data: T[]; nextCursor: string | null };
export type Item<T> = { data: T };
export type Resume = { _id: string; name: string; bytes: number };
export type Job = { _id: string; title: string; company: string; location: string; description?: string; url?: string; salary?: string; employmentType?: string;
  source?: string; sourceLabel?: string; descriptionTruncated?: boolean; sourceStatus?: string };
export type JobSource = { source: string; provider: string; company: string; status: string; listings?: number; lastSuccessAt?: string; nextRefreshAt?: string };
export type Profile = { skills: string[]; locations: string[]; employmentTypes: string[]; yearsExperience: number; autoNotify: boolean };
export type AccountData = Item<{ email: string; displayName?: string; profile?: Partial<Profile> }> & { capabilities?: { jobDiscovery: boolean; discoveryConfigured: boolean } };
export type Match = { jobId: string; score: number; explanation: string };
export type Task = { _id: string; type: string; status: "queued"|"running"|"completed"|"failed"; createdAt: string;
  input?: Record<string, unknown>; error?: string; result?: { matches?: Match[]; text?: string; total?: number; byStatus?: Record<string, number>;
  listings?: number; sources?: { board: string; status: string }[]; matched?: number; optedOut?: boolean;
  search?: { availableListings: number; rankedListings: number } } };
export const taskLabels: Record<string, string> = {
  "job-discovery": "Job discovery", "job-matching": "Job matching", "resume-analysis": "Resume analysis",
  "resume-improvement": "Resume improvement", "career-guidance": "Career guidance", "interview-preparation": "Interview preparation",
  "application-tracking": "Application summary", "job-notification": "Check for job alerts",
};
export const taskFailure = (code?: string) => ({
  PROVIDER_NOT_CONFIGURED: "The AI provider needs to be configured for this task.",
  PROVIDER_QUOTA: "The AI provider reached its usage limit. Try again later.",
  PROVIDER_TIMEOUT: "The AI provider took too long to respond.",
  JOB_SOURCE_NOT_CONFIGURED: "No job boards are configured.",
}[code ?? ""] ?? "The worker could not finish this task.");
export const queueTask = (data: Record<string, unknown>) => api<Item<Task>>("/agent-tasks", json("POST", data));
export async function uploadResume(file: File) {
  if (!/\.txt$/i.test(file.name) || !file.size || file.size > 32768) throw new Error("Choose a UTF-8 .txt resume up to 32 KiB.");
  return api<Item<Resume>>("/resumes", { method: "POST", body: file, headers: {
    "Content-Type": "text/plain", "X-Resume-Name": file.name.replace(/[^ -~]/g, "_").slice(0, 100),
  } });
}
