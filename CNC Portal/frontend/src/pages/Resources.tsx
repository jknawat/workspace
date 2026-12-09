import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { useI18n } from "../lib/i18n";
import { FINISHES, finishAllowed, type Material } from "../lib/types";
import { Card } from "../components/ui/Card";

/** Aluminum 6061 roughing rate is the 1.0× baseline for the relative-time column. */
const BASELINE_MRR = 30;

export function Resources() {
  const { t, lang } = useI18n();
  const [materials, setMaterials] = useState<Material[]>([]);

  useEffect(() => {
    api.materials().then(({ materials }) => setMaterials(materials)).catch(() => setMaterials([]));
  }, []);

  const TOOLS = [
    { to: "/resources/feeds-and-speeds", title: t("resources.feedsTitle"), body: t("resources.feedsBody") },
    { to: "/resources/design-guide", title: t("resources.designTitle"), body: t("resources.designBody") },
  ];

  const TOLERANCES = [
    { cls: t("quote.tolerance_standard"), typical: "±0.1 mm", when: t("resources.tolStdWhen") },
    { cls: t("quote.tolerance_precision"), typical: "±0.05 mm", when: t("resources.tolPrecWhen") },
    { cls: t("quote.tolerance_high-precision"), typical: "±0.01 mm", when: t("resources.tolHighWhen") },
  ];

  const DFM_TIPS = [1, 2, 3, 4, 5].map((n) => ({
    title: t(`resources.dfmTip${n as 1 | 2 | 3 | 4 | 5}Title`),
    body: t(`resources.dfmTip${n as 1 | 2 | 3 | 4 | 5}Body`),
  }));

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-ink-primary">{t("resources.title")}</h1>
      <p className="mt-2 max-w-2xl text-ink-secondary">{t("resources.subtitle")}</p>

      <section className="mt-10">
        <h2 className="font-display text-xl font-semibold text-ink-primary">{t("resources.toolsTitle")}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {TOOLS.map((tool) => (
            <Link key={tool.to} to={tool.to}>
              <Card className="h-full transition-colors hover:border-border-strong">
                <h3 className="font-display text-sm font-semibold text-ink-primary">{tool.title}</h3>
                <p className="mt-2 text-sm text-ink-secondary">{tool.body}</p>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section className="mt-14">
        <h2 className="font-display text-xl font-semibold text-ink-primary">{t("resources.materialGuideTitle")}</h2>
        <Card className="mt-4 overflow-x-auto p-0">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-wide text-ink-muted">
                <th className="px-5 py-3 font-medium">{t("resources.tableMaterial")}</th>
                <th className="px-5 py-3 font-medium">{t("resources.tableDensity")}</th>
                <th className="px-5 py-3 font-medium">{t("resources.tableSpeed")}</th>
                <th className="px-5 py-3 font-medium">{t("resources.tableMachinability")}</th>
                <th className="px-5 py-3 font-medium">{t("resources.tableFinishes")}</th>
              </tr>
            </thead>
            <tbody>
              {materials.map((m, i) => (
                <tr key={m.id} className={i > 0 ? "border-t border-border" : ""}>
                  <td className="px-5 py-3">
                    <p className="font-medium text-ink-primary">{m.name}</p>
                    <p className="text-xs text-ink-muted">{lang === "th" ? m.notesTh : m.notes}</p>
                  </td>
                  <td className="px-5 py-3 font-mono-num text-ink-secondary">{m.density} g/cm³</td>
                  <td className="px-5 py-3 font-mono-num text-ink-secondary">{m.cuttingSpeedMPerMin} m/min</td>
                  <td className="px-5 py-3 font-mono-num text-ink-secondary">
                    {(BASELINE_MRR / m.roughingMrrCm3PerMin).toFixed(1)}×
                  </td>
                  <td className="px-5 py-3 text-xs text-ink-secondary">
                    {FINISHES.filter((f) => f !== "as-machined" && finishAllowed(f, m.group))
                      .map((f) => t(`quote.finish_${f}`))
                      .join(", ")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </section>

      <section className="mt-14">
        <h2 className="font-display text-xl font-semibold text-ink-primary">{t("resources.toleranceTitle")}</h2>
        <Card className="mt-4 overflow-x-auto p-0">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase tracking-wide text-ink-muted">
                <th className="px-5 py-3 font-medium">{t("resources.tableClass")}</th>
                <th className="px-5 py-3 font-medium">{t("resources.tableTypical")}</th>
                <th className="px-5 py-3 font-medium">{t("resources.tableWhen")}</th>
              </tr>
            </thead>
            <tbody>
              {TOLERANCES.map((row, i) => (
                <tr key={row.typical} className={i > 0 ? "border-t border-border" : ""}>
                  <td className="px-5 py-3 font-medium text-ink-primary">{row.cls}</td>
                  <td className="px-5 py-3 font-mono-num text-ink-secondary">{row.typical}</td>
                  <td className="px-5 py-3 text-ink-secondary">{row.when}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </section>

      <section className="mt-14">
        <h2 className="font-display text-xl font-semibold text-ink-primary">{t("resources.dfmTitle")}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {DFM_TIPS.map((tip) => (
            <Card key={tip.title}>
              <h3 className="font-display text-sm font-semibold text-ink-primary">{tip.title}</h3>
              <p className="mt-2 text-sm text-ink-secondary">{tip.body}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
