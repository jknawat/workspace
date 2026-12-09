import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { formatThb, formatThbPrecise } from "../../lib/currency";
import {
  MATERIAL_LABEL,
  PROCESS_LABEL,
  type PartRecord,
  avgLeadDays,
  lastCompletedRun,
  lastRun,
  openQualityNotes,
  runLeadDays,
  runUnitCost,
  timeAgo,
} from "../../lib/parts";
import { PROCESSES, type Process } from "../../lib/types";
import { api, ApiError } from "../../lib/api";
import { Card } from "../../components/ui/Card";
import { ErrorState } from "../../components/ui/ErrorState";
import { StatTile } from "../../components/ui/StatTile";

export function Parts() {
  const [all, setAll] = useState<PartRecord[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(() => {
    setError(null);
    api.admin.parts
      .list()
      .then(({ parts }) => setAll(parts))
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load parts"));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!all) return <p className="text-sm text-ink-muted">Loading parts…</p>;
  return <PartsView parts={all} />;
}

function PartsView({ parts: allParts }: { parts: PartRecord[] }) {
  const [query, setQuery] = useState("");
  const [project, setProject] = useState<string>("all");
  const [process, setProcess] = useState<Process | "all">("all");

  const projects = useMemo(() => [...new Set(allParts.map((p) => p.project))].sort(), [allParts]);

  const parts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allParts.filter((p) => project === "all" || p.project === project)
      .filter((p) => process === "all" || p.process === process)
      .filter(
        (p) =>
          !q ||
          p.partNo.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          MATERIAL_LABEL[p.materialId].toLowerCase().includes(q),
      )
      .sort((a, b) => (lastRun(b)?.startDate ?? "").localeCompare(lastRun(a)?.startDate ?? ""));
  }, [allParts, query, project, process]);

  const allRuns = allParts.flatMap((p) => p.runs);
  const thisYear = String(new Date().getFullYear());
  const runsThisYear = allRuns.filter((r) => r.startDate.startsWith(thisYear));
  const spendThisYear = runsThisYear.reduce((sum, r) => sum + r.setupCost + r.perPartCost * r.quantity, 0);
  const openIssues = allParts.reduce((n, p) => n + openQualityNotes(p).length, 0);

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink-primary">Parts library</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Every part we've machined — spec, files, what it cost and how long it took. Open one to remake it.
          </p>
        </div>
        <Link
          to="/admin/parts/new"
          className="rounded-lg bg-brand-blue px-4 py-2 text-sm font-semibold text-white hover:bg-brand-blue-dim"
        >
          + Add part
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile label="Parts" value={String(allParts.length)} sub={`${projects.length} projects`} />
        <StatTile label={`Jobs in ${thisYear}`} value={String(runsThisYear.length)} />
        <StatTile label={`Cost in ${thisYear}`} value={formatThb(spendThisYear)} sub="setup + parts" />
        <StatTile label="Open quality notes" value={String(openIssues)} sub="read before remaking" />
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search part no., name, material…"
          className="min-w-[220px] flex-1 rounded-lg border border-border-strong bg-surface-raised px-3 py-2 text-sm text-ink-primary outline-none focus:border-brand-blue"
        />
        <select value={project} onChange={(e) => setProject(e.target.value)} className={selectClass}>
          <option value="all">All projects</option>
          {projects.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <select value={process} onChange={(e) => setProcess(e.target.value as Process | "all")} className={selectClass}>
          <option value="all">All processes</option>
          {PROCESSES.map((p) => (
            <option key={p} value={p}>
              {PROCESS_LABEL[p]}
            </option>
          ))}
        </select>
      </div>

      <Card className="mt-4 overflow-x-auto p-0">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase tracking-wide text-ink-muted">
              <th className="px-5 py-3 font-medium">Part</th>
              <th className="px-5 py-3 font-medium">Project</th>
              <th className="px-5 py-3 font-medium">Material · process</th>
              <th className="px-5 py-3 font-medium">Last made</th>
              <th className="px-5 py-3 text-right font-medium">Jobs</th>
              <th className="px-5 py-3 text-right font-medium">Last unit cost</th>
              <th className="px-5 py-3 text-right font-medium">Lead time</th>
              <th className="px-5 py-3 font-medium">Notes</th>
            </tr>
          </thead>
          <tbody>
            {parts.map((p, i) => {
              const last = lastRun(p);
              const lastDone = lastCompletedRun(p);
              const issues = openQualityNotes(p);
              const avgLead = avgLeadDays(p);
              const revChanged = lastDone && lastDone.revision !== p.revision;
              return (
                <tr key={p.id} className={i > 0 ? "border-t border-border" : ""}>
                  <td className="px-5 py-3">
                    <Link to={`/admin/parts/${p.id}`} className="font-medium text-ink-primary hover:text-brand-blue">
                      {p.partNo} <span className="text-ink-muted">Rev {p.revision}</span>
                    </Link>
                    <p className="text-xs text-ink-secondary">{p.name}</p>
                  </td>
                  <td className="px-5 py-3 text-ink-secondary">{p.project}</td>
                  <td className="px-5 py-3 text-ink-secondary">
                    {MATERIAL_LABEL[p.materialId]}
                    <p className="text-xs text-ink-muted">{PROCESS_LABEL[p.process]}</p>
                  </td>
                  <td className="px-5 py-3 text-ink-secondary">
                    {last ? (last.finishDate ? timeAgo(last.finishDate) : <span className="text-status-warning">Running now</span>) : "Never"}
                  </td>
                  <td className="px-5 py-3 text-right font-mono-num text-ink-secondary">{p.runs.length}</td>
                  <td className="px-5 py-3 text-right font-mono-num text-ink-primary">
                    {lastDone ? formatThbPrecise(runUnitCost(lastDone)) : "—"}
                    {lastDone && <p className="text-xs text-ink-muted">@ {lastDone.quantity} pcs</p>}
                  </td>
                  <td className="px-5 py-3 text-right font-mono-num text-ink-secondary">
                    {lastDone ? `${runLeadDays(lastDone)} d` : "—"}
                    {avgLead && p.runs.length > 1 && <p className="text-xs text-ink-muted">avg {avgLead.toFixed(0)} d</p>}
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex flex-col gap-1 text-xs">
                      {issues.some((n) => n.severity === "critical") && <Flag tone="critical">Quality problem</Flag>}
                      {issues.some((n) => n.severity === "issue") && <Flag tone="warning">Open issue</Flag>}
                      {revChanged && <Flag tone="info">New rev since last job</Flag>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {parts.length === 0 && (
          <p className="px-5 py-8 text-center text-sm text-ink-muted">
            {allParts.length === 0 ? "No parts yet — add your first one." : "No parts match."}
          </p>
        )}
      </Card>
    </div>
  );
}

const selectClass =
  "rounded-lg border border-border-strong bg-surface-raised px-3 py-2 text-sm text-ink-primary outline-none focus:border-brand-blue";

export function Flag({ tone, children }: { tone: "critical" | "warning" | "info"; children: React.ReactNode }) {
  const color =
    tone === "critical" ? "text-status-critical" : tone === "warning" ? "text-status-warning" : "text-series-1";
  const dot = tone === "critical" ? "bg-status-critical" : tone === "warning" ? "bg-status-warning" : "bg-series-1";
  return (
    <span className={`inline-flex items-center gap-1.5 font-medium ${color}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} aria-hidden="true" />
      {children}
    </span>
  );
}
