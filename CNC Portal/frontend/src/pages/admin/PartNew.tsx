import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, ApiError } from "../../lib/api";
import {
  FINISH_LABEL,
  MATERIAL_LABEL,
  PROCESS_LABEL,
  TOLERANCE_LABEL,
  type PartInput,
  type PartRecord,
} from "../../lib/parts";
import { FINISHES, PROCESSES, TOLERANCES, type MaterialId } from "../../lib/types";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";

const MATERIAL_IDS = Object.keys(MATERIAL_LABEL) as MaterialId[];

const EMPTY: PartInput = {
  partNo: "",
  revision: "A",
  name: "",
  project: "",
  materialId: "al6061",
  process: "milling-3axis",
  finish: "as-machined",
  tolerance: "standard",
  sizeXMm: 0,
  sizeYMm: 0,
  sizeZMm: 0,
  massG: null,
  threadedHoles: 0,
  camProgram: "",
  fixture: "",
  notes: "",
};

function toInput(p: PartRecord): PartInput {
  return {
    partNo: p.partNo,
    name: p.name,
    project: p.project,
    materialId: p.materialId,
    process: p.process,
    finish: p.finish,
    tolerance: p.tolerance,
    sizeXMm: p.sizeMm[0],
    sizeYMm: p.sizeMm[1],
    sizeZMm: p.sizeMm[2],
    massG: p.massG,
    threadedHoles: p.threadedHoles,
    camProgram: p.camProgram,
    fixture: p.fixture,
    notes: p.notes,
  };
}

