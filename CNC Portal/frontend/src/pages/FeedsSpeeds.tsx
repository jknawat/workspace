import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { useI18n } from "../lib/i18n";
import type { Material } from "../lib/types";
import { Card } from "../components/ui/Card";

/** Chip load in the material data is for a Ø10 mm cutter; scale it with diameter, within sane bounds. */
function chipLoadFor(material: Material, diameterMm: number) {
  const scale = Math.min(1.6, Math.max(0.3, diameterMm / 10));
  return material.chipLoadMm * scale;
}

export function FeedsSpeeds() {
  const { t } = useI18n();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [materialId, setMaterialId] = useState("al6061");
  const [diameter, setDiameter] = useState(10);
  const [flutes, setFlutes] = useState(3);
  const [maxRpm, setMaxRpm] = useState(12000);

  useEffect(() => {
    api.materials().then(({ materials }) => setMaterials(materials)).catch(() => setMaterials([]));
  }, []);

  const material = materials.find((m) => m.id === materialId);
  const valid = material && diameter > 0 && flutes > 0 && maxRpm > 0;

  let calc: null | {
    rpm: number;
    vc: number;
    capped: boolean;
    fz: number;
    feed: number;
    ae: number;
    ap: number;
    mrr: number;
  } = null;
  if (valid) {
    const idealRpm = (material.cuttingSpeedMPerMin * 1000) / (Math.PI * diameter);
    const rpm = Math.min(idealRpm, maxRpm);
    const vc = (Math.PI * diameter * rpm) / 1000;
    const fz = chipLoadFor(material, diameter);
    const feed = rpm * fz * flutes; // mm/min
    const ae = 0.15 * diameter;
    const ap = 1.5 * diameter;
    const mrr = (ae * ap * feed) / 1000; // cm3/min
    calc = { rpm, vc, capped: idealRpm > maxRpm, fz, feed, ae, ap, mrr };
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <Link to="/resources" className="text-sm text-ink-secondary hover:text-ink-primary">
        {t("feeds.back")}
      </Link>
      <h1 className="mt-2 font-display text-3xl font-bold text-ink-primary">{t("feeds.title")}</h1>
      <p className="mt-2 text-ink-secondary">{t("feeds.subtitle")}</p>

      <Card className="mt-8 space-y-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t("feeds.materialLabel")}>
            <select value={materialId} onChange={(e) => setMaterialId(e.target.value)} className={inputClass}>
              {materials.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t("feeds.diameterLabel")}>
            <input type="number" min={0.5} step="0.5" value={diameter} onChange={(e) => setDiameter(Number(e.target.value))} className={inputClass} />
          </Field>
          <Field label={t("feeds.flutesLabel")}>
            <select value={flutes} onChange={(e) => setFlutes(Number(e.target.value))} className={inputClass}>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t("feeds.maxRpmLabel")}>
            <input type="number" min={1000} step="1000" value={maxRpm} onChange={(e) => setMaxRpm(Number(e.target.value))} className={inputClass} />
          </Field>
        </div>

        {calc && (
          <div className="rounded-lg border border-border bg-surface-raised p-5">
            <div className="grid grid-cols-2 gap-5">
              <Result label={t("feeds.rpm")} value={`${Math.round(calc.rpm).toLocaleString()} rpm`} big />
              <Result label={t("feeds.feed")} value={`${Math.round(calc.feed).toLocaleString()} mm/min`} big />
              <Result label={t("feeds.cuttingSpeed")} value={`${Math.round(calc.vc)} m/min`} />
              <Result label={t("feeds.chipLoad")} value={`${calc.fz.toFixed(3)} mm/tooth`} />
            </div>
            <div className="mt-5 border-t border-border pt-4">
              <p className="text-sm font-medium text-ink-primary">{t("feeds.roughing")}</p>
              <p className="mt-1 text-xs text-ink-muted">
                {t("feeds.roughingBody", { ae: calc.ae.toFixed(1), ap: calc.ap.toFixed(1) })}
              </p>
              <p className="mt-2 font-mono-num text-ink-primary">
                {t("feeds.mrr")}: {calc.mrr.toFixed(1)} cm³/min
              </p>
            </div>
            {calc.capped && (
              <p className="mt-4 text-xs text-status-serious">{t("feeds.capped", { vc: Math.round(calc.vc) })}</p>
            )}
            <p className="mt-4 text-xs text-ink-muted">{t("feeds.note")}</p>
          </div>
        )}
      </Card>
    </div>
  );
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

function Result({ label, value, big }: { label: string; value: string; big?: boolean }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">{label}</p>
      <p className={`mt-1 font-mono-num font-bold text-ink-primary ${big ? "text-2xl" : "text-base"}`}>{value}</p>
    </div>
  );
}
