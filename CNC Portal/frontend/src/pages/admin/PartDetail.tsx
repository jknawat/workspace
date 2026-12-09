import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, ApiError } from "../../lib/api";
import { formatThb, formatThbPrecise } from "../../lib/currency";
import {
  FINISH_LABEL,
  MATERIAL_LABEL,
  PROCESS_LABEL,
  TOLERANCE_LABEL,
  estimateRemake,
  formatDate,
  lastCompletedRun,
  lastRun,
  openQualityNotes,
  runLeadDays,
  runTotal,
  runUnitCost,
  type JobInput,
  type PartRecord,
  type ProductionRun,
  type QualityNote,
  type QualitySeverity,
} from "../../lib/parts";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { ErrorState } from "../../components/ui/ErrorState";
import { Flag } from "./Parts";
import { Field, NumInput, inputClass } from "./PartNew";

type Save = (action: () => Promise<{ part: PartRecord }>) => Promise<boolean>;

export function PartDetail() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [part, setPart] = useState<PartRecord | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const load = useCallback(() => {
    setLoadError(null);
    api.admin.parts
      .get(id)
      .then(({ part }) => setPart(part))
      .catch((err) => setLoadError(err instanceof ApiError ? err.message : "Could not load part"));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  /** Runs a mutation that returns the updated part; shows errors in one place. */
  const save: Save = useCallback(async (action) => {
    setActionError(null);
    try {
      const { part } = await action();
      setPart(part);
      return true;
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Something went wrong");
      return false;
    }
  }, []);

  async function deletePart() {
    try {
      await api.admin.parts.remove(id);
      navigate("/admin/parts");
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : "Could not delete part");
    }
  }

  const back = (
    <Link to="/admin/parts" className="text-sm text-ink-secondary hover:text-ink-primary">
      ← Parts library
    </Link>
  );

  if (loadError) {
    return (
      <div>
        {back}
        <div className="mt-6">
          <ErrorState message={loadError} onRetry={load} />
        </div>
      </div>
    );
  }
  if (!part) return <p className="text-sm text-ink-muted">Loading part…</p>;

  const openNotes = openQualityNotes(part).sort((a, b) => severityRank(b) - severityRank(a));

  return (
    <div>
      {back}

      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">{part.project}</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-ink-primary">
            {part.partNo} <span className="text-ink-muted">Rev {part.revision}</span>
          </h1>
          <p className="mt-1 text-ink-secondary">{part.name}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to={`/admin/parts/${part.id}/edit`}
            className="rounded-lg border border-border-strong px-4 py-2 text-sm font-semibold text-ink-primary hover:bg-surface-raised"
          >
            Edit
          </Link>
          {confirmDelete ? (
            <>
              <button onClick={deletePart} className="rounded-lg bg-status-critical px-4 py-2 text-sm font-semibold text-white">
                Delete part, jobs and files
              </button>
              <button onClick={() => setConfirmDelete(false)} className="px-2 text-sm text-ink-secondary">
                Cancel
              </button>
            </>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className="rounded-lg px-3 py-2 text-sm text-ink-muted hover:text-status-critical"
            >
              Delete
            </button>
          )}
        </div>
      </div>

      {actionError && (
        <p className="mt-4 rounded-lg border border-status-critical/50 bg-status-critical/10 px-4 py-2 text-sm text-ink-primary">
          {actionError}
        </p>
      )}

      {openNotes.length > 0 && (
        <div className="mt-6 space-y-2">
          {openNotes.map((n) => (
            <div
              key={n.id}
              className={`rounded-lg border px-4 py-3 text-sm ${
                n.severity === "critical"
                  ? "border-status-critical/50 bg-status-critical/10"
                  : n.severity === "issue"
                    ? "border-status-warning/50 bg-status-warning/10"
                    : "border-series-1/40 bg-series-1/10"
              }`}
            >
              <span className="font-semibold text-ink-primary">Read before remaking: </span>
              <span className="text-ink-secondary">{n.text}</span>
              {n.jobNo && <span className="ml-1 text-xs text-ink-muted">({n.jobNo})</span>}
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <RemakePlanner key={lastCompletedRun(part)?.id ?? "none"} part={part} save={save} />
          <History part={part} save={save} />
          <QualityLog part={part} save={save} />
        </div>

        <div className="space-y-6">
          <SpecCard part={part} />
          <FilesCard part={part} save={save} onError={setActionError} />
          <RevisionsCard part={part} save={save} />
        </div>
      </div>
    </div>
  );
}

function severityRank(n: QualityNote) {
  return n.severity === "critical" ? 2 : n.severity === "issue" ? 1 : 0;
}

const today = () => new Date().toISOString().slice(0, 10);

// ---------- remake planner ----------

function RemakePlanner({ part, save }: { part: PartRecord; save: Save }) {
  const lastDone = lastCompletedRun(part);
  const [qty, setQty] = useState(lastDone?.quantity ?? 10);
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState<string | null>(null);
  const [now] = useState(() => Date.now());
  const est = estimateRemake(part, qty);

  if (!lastDone || !est) {
    return (
      <Card>
        <h2 className="font-display text-lg font-semibold text-ink-primary">Make this part</h2>
        <p className="mt-2 text-sm text-ink-secondary">
          No finished job yet, so there's nothing to base an estimate on. Start a job below and finish it with the real
          numbers — the next remake will be estimated from it.
        </p>
        <StartJobForm part={part} save={save} />
      </Card>
    );
  }

  const lastUnit = runUnitCost(lastDone);
  const delta = (est.unitCost - lastUnit) / lastUnit;
  const readyBy = new Date(now + est.leadDays * 86_400_000);
  const presets = [...new Set([lastDone.quantity, 10, 50, 100, 500])].sort((a, b) => a - b);

  async function createJob() {
    setBusy(true);
    const ok = await save(() =>
      api.admin.parts.createJob(part.id, {
        quantity: qty,
        machine: est!.basedOn.machine,
        operator: est!.basedOn.operator,
        setupHours: round2(est!.machineHours - (qty * est!.basedOn.cycleMinPerPart) / 60),
        cycleMinPerPart: est!.basedOn.cycleMinPerPart,
        setupCost: Math.round(est!.total - est!.basedOn.perPartCost * qty),
        perPartCost: est!.basedOn.perPartCost,
      }),
    );
    setBusy(false);
    if (ok) setCreated(`Job for ${qty} pcs started — update it in Production history when it's done.`);
  }

  return (
    <Card className="border-brand-blue/50">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-lg font-semibold text-ink-primary">Remake this part</h2>
        <p className="text-xs text-ink-muted">
          Based on job {est.basedOn.jobNo} (Rev {est.basedOn.revision}, {est.basedOn.quantity} pcs,{" "}
          {formatDate(est.basedOn.finishDate!)})
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <label className="text-sm text-ink-secondary" htmlFor="remake-qty">
          Quantity
        </label>
        <input
          id="remake-qty"
          type="number"
          min={1}
          value={qty}
          onChange={(e) => setQty(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
          className="w-24 rounded-lg border border-border-strong bg-surface-raised px-3 py-1.5 font-mono-num text-sm text-ink-primary outline-none focus:border-brand-blue"
        />
        {presets.map((n) => (
          <button
            key={n}
            onClick={() => setQty(n)}
            className={`rounded-md px-2.5 py-1 font-mono-num text-xs ${
              n === qty ? "bg-brand-blue text-white" : "bg-surface-raised text-ink-secondary hover:text-ink-primary"
            }`}
          >
            {n}
          </button>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-5 sm:grid-cols-4">
        <Metric label="Unit cost" value={formatThbPrecise(est.unitCost)} sub={deltaText(delta)} />
        <Metric label="Total" value={formatThb(est.total)} />
        <Metric label="Machine time" value={`${est.machineHours.toFixed(1)} h`} sub={`${est.basedOn.cycleMinPerPart} min/pc`} />
        <Metric
          label="Lead time"
          value={`${est.leadDays} days`}
          sub={`ready ~${readyBy.toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`}
        />
      </div>

      <ul className="mt-5 space-y-1.5 border-t border-border pt-4 text-sm">
        {est.programReady ? (
          <Check ok>
            CAM program {part.camProgram && <span className="font-mono-num">{part.camProgram}</span>} was used for Rev{" "}
            {part.revision} — no reprogramming
          </Check>
        ) : (
          <Check ok={false}>
            Drawing is Rev {part.revision} but the last job was Rev {est.basedOn.revision} — CAM must be updated (setup
            estimate +60%)
          </Check>
        )}
        {part.fixture && <Check ok>Fixture: {part.fixture}</Check>}
        <Check ok>
          Last made on {est.basedOn.machine || "—"}
          {est.basedOn.operator && ` by ${est.basedOn.operator}`}
          {est.basedOn.scrap > 0 && `, ${est.basedOn.scrap} scrapped`}
        </Check>
        {part.finish !== "as-machined" && <Check ok>{FINISH_LABEL[part.finish]} is outside work — included in lead time</Check>}
      </ul>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <Button onClick={createJob} disabled={busy}>
          {busy ? "Starting…" : `Start job for ${qty} pcs`}
        </Button>
        <span className="text-xs text-ink-muted">{created ?? "Starts a job today with these estimates; enter the real numbers when it's done."}</span>
      </div>
    </Card>
  );
}

function StartJobForm({ part, save }: { part: PartRecord; save: Save }) {
  const [qty, setQty] = useState<number | null>(null);
  const [machine, setMachine] = useState("");
  const [operator, setOperator] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="mt-4 grid gap-3 sm:grid-cols-4"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!qty) return;
        setBusy(true);
        const ok = await save(() => api.admin.parts.createJob(part.id, { quantity: qty, machine, operator }));
        setBusy(false);
        if (ok) setQty(null);
      }}
    >
      <Field label="Quantity">
        <NumInput required value={qty} onChange={setQty} />
      </Field>
      <Field label="Machine">
        <input className={inputClass} value={machine} onChange={(e) => setMachine(e.target.value)} placeholder="VMC-1" />
      </Field>
      <Field label="Operator">
        <input className={inputClass} value={operator} onChange={(e) => setOperator(e.target.value)} />
      </Field>
      <div className="flex items-end">
        <Button type="submit" disabled={busy || !qty} className="w-full">
          Start job
        </Button>
      </div>
    </form>
  );
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

function deltaText(delta: number) {
  if (Math.abs(delta) < 0.005) return "same as last job";
  const pct = `${Math.abs(delta * 100).toFixed(0)}%`;
  return delta < 0 ? `${pct} less than last job` : `${pct} more than last job`;
}

function Metric({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">{label}</p>
      <p className="mt-1 font-mono-num text-xl font-bold text-ink-primary">{value}</p>
      {sub && <p className="mt-0.5 text-xs text-ink-secondary">{sub}</p>}
    </div>
  );
}

function Check({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <li className="flex gap-2 text-ink-secondary">
      <span className={ok ? "text-status-good" : "text-status-warning"} aria-hidden="true">
        {ok ? "✓" : "!"}
      </span>
      <span>{children}</span>
    </li>
  );
}

// ---------- history ----------

function History({ part, save }: { part: PartRecord; save: Save }) {
  const runs = [...part.runs].reverse();
  const [editing, setEditing] = useState<string | null>(null);
  return (
    <Card className="overflow-x-auto p-0">
      <h2 className="px-6 pt-5 font-display text-lg font-semibold text-ink-primary">Production history</h2>
      <table className="mt-3 w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-y border-border text-xs uppercase tracking-wide text-ink-muted">
            <th className="px-5 py-2.5 font-medium">Job</th>
            <th className="px-5 py-2.5 font-medium">Dates</th>
            <th className="px-5 py-2.5 text-right font-medium">Qty</th>
            <th className="px-5 py-2.5 font-medium">Machine</th>
            <th className="px-5 py-2.5 text-right font-medium">Cycle</th>
            <th className="px-5 py-2.5 text-right font-medium">Unit cost</th>
            <th className="px-5 py-2.5 text-right font-medium">Lead</th>
          </tr>
        </thead>
        {runs.map((r, i) => {
            const lead = runLeadDays(r);
            const isOpen = editing === r.id;
            return (
              <tbody key={r.id} className={i > 0 ? "border-t border-border" : ""}>
                <tr>
                  <td className="px-5 py-3 align-top">
                    <p className="font-mono-num font-medium text-ink-primary">{r.jobNo}</p>
                    <p className="text-xs text-ink-muted">Rev {r.revision}</p>
                    <button
                      onClick={() => setEditing(isOpen ? null : r.id)}
                      className={`mt-1.5 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-semibold ${
                        r.finishDate
                          ? "border border-border-strong text-ink-secondary hover:text-ink-primary"
                          : "bg-brand-blue text-white"
                      }`}
                    >
                      {isOpen ? "Close" : r.finishDate ? "Edit" : "Finish"}
                    </button>
                  </td>
                  <td className="px-5 py-3 text-xs text-ink-secondary">
                    {formatDate(r.startDate)}
                    <br />
                    {r.finishDate ? `→ ${formatDate(r.finishDate)}` : <span className="text-status-warning">running</span>}
                  </td>
                  <td className="px-5 py-3 text-right font-mono-num text-ink-secondary">
                    {r.quantity}
                    {r.scrap > 0 && <p className="text-xs text-status-serious">−{r.scrap} scrap</p>}
                  </td>
                  <td className="px-5 py-3 text-ink-secondary">
                    {r.machine || "—"}
                    <p className="text-xs text-ink-muted">{r.operator}</p>
                  </td>
                  <td className="px-5 py-3 text-right font-mono-num text-ink-secondary">{r.cycleMinPerPart} min</td>
                  <td className="px-5 py-3 text-right font-mono-num text-ink-primary">
                    {formatThbPrecise(runUnitCost(r))}
                    <p className="text-xs text-ink-muted">{formatThb(runTotal(r))} total</p>
                  </td>
                  <td className="px-5 py-3 text-right font-mono-num text-ink-secondary">{lead ? `${lead} d` : "—"}</td>
                </tr>
                {r.note && !isOpen && (
                  <tr>
                    <td colSpan={7} className="px-5 pb-3 text-xs text-ink-muted">
                      Note: {r.note}
                    </td>
                  </tr>
                )}
                {isOpen && (
                  <tr>
                    <td colSpan={7} className="bg-surface-raised px-5 py-4">
                      <JobEditor part={part} run={r} save={save} onDone={() => setEditing(null)} />
                    </td>
                  </tr>
                )}
              </tbody>
            );
          })}
      </table>
      {runs.length === 0 && <p className="px-6 py-6 text-sm text-ink-muted">Not made yet.</p>}
    </Card>
  );
}

function JobEditor({ part, run, save, onDone }: { part: PartRecord; run: ProductionRun; save: Save; onDone: () => void }) {
  const [v, setV] = useState<JobInput>({
    startDate: run.startDate.slice(0, 10),
    finishDate: run.finishDate ? run.finishDate.slice(0, 10) : today(),
    quantity: run.quantity,
    scrap: run.scrap,
    machine: run.machine,
    operator: run.operator,
    setupHours: run.setupHours,
    cycleMinPerPart: run.cycleMinPerPart,
    setupCost: run.setupCost,
    perPartCost: run.perPartCost,
    note: run.note,
  });
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const set = <K extends keyof JobInput>(k: K, value: JobInput[K]) => setV((s) => ({ ...s, [k]: value }));
  const num = (k: keyof JobInput) => (n: number | null) => set(k, (n ?? 0) as never);

  async function submit(finished: boolean) {
    setBusy(true);
    const ok = await save(() =>
      api.admin.parts.updateJob(part.id, run.id, { ...v, finishDate: finished ? v.finishDate || today() : null }),
    );
    setBusy(false);
    if (ok) onDone();
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit(true);
      }}
    >
      <p className="text-sm font-medium text-ink-primary">
        {run.finishDate ? `Edit ${run.jobNo}` : `Finish ${run.jobNo} — enter what actually happened`}
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-4">
        <Field label="Started">
          <input type="date" className={inputClass} value={v.startDate} onChange={(e) => set("startDate", e.target.value)} />
        </Field>
        <Field label="Finished">
          <input type="date" className={inputClass} value={v.finishDate ?? ""} onChange={(e) => set("finishDate", e.target.value)} />
        </Field>
        <Field label="Quantity made">
          <NumInput required value={v.quantity ?? null} onChange={num("quantity")} />
        </Field>
        <Field label="Scrap">
          <NumInput value={v.scrap ?? 0} onChange={num("scrap")} />
        </Field>
        <Field label="Machine">
          <input className={inputClass} value={v.machine} onChange={(e) => set("machine", e.target.value)} />
        </Field>
        <Field label="Operator">
          <input className={inputClass} value={v.operator} onChange={(e) => set("operator", e.target.value)} />
        </Field>
        <Field label="Setup hours">
          <NumInput value={v.setupHours ?? 0} onChange={num("setupHours")} />
        </Field>
        <Field label="Cycle min / part">
          <NumInput value={v.cycleMinPerPart ?? 0} onChange={num("cycleMinPerPart")} />
        </Field>
        <Field label="Setup cost ฿ (one-time)">
          <NumInput value={v.setupCost ?? 0} onChange={num("setupCost")} />
        </Field>
        <Field label="Cost per part ฿">
          <NumInput value={v.perPartCost ?? 0} onChange={num("perPartCost")} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Note">
            <input className={inputClass} value={v.note} onChange={(e) => set("note", e.target.value)} placeholder="optional" />
          </Field>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={busy}>
          {run.finishDate ? "Save" : "Mark finished"}
        </Button>
        <button type="button" disabled={busy} onClick={() => submit(false)} className="text-sm text-ink-secondary hover:text-ink-primary">
          {run.finishDate ? "Reopen as running" : "Save, still running"}
        </button>
        <span className="flex-1" />
        {confirmDelete ? (
          <button
            type="button"
            onClick={() => save(() => api.admin.parts.deleteJob(part.id, run.id)).then((ok) => ok && onDone())}
            className="text-sm font-semibold text-status-critical"
          >
            Confirm delete {run.jobNo}
          </button>
        ) : (
          <button type="button" onClick={() => setConfirmDelete(true)} className="text-sm text-ink-muted hover:text-status-critical">
            Delete job
          </button>
        )}
      </div>
    </form>
  );
}

// ---------- quality ----------

function QualityLog({ part, save }: { part: PartRecord; save: Save }) {
  const [adding, setAdding] = useState(false);
  const [severity, setSeverity] = useState<QualitySeverity>("issue");
  const [text, setText] = useState("");
  const [jobNo, setJobNo] = useState(lastRun(part)?.jobNo ?? "");
  const [busy, setBusy] = useState(false);
  const notes = [...part.qualityNotes].reverse();

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const ok = await save(() => api.admin.parts.addNote(part.id, severity, text.trim(), jobNo || undefined));
    setBusy(false);
    if (ok) {
      setText("");
      setAdding(false);
    }
  }

  return (
    <Card>
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-lg font-semibold text-ink-primary">Quality notes</h2>
        <button onClick={() => setAdding((a) => !a)} className="text-sm font-medium text-brand-blue hover:underline">
          {adding ? "Cancel" : "+ Add note"}
        </button>
      </div>

      {adding && (
        <form onSubmit={add} className="mt-4 space-y-3 rounded-lg border border-border bg-surface-raised p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Severity">
              <select className={inputClass} value={severity} onChange={(e) => setSeverity(e.target.value as QualitySeverity)}>
                <option value="info">Info — good to know</option>
                <option value="issue">Issue — fix next time</option>
                <option value="critical">Critical — stop and check</option>
              </select>
            </Field>
            <Field label="Job">
              <select className={inputClass} value={jobNo} onChange={(e) => setJobNo(e.target.value)}>
                <option value="">Not tied to a job</option>
                {[...part.runs].reverse().map((r) => (
                  <option key={r.id} value={r.jobNo}>
                    {r.jobNo} (Rev {r.revision})
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="What happened / what to do next time">
            <textarea required rows={3} className={inputClass} value={text} onChange={(e) => setText(e.target.value)} />
          </Field>
          <Button type="submit" disabled={busy || !text.trim()}>
            Add note
          </Button>
        </form>
      )}

      {notes.length === 0 ? (
        <p className="mt-3 text-sm text-ink-muted">No notes.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {notes.map((n) => (
            <li key={n.id} className="border-t border-border pt-3 first:border-0 first:pt-0">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="text-ink-muted">{formatDate(n.date)}</span>
                {n.jobNo && <span className="font-mono-num text-ink-muted">{n.jobNo}</span>}
                <Flag tone={n.severity === "critical" ? "critical" : n.severity === "issue" ? "warning" : "info"}>
                  {n.severity === "critical" ? "Critical" : n.severity === "issue" ? "Issue" : "Info"}
                </Flag>
                {n.resolved && <span className="text-status-good">Resolved</span>}
                <button
                  onClick={() => save(() => api.admin.parts.setNoteResolved(part.id, n.id, !n.resolved))}
                  className="ml-auto text-ink-muted hover:text-ink-primary"
                >
                  {n.resolved ? "Reopen" : "Mark resolved"}
                </button>
              </div>
              <p className={`mt-1 text-sm ${n.resolved ? "text-ink-muted" : "text-ink-secondary"}`}>{n.text}</p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

// ---------- side column ----------

function SpecCard({ part }: { part: PartRecord }) {
  const [x, y, z] = part.sizeMm;
  return (
    <Card>
      <h2 className="font-display text-lg font-semibold text-ink-primary">Spec</h2>
      <dl className="mt-3 space-y-2 text-sm">
        <Row label="Material" value={MATERIAL_LABEL[part.materialId]} />
        <Row label="Process" value={PROCESS_LABEL[part.process]} />
        <Row label="Finish" value={FINISH_LABEL[part.finish]} />
        <Row label="Tolerance" value={TOLERANCE_LABEL[part.tolerance]} />
        <Row label="Size" value={`${x} × ${y} × ${z} mm`} />
        <Row label="Mass" value={part.massG != null ? `${part.massG.toLocaleString()} g` : "—"} />
        <Row label="Threaded holes" value={String(part.threadedHoles)} />
      </dl>
      <h3 className="mt-5 border-t border-border pt-4 text-xs font-medium uppercase tracking-wide text-ink-muted">Shop setup</h3>
      <dl className="mt-2 space-y-2 text-sm">
        <Row label="CAM program" value={part.camProgram || "—"} />
        <Row label="Fixture" value={part.fixture || "—"} />
      </dl>
      {part.notes && <p className="mt-4 whitespace-pre-line border-t border-border pt-4 text-sm text-ink-secondary">{part.notes}</p>}
    </Card>
  );
}

function FilesCard({ part, save, onError }: { part: PartRecord; save: Save; onError: (msg: string) => void }) {
  const [uploading, setUploading] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  async function upload(list: FileList | null) {
    const files = [...(list ?? [])];
    if (files.length === 0) return;
    setUploading(true);
    await save(() => api.admin.parts.uploadFiles(part.id, files));
    setUploading(false);
  }

  return (
    <Card>
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-lg font-semibold text-ink-primary">Files</h2>
        <label className="cursor-pointer text-sm font-medium text-brand-blue hover:underline">
          {uploading ? "Uploading…" : "+ Upload"}
          <input
            type="file"
            multiple
            accept=".step,.stp,.stl,.pdf"
            className="sr-only"
            disabled={uploading}
            onChange={(e) => {
              upload(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      </div>
      {part.files.length === 0 ? (
        <p className="mt-3 text-sm text-ink-muted">No files yet. Uploads are tagged Rev {part.revision}.</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {part.files.map((f) => {
            const current = f.revision === part.revision;
            return (
              <li key={f.id} className="flex items-center gap-3 text-sm">
                <span
                  className={`w-11 shrink-0 rounded px-1.5 py-0.5 text-center font-mono-num text-[10px] font-semibold ${
                    f.kind === "PDF" ? "bg-brand-orange/20 text-brand-orange" : "bg-brand-blue/20 text-brand-blue"
                  }`}
                >
                  {f.kind}
                </span>
                <button
                  onClick={() => api.admin.parts.downloadFile(part.id, f.id, f.name).catch((e) => onError(e.message))}
                  title={`Download · Rev ${f.revision} · ${f.sizeKb} KB`}
                  className={`min-w-0 flex-1 truncate text-left hover:text-brand-blue hover:underline ${
                    current ? "text-ink-primary" : "text-ink-muted line-through"
                  }`}
                >
                  {f.name}
                </button>
                <span className="shrink-0 font-mono-num text-xs text-ink-muted">Rev {f.revision}</span>
                {confirmId === f.id ? (
                  <button
                    onClick={() => save(() => api.admin.parts.deleteFile(part.id, f.id))}
                    className="shrink-0 text-xs font-semibold text-status-critical"
                  >
                    Delete?
                  </button>
                ) : (
                  <button
                    onClick={() => setConfirmId(f.id)}
                    aria-label={`Delete ${f.name}`}
                    className="shrink-0 text-ink-muted hover:text-status-critical"
                  >
                    ×
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <p className="mt-3 text-xs text-ink-muted">Click a file to download. Older revisions are struck through.</p>
    </Card>
  );
}

function nextRevision(rev: string) {
  if (/^[A-Y]$/.test(rev)) return String.fromCharCode(rev.charCodeAt(0) + 1);
  if (/^\d+$/.test(rev)) return String(Number(rev) + 1);
  return "";
}

function RevisionsCard({ part, save }: { part: PartRecord; save: Save }) {
  const [adding, setAdding] = useState(false);
  const [rev, setRev] = useState("");
  const [change, setChange] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);

  function open() {
    setRev(nextRevision(part.revision));
    setChange("");
    setFiles([]);
    setAdding(true);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    let ok = await save(() => api.admin.parts.addRevision(part.id, rev.trim(), change.trim()));
    if (ok && files.length) ok = await save(() => api.admin.parts.uploadFiles(part.id, files));
    setBusy(false);
    if (ok) setAdding(false);
  }

  return (
    <Card>
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-lg font-semibold text-ink-primary">Revisions</h2>
        <button onClick={() => (adding ? setAdding(false) : open())} className="text-sm font-medium text-brand-blue hover:underline">
          {adding ? "Cancel" : "+ New revision"}
        </button>
      </div>

      {adding && (
        <form onSubmit={submit} className="mt-4 space-y-3 rounded-lg border border-border bg-surface-raised p-4">
          <Field label="Revision">
            <input required className={inputClass} value={rev} onChange={(e) => setRev(e.target.value)} />
          </Field>
          <Field label="What changed">
            <textarea required rows={2} className={inputClass} value={change} onChange={(e) => setChange(e.target.value)} />
          </Field>
          <Field label="New files (optional)">
            <input
              type="file"
              multiple
              accept=".step,.stp,.stl,.pdf"
              className="block w-full text-xs text-ink-secondary"
              onChange={(e) => setFiles([...(e.target.files ?? [])])}
            />
          </Field>
          <Button type="submit" disabled={busy || !rev.trim() || !change.trim()}>
            Save Rev {rev}
          </Button>
        </form>
      )}

      <ol className="mt-3 space-y-3">
        {[...part.revisions].reverse().map((r) => (
          <li key={r.revision} className="flex gap-3 text-sm">
            <span
              className={`flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full px-1 font-mono-num text-xs font-semibold ${
                r.revision === part.revision ? "bg-brand-blue text-white" : "bg-surface-raised text-ink-muted"
              }`}
            >
              {r.revision}
            </span>
            <div>
              <p className="text-ink-secondary">{r.change}</p>
              <p className="text-xs text-ink-muted">{formatDate(r.date)}</p>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="shrink-0 text-ink-secondary">{label}</dt>
      <dd className="text-right font-mono-num text-ink-primary">{value}</dd>
    </div>
  );
}
