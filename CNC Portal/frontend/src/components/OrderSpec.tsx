import { useI18n } from "../lib/i18n";
import type { Order } from "../lib/types";

/** Part specification + CAD geometry block shared by the customer and admin order pages. */
export function OrderSpec({ order }: { order: Order }) {
  const { t } = useI18n();
  const { input, result, cadFile } = order;
  return (
    <>
      <dl className="mt-4 space-y-2 text-sm">
        <Row label={t("common.material")} value={input.materialId.toUpperCase()} />
        <Row label={t("common.process")} value={t(`quote.process_${input.process}`)} />
        <Row label={t("common.size")} value={`${input.bboxXMm} × ${input.bboxYMm} × ${input.bboxZMm} mm`} />
        <Row
          label={t("common.partMass")}
          value={`${result.partMassG.toFixed(0)} g${result.geometryEstimated ? ` (${t("common.estimated")})` : ""}`}
        />
        <Row label={t("common.stock")} value={result.stockDescription} />
        <Row label={t("common.quantity")} value={result.quantity.toLocaleString()} />
        <Row label={t("common.tolerance")} value={t(`quote.tolerance_${input.tolerance}`)} />
        <Row label={t("common.complexity")} value={t(`quote.complexity_${input.complexity}`)} />
        <Row label={t("common.finish")} value={t(`quote.finish_${input.finish}`)} />
        <Row label={t("common.threadedHoles")} value={String(input.threadedHoles)} />
        <Row label={t("common.machiningTime")} value={t("quote.minPerPart", { n: result.machiningMinPerPart.toFixed(1) })} />
        <Row label={t("common.leadTime")} value={t("quote.days", { n: result.estimatedLeadTimeDays })} />
      </dl>

      {cadFile && (
        <div className="mt-5 border-t border-border pt-4">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-muted">CAD — {cadFile.filename}</p>
          <dl className="mt-2 grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-2">
            <Row label={t("quote.volume")} value={`${cadFile.volumeCm3.toFixed(2)} cm³`} />
            <Row label={t("quote.surfaceArea")} value={`${cadFile.surfaceAreaCm2.toFixed(1)} cm²`} />
            <Row
              label={t("quote.boundingBox")}
              value={`${cadFile.bboxXMm.toFixed(0)}×${cadFile.bboxYMm.toFixed(0)}×${cadFile.bboxZMm.toFixed(0)} mm`}
            />
            <Row label={t("quote.triangles")} value={cadFile.triangleCount.toLocaleString()} />
            {cadFile.estimatedWallThicknessMm != null && (
              <Row label={t("quote.wallThickness")} value={`${cadFile.estimatedWallThicknessMm.toFixed(2)} mm`} />
            )}
          </dl>
        </div>
      )}
    </>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <dt className="text-ink-secondary">{label}</dt>
      <dd className="text-right font-mono-num text-ink-primary">{value}</dd>
    </div>
  );
}
