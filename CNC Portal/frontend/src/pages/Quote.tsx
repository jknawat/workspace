import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, ApiError, type CadGeometry } from "../lib/api";
import { useAuth } from "../lib/auth-context";
import { useI18n } from "../lib/i18n";
import { formatThb, formatThbPrecise } from "../lib/currency";
import {
  COMPLEXITIES,
  FINISHES,
  PROCESSES,
  TOLERANCES,
  finishAllowed,
  type Complexity,
  type Material,
  type MaterialId,
  type Process,
  type QuoteInput,
  type QuoteResult,
  type SurfaceFinish,
  type ToleranceClass,
} from "../lib/types";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";

// three.js is a heavy dependency (~850KB) only the quote page needs — split
// it into its own chunk so every other route skips downloading it.
const STLViewer = lazy(() => import("../components/ui/STLViewer").then((m) => ({ default: m.STLViewer })));

const DEFAULT_INPUT: QuoteInput = {
  partName: "",
  materialId: "al6061",
  process: "milling-3axis",
  bboxXMm: 80,
  bboxYMm: 50,
  bboxZMm: 20,
  partVolumeCm3: null,
  surfaceAreaCm2: null,
  complexity: "moderate",
  tolerance: "standard",
  finish: "as-machined",
  threadedHoles: 4,
  quantity: 10,
};

/** Below this, thin walls need a DFM look (metals vs plastics). */
const MIN_WALL_METAL_MM = 0.8;
const MIN_WALL_PLASTIC_MM = 1.5;