/** Add a part (/admin/parts/new) or edit one (/admin/parts/:id/edit). */
export function PartNew() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState<PartInput>(EMPTY);
  const [loaded, setLoaded] = useState(!editing);
  const [projects, setProjects] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [stlInfo, setStlInfo] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.admin.parts
      .list()
      .then(({ parts }) => {
        setProjects([...new Set(parts.map((p) => p.project))].sort());
        if (id) {
          const part = parts.find((p) => p.id === id);
          if (part) setForm(toInput(part));
          else setError("Part not found");
          setLoaded(true);
        }
      })
      .catch((err) => setError(err instanceof ApiError ? err.message : "Could not load parts"));
  }, [id]);

  const set = <K extends keyof PartInput>(key: K, value: PartInput[K]) => setForm((f) => ({ ...f, [key]: value }));

  async function onFiles(list: FileList | null) {
    const picked = [...(list ?? [])];
    setFiles(picked);
    setStlInfo(null);
    const stl = picked.find((f) => f.name.toLowerCase().endsWith(".stl"));
    if (!stl) return;
    try {
      const { geometry, estimatedWeightG } = await api.parseCad(stl, form.materialId);
      setForm((f) => ({
        ...f,
        sizeXMm: round1(geometry.bboxXMm),
        sizeYMm: round1(geometry.bboxYMm),
        sizeZMm: round1(geometry.bboxZMm),
        massG: round1(estimatedWeightG),
      }));
      setStlInfo(`Size and mass filled in from ${stl.name}`);
    } catch (err) {
      setStlInfo(err instanceof ApiError ? `Couldn't read ${stl.name}: ${err.message}` : null);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const { part } = editing
        ? await api.admin.parts.update(id!, withoutRevision(form))
        : await api.admin.parts.create(form, files);
      navigate(`/admin/parts/${part.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save part");
      setSaving(false);
    }
  }

  const back = editing ? `/admin/parts/${id}` : "/admin/parts";

  return (
    <div className="max-w-3xl">
      <Link to={back} className="text-sm text-ink-secondary hover:text-ink-primary">
        ← {editing ? "Back to part" : "Parts library"}
      </Link>
      <h1 className="mt-3 font-display text-2xl font-bold text-ink-primary">{editing ? "Edit part" : "Add part"}</h1>
      <p className="mt-1 text-sm text-ink-secondary">
        {editing
          ? "Changes the part's details. To change the drawing, use “New revision” on the part page."
          : "Record a part once; every job you run for it is added to its history."}
      </p>

      {!loaded ? (
        <p className="mt-6 text-sm text-ink-muted">{error ?? "Loading…"}</p>
      ) : (
        <form className="mt-6 space-y-6" onSubmit={onSubmit}>
          <Card>
            <h2 className="font-display text-lg font-semibold text-ink-primary">Identity</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <Field label="Part number">
                <input required className={inputClass} placeholder="X6-ARM-002" value={form.partNo} onChange={(e) => set("partNo", e.target.value)} />
              </Field>
              {!editing && (
                <Field label="Revision">
                  <input required className={inputClass} value={form.revision} onChange={(e) => set("revision", e.target.value)} />
                </Field>
              )}
              <Field label="Project">
                <input required className={inputClass} list="projects" placeholder="X6 drone" value={form.project} onChange={(e) => set("project", e.target.value)} />
                <datalist id="projects">
                  {projects.map((p) => (
                    <option key={p} value={p} />
                  ))}
                </datalist>
              </Field>
              <div className="sm:col-span-3">
                <Field label="Name">
                  <input required className={inputClass} placeholder="Arm clamp, lower" value={form.name} onChange={(e) => set("name", e.target.value)} />
                </Field>
              </div>
            </div>
          </Card>

          {!editing && (
            <Card>
              <h2 className="font-display text-lg font-semibold text-ink-primary">Files</h2>
              <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-border-strong px-4 py-8 text-center hover:border-brand-blue">
                <span className="text-sm font-medium text-ink-primary">Choose STEP, STL or PDF drawing</span>
                <span className="mt-1 text-xs text-ink-muted">Size and mass fill in from an STL · up to 10 files, 50 MB each</span>
                <input type="file" multiple accept=".step,.stp,.stl,.pdf" className="sr-only" onChange={(e) => onFiles(e.target.files)} />
              </label>
              {files.length > 0 && (
                <ul className="mt-3 space-y-1 text-sm text-ink-secondary">
                  {files.map((f) => (
                    <li key={f.name}>
                      {f.name} <span className="text-xs text-ink-muted">({Math.max(1, Math.round(f.size / 1024))} KB)</span>
                    </li>
                  ))}
                </ul>
              )}
              {stlInfo && <p className="mt-2 text-xs text-status-good">{stlInfo}</p>}
            </Card>
          )}

          <Card>
            <h2 className="font-display text-lg font-semibold text-ink-primary">Spec</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Material">
                <select className={inputClass} value={form.materialId} onChange={(e) => set("materialId", e.target.value as MaterialId)}>
                  {MATERIAL_IDS.map((m) => (
                    <option key={m} value={m}>
                      {MATERIAL_LABEL[m]}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Process">
                <select className={inputClass} value={form.process} onChange={(e) => set("process", e.target.value as PartInput["process"])}>
                  {PROCESSES.map((p) => (
                    <option key={p} value={p}>
                      {PROCESS_LABEL[p]}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Finish">
                <select className={inputClass} value={form.finish} onChange={(e) => set("finish", e.target.value as PartInput["finish"])}>
                  {FINISHES.map((f) => (
                    <option key={f} value={f}>
                      {FINISH_LABEL[f]}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Tolerance">
                <select className={inputClass} value={form.tolerance} onChange={(e) => set("tolerance", e.target.value as PartInput["tolerance"])}>
                  {TOLERANCES.map((t) => (
                    <option key={t} value={t}>
                      {TOLERANCE_LABEL[t]}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Size X × Y × Z (mm)">
                <div className="flex gap-2">
                  <NumInput required value={form.sizeXMm} onChange={(v) => set("sizeXMm", v ?? 0)} placeholder="X" />
                  <NumInput required value={form.sizeYMm} onChange={(v) => set("sizeYMm", v ?? 0)} placeholder="Y" />
                  <NumInput required value={form.sizeZMm} onChange={(v) => set("sizeZMm", v ?? 0)} placeholder="Z" />
                </div>
              </Field>
              <div className="grid grid-cols-2 gap-2">
                <Field label="Mass (g)">
                  <NumInput value={form.massG} onChange={(v) => set("massG", v)} placeholder="optional" />
                </Field>
                <Field label="Threaded holes">
                  <NumInput value={form.threadedHoles} onChange={(v) => set("threadedHoles", Math.round(v ?? 0))} />
                </Field>
              </div>
            </div>
          </Card>

          <Card>
            <h2 className="font-display text-lg font-semibold text-ink-primary">Shop setup</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="CAM program name">
                <input className={inputClass} placeholder="O1205_X6ARM002_A" value={form.camProgram} onChange={(e) => set("camProgram", e.target.value)} />
              </Field>
              <Field label="Fixture">
                <input className={inputClass} placeholder="Soft jaws SJ-12" value={form.fixture} onChange={(e) => set("fixture", e.target.value)} />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Notes">
                  <textarea className={inputClass} rows={3} placeholder="Anything the next operator should know" value={form.notes} onChange={(e) => set("notes", e.target.value)} />
                </Field>
              </div>
            </div>
          </Card>

          {error && <p className="text-sm text-status-critical">{error}</p>}

          <div className="flex items-center gap-3">
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : editing ? "Save changes" : "Save part"}
            </Button>
            <Link to={back} className="text-sm text-ink-secondary hover:text-ink-primary">
              Cancel
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}

function withoutRevision(input: PartInput): Partial<PartInput> {
  const { revision: _revision, ...rest } = input;
  return rest;
}

function round1(n: number) {
  return Math.round(n * 10) / 10;
}

export const inputClass =
  "w-full rounded-lg border border-border-strong bg-surface-raised px-3 py-2 text-sm text-ink-primary outline-none focus:border-brand-blue";

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink-secondary">{label}</span>
      {children}
    </label>
  );
}

/** Number input that allows an empty value (null) instead of forcing 0. */
export function NumInput({
  value,
  onChange,
  placeholder,
  required,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <input
      type="number"
      step="any"
      min={0}
      required={required}
      placeholder={placeholder}
      className={`${inputClass} font-mono-num`}
      value={value === null || (required && value === 0) ? "" : value}
      onChange={(e) => onChange(e.target.value === "" ? null : Number(e.target.value))}
    />
  );
}
