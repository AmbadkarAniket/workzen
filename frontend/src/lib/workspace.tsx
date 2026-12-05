import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api, errorText, type Page } from "./api";

export function useLoad<T>(path?: string, text = false) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState<{ path: string; value?: T; error?: string }>();
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    void api<T>(path, { signal: controller.signal }, text)
      .then(value => { if (!controller.signal.aborted) setState({ path, value }); })
      .catch(error => { if (!controller.signal.aborted) setState({ path, error: errorText(error) }); });
    return () => controller.abort();
  }, [path, text, version]);
  const reload = useCallback(() => setVersion(v => v + 1), []);
  return { ...(path && state?.path === path ? state : {}), reload };
}
export function useAction() {
  const active = useRef(false);
  const [state, setState] = useState<{ busy?: boolean; error?: string; notice?: string }>({});
  async function run(action: () => Promise<unknown>, notice?: string) {
    if (active.current) return;
    active.current = true;
    setState({ busy: true });
    try { await action(); setState({ notice }); }
    catch (error) { setState({ error: errorText(error) }); }
    finally { active.current = false; }
  }
  return { ...state, run };
}
export function Feedback({ error, notice }: { error?: string; notice?: string }) {
  return <>{error && <p role="alert" className="text-sm text-danger">{error}</p>}{notice && <p role="status" className="text-sm text-success">{notice}</p>}</>;
}
export function Content<T>({ resource, children }: { resource: { value?: T; error?: string; reload: () => void }; children: (value: T) => ReactNode }) {
  if (resource.error) return <Card className="flex flex-col items-start gap-3"><Feedback error={resource.error} /><Button size="sm" variant="ghost" onClick={resource.reload}>Try again</Button></Card>;
  if (resource.value === undefined) return <p role="status" className="text-sm text-ink-500">Loading…</p>;
  return children(resource.value);
}
export function Empty({ children }: { children: ReactNode }) { return <Card className="text-sm text-ink-600">{children}</Card>; }
export function Heading({ title, children }: { title: string; children?: ReactNode }) {
  return <header className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-extrabold md:text-3xl">{title}</h1>{children}</header>;
}
export const control = "min-h-10 w-full rounded-md border-2 border-ink-200 bg-surface px-3 py-2 text-ink-900";
export function usePage<T>(endpoint: string, filters: Record<string, string> = {}) {
  const [before, setBefore] = useState("");
  const query = new URLSearchParams({ ...filters, ...(before && { before }) });
  const resource = useLoad<Page<T>>(endpoint ? endpoint + (query.size ? "?" + query : "") : undefined);
  return { ...resource, reset: () => setBefore(""), pager: <div className="flex flex-wrap gap-2">
    {before && <Button size="sm" type="button" variant="ghost" onClick={() => setBefore("")}>First page</Button>}
    {resource.value?.nextCursor && <Button size="sm" type="button" variant="ghost" onClick={() => setBefore(resource.value?.nextCursor ?? "")}>Next page</Button>}
  </div> };
}