export function Quote() {
  const { user } = useAuth();
  const { t, lang } = useI18n();
  const navigate = useNavigate();

  const [materials, setMaterials] = useState<Material[]>([]);
  const [materialsError, setMaterialsError] = useState<string | null>(null);
  const [input, setInput] = useState<QuoteInput>(DEFAULT_INPUT);
  const [result, setResult] = useState<QuoteResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const [cadFile, setCadFile] = useState<File | null>(null);
  const [cadGeometry, setCadGeometry] = useState<CadGeometry | null>(null);
  const [cadError, setCadError] = useState<string | null>(null);
  const [cadParsing, setCadParsing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api
      .materials()
      .then(({ materials }) => setMaterials(materials))
      .catch((err) =>
        setMaterialsError(err instanceof ApiError ? err.message : "Could not load materials"),
      );
  }, []);

  async function handleCadUpload(file: File) {
    setCadParsing(true);
    setCadError(null);
    try {
      const { geometry } = await api.parseCad(file, input.materialId);
      setCadFile(file);
      setCadGeometry(geometry);
      setInput((prev) => ({
        ...prev,
        bboxXMm: round1(geometry.bboxXMm),
        bboxYMm: round1(geometry.bboxYMm),
        bboxZMm: round1(geometry.bboxZMm),
        partVolumeCm3: round2(geometry.volumeCm3),
        surfaceAreaCm2: round2(geometry.surfaceAreaCm2),
      }));
    } catch (err) {
      setCadError(err instanceof ApiError ? err.message : "Could not parse this STL file");
      setCadFile(null);
      setCadGeometry(null);
    } finally {
      setCadParsing(false);
    }
  }

  useEffect(() => {
    const handle = setTimeout(() => {
      setCalculating(true);
      setError(null);
      api
        .quote(input)
        .then(({ result }) => setResult(result))
        .catch((err) => setError(err instanceof ApiError ? err.message : "Could not calculate a quote"))
        .finally(() => setCalculating(false));
    }, 300);
    return () => clearTimeout(handle);
  }, [input]);

  function update<K extends keyof QuoteInput>(key: K, value: QuoteInput[K]) {
    setInput((prev) => ({ ...prev, [key]: value }));
  }

  const selectedMaterial = materials.find((m) => m.id === input.materialId);

  function changeMaterial(id: MaterialId) {
    const group = materials.find((m) => m.id === id)?.group;
    // Drop a finish the new material can't take (e.g. anodize on steel) instead of erroring.
    setInput((prev) => ({
      ...prev,
      materialId: id,
      finish: finishAllowed(prev.finish, group) ? prev.finish : "as-machined",
    }));
  }

  function clearCadFile() {
    setCadFile(null);
    setCadGeometry(null);
    setCadError(null);
    setInput((prev) => ({ ...prev, partVolumeCm3: null, surfaceAreaCm2: null }));
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function saveOrder() {
    if (!user) {
      navigate("/portal/login", { state: { from: { pathname: "/quote" } } });
      return;
    }
    setSaving(true);
    try {
      const { order } = await api.createOrder(input, cadFile);
      navigate(`/portal/orders/${order.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save this quote");
    } finally {
      setSaving(false);
    }
  }

  const minWall = selectedMaterial?.group === "plastic" ? MIN_WALL_PLASTIC_MM : MIN_WALL_METAL_MM;
  const thinWall =
    cadGeometry?.estimatedWallThicknessMm != null && cadGeometry.estimatedWallThicknessMm < minWall;
  const hasCad = Boolean(cadFile && cadGeometry);

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-ink-primary">{t("quote.title")}</h1>
      <p className="mt-2 max-w-2xl text-ink-secondary">{t("quote.subtitle")}</p>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-6">
          {/* Upload + 3D viewer */}
          <Card className="space-y-4">
            <div>
              <span className="mb-1.5 block text-sm font-medium text-ink-secondary">
                {t("quote.uploadLabel")}
              </span>
              <div className="flex items-center gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".stl"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleCadUpload(file);
                  }}
                  className="block w-full text-sm text-ink-secondary file:mr-3 file:rounded-lg file:border-0 file:bg-surface-raised file:px-3 file:py-2 file:text-sm file:font-medium file:text-ink-primary hover:file:bg-border"
                />
                {cadFile && (
                  <button
                    type="button"
                    onClick={clearCadFile}
                    className="shrink-0 text-xs font-medium text-ink-muted hover:text-ink-primary"
                  >
                    {t("quote.remove")}
                  </button>
                )}
              </div>
              <p className="mt-1.5 text-xs text-ink-muted">{t("quote.uploadHint")}</p>
              {cadParsing && <p className="mt-2 text-xs text-brand-blue">{t("quote.parsing")}</p>}
              {cadError && <p className="mt-2 text-xs text-status-critical">{cadError}</p>}
            </div>

            {cadFile ? (
              <Suspense
                fallback={
                  <div className="flex h-64 items-center justify-center rounded-lg border border-border bg-surface-raised text-sm text-ink-muted sm:h-80">
                    {t("quote.parsing")}
                  </div>
                }
              >
                <STLViewer file={cadFile} group={selectedMaterial?.group ?? "aluminum"} finish={input.finish} />
              </Suspense>
            ) : (
              <div className="flex h-40 items-center justify-center rounded-lg border border-dashed border-border-strong text-sm text-ink-muted sm:h-56">
                {t("quote.uploadFirst")}
              </div>
            )}

            {cadGeometry && !cadParsing && (
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-lg border border-border bg-surface-raised p-3 text-xs sm:grid-cols-5">
                <Stat label={t("quote.volume")} value={`${cadGeometry.volumeCm3.toFixed(2)} cm³`} />
                <Stat label={t("quote.surfaceArea")} value={`${cadGeometry.surfaceAreaCm2.toFixed(1)} cm²`} />
                <Stat
                  label={t("quote.boundingBox")}
                  value={`${cadGeometry.bboxXMm.toFixed(0)}×${cadGeometry.bboxYMm.toFixed(0)}×${cadGeometry.bboxZMm.toFixed(0)} mm`}
                />
                <Stat label={t("quote.triangles")} value={cadGeometry.triangleCount.toLocaleString()} />
                <Stat
                  label={t("quote.wallThickness")}
                  value={
                    cadGeometry.estimatedWallThicknessMm != null
                      ? `${cadGeometry.estimatedWallThicknessMm.toFixed(2)} mm`
                      : "—"
                  }
                />
              </div>
            )}
            {thinWall && selectedMaterial && (
              <p className="rounded-lg border border-status-serious/40 bg-status-serious/10 px-3 py-2 text-xs text-status-serious">
                {t("quote.thinWall", {
                  mm: cadGeometry!.estimatedWallThicknessMm!.toFixed(2),
                  min: minWall,
                  material: selectedMaterial.name,
                })}
              </p>
            )}
          </Card>

          {/* Primary fields */}
          <Card className="space-y-6">
            <Field label={t("quote.partNameLabel")}>
              <input
                className={inputClass}
                placeholder={t("quote.partNamePlaceholder")}
                value={input.partName}
                onChange={(e) => update("partName", e.target.value)}
              />
            </Field>

            <div className="grid gap-6 sm:grid-cols-2">
              <Field label={t("quote.materialLabel")}>
                <select
                  className={inputClass}
                  value={input.materialId}
                  onChange={(e) => changeMaterial(e.target.value as MaterialId)}
                >
                  {materials.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
                {selectedMaterial && (
                  <p className="mt-1.5 text-xs text-ink-muted">
                    {lang === "th" ? selectedMaterial.notesTh : selectedMaterial.notes}
                  </p>
                )}
                {materialsError && <p className="mt-1.5 text-xs text-status-critical">{materialsError}</p>}
              </Field>
              <Field label={t("quote.processLabel")}>
                <select
                  className={inputClass}
                  value={input.process}
                  onChange={(e) => update("process", e.target.value as Process)}
                >
                  {PROCESSES.map((p) => (
                    <option key={p} value={p}>
                      {t(`quote.process_${p}`)}
                    </option>
                  ))}
                </select>
              </Field>
            </div>

            <div>
              <span className="mb-1.5 flex items-center gap-2 text-sm font-medium text-ink-secondary">
                {t("quote.sizeLabel")}
                {hasCad && <Tag>{t("quote.fromCad")}</Tag>}
              </span>
              <div className="grid grid-cols-3 gap-3">
                {(["bboxXMm", "bboxYMm", "bboxZMm"] as const).map((key, i) => (
                  <label key={key} className="relative block">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-ink-muted">
                      {"XYZ"[i]}
                    </span>
                    <input
                      type="number"
                      min={1}
                      step="0.1"
                      className={`${inputClass} pl-7`}
                      value={input[key]}
                      onChange={(e) => update(key, Number(e.target.value))}
                    />
                  </label>
                ))}
              </div>
              {input.process === "turning" && (
                <p className="mt-1.5 text-xs text-ink-muted">{t("quote.turningHint")}</p>
              )}
              {!hasCad && result?.geometryEstimated && (
                <p className="mt-1.5 text-xs text-status-serious">{t("quote.estimated")}</p>
              )}
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <Field label={t("quote.finishLabel")}>
                <select
                  className={inputClass}
                  value={input.finish}
                  onChange={(e) => update("finish", e.target.value as SurfaceFinish)}
                >
                  {FINISHES.map((f) => {
                    const ok = finishAllowed(f, selectedMaterial?.group);
                    return (
                      <option key={f} value={f} disabled={!ok}>
                        {t(`quote.finish_${f}`)}
                        {ok ? "" : ` — ${t("quote.notForMaterial")}`}
                      </option>
                    );
                  })}
                </select>
              </Field>
              <Field label={t("quote.quantityLabel")}>
                <input
                  type="number"
                  min={1}
                  step="1"
                  className={inputClass}
                  value={input.quantity}
                  onChange={(e) => update("quantity", Number(e.target.value))}
                />
              </Field>
            </div>

            <div className="border-t border-border pt-4">
              <button
                type="button"
                onClick={() => setAdvancedOpen((v) => !v)}
                className="text-sm font-medium text-brand-blue hover:underline"
              >
                {advancedOpen ? t("quote.advancedHide") : t("quote.advancedShow")}
              </button>

              {advancedOpen && (
                <div className="mt-5 space-y-6">
                  <div className="grid gap-6 sm:grid-cols-3">
                    <Field label={t("quote.toleranceLabel")}>
                      <select
                        className={inputClass}
                        value={input.tolerance}
                        onChange={(e) => update("tolerance", e.target.value as ToleranceClass)}
                      >
                        {TOLERANCES.map((tol) => (
                          <option key={tol} value={tol}>
                            {t(`quote.tolerance_${tol}`)}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label={t("quote.complexityLabel")}>
                      <select
                        className={inputClass}
                        value={input.complexity}
                        onChange={(e) => update("complexity", e.target.value as Complexity)}
                      >
                        {COMPLEXITIES.map((c) => (
                          <option key={c} value={c}>
                            {t(`quote.complexity_${c}`)}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label={t("quote.threadedHolesLabel")}>
                      <input
                        type="number"
                        min={0}
                        step="1"
                        className={inputClass}
                        value={input.threadedHoles}
                        onChange={(e) => update("threadedHoles", Number(e.target.value))}
                      />
                    </Field>
                  </div>

                  {!hasCad && (
                    <div className="grid gap-6 sm:grid-cols-2">
                      <Field label={t("quote.volumeLabel")}>
                        <input
                          type="number"
                          min={0}
                          step="0.1"
                          className={inputClass}
                          placeholder={t("common.estimated")}
                          value={input.partVolumeCm3 ?? ""}
                          onChange={(e) => update("partVolumeCm3", e.target.value ? Number(e.target.value) : null)}
                        />
                      </Field>
                      <Field label={t("quote.areaLabel")}>
                        <input
                          type="number"
                          min={0}
                          step="1"
                          className={inputClass}
                          placeholder={t("common.estimated")}
                          value={input.surfaceAreaCm2 ?? ""}
                          onChange={(e) => update("surfaceAreaCm2", e.target.value ? Number(e.target.value) : null)}
                        />
                      </Field>
                    </div>
                  )}
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <Card className="bg-surface-raised">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">{t("quote.priceTitle")}</p>
            {error && <p className="mt-3 text-sm text-status-critical">{error}</p>}
            {result && !error && (
              <>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-mono-num text-4xl font-bold text-ink-primary">
                    {formatThbPrecise(result.unitPrice, 2)}
                  </span>
                  <span className="text-sm text-ink-secondary">{t("quote.perPart")}</span>
                </div>
                <p className="mt-1 font-mono-num text-sm text-ink-secondary">
                  {formatThb(result.grandTotal)} {t("quote.total")} · {result.quantity.toLocaleString()} {t("quote.pcs")}
                </p>

                <dl className="mt-6 space-y-2 border-t border-border pt-4 text-sm">
                  {result.breakdown.map((line) => (
                    <div key={line.label} className="flex items-start justify-between gap-4">
                      <div>
                        <dt className="text-ink-secondary">{line.label}</dt>
                        {line.detail && <p className="text-xs text-ink-muted">{line.detail}</p>}
                      </div>
                      <dd className="font-mono-num shrink-0 text-ink-primary">
                        {formatThbPrecise(line.amount, 2)}
                      </dd>
                    </div>
                  ))}
                </dl>

                <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-border pt-4 text-sm">
                  <div>
                    <dt className="text-ink-muted">{t("quote.machining")}</dt>
                    <dd className="font-mono-num text-ink-primary">
                      {t("quote.minPerPart", { n: result.machiningMinPerPart.toFixed(1) })}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">{t("quote.leadTime")}</dt>
                    <dd className="font-mono-num text-ink-primary">
                      {t("quote.days", { n: result.estimatedLeadTimeDays })}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">{t("quote.partMass")}</dt>
                    <dd className="font-mono-num text-ink-primary">{result.partMassG.toFixed(0)} g</dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">{t("quote.stock")}</dt>
                    <dd className="text-xs text-ink-primary">{result.stockDescription}</dd>
                  </div>
                </dl>

                <div className="mt-6 border-t border-border pt-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">
                    {t("quote.priceBreaksTitle")}
                  </p>
                  <table className="mt-2 w-full text-sm">
                    <thead>
                      <tr className="text-xs text-ink-muted">
                        <th className="py-1 text-left font-normal">{t("quote.qty")}</th>
                        <th className="py-1 text-right font-normal">{t("quote.unitPrice")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.priceBreaks.map((b) => (
                        <tr key={b.quantity}>
                          <td className="py-0.5">
                            <button
                              type="button"
                              onClick={() => update("quantity", b.quantity)}
                              className={`font-mono-num hover:text-brand-blue ${
                                b.quantity === input.quantity ? "font-semibold text-brand-blue" : "text-ink-secondary"
                              }`}
                            >
                              {b.quantity.toLocaleString()}
                            </button>
                          </td>
                          <td className="py-0.5 text-right font-mono-num text-ink-primary">
                            {formatThbPrecise(b.unitPrice, 2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <Button
                  onClick={saveOrder}
                  disabled={saving || !input.partName || calculating}
                  className="mt-6 w-full"
                >
                  {saving ? t("quote.saving") : user ? t("quote.saveButton") : t("quote.loginToSave")}
                </Button>
              </>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

function round1(n: number) {
  return Math.round(n * 10) / 10;
}
function round2(n: number) {
  return Math.round(n * 100) / 100;
}

const inputClass =
  "w-full rounded-lg border border-border-strong bg-surface-raised px-3 py-2 text-sm text-ink-primary outline-none focus:border-brand-blue";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink-secondary">{label}</span>
      {children}
    </label>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-ink-muted">{label}</p>
      <p className="font-mono-num text-ink-primary">{value}</p>
    </div>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-brand-blue/15 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-brand-blue">
      {children}
    </span>
  );
}
