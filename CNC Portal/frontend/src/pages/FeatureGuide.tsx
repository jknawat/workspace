import { Link } from "react-router-dom";
import { useI18n } from "../lib/i18n";
import { Card } from "../components/ui/Card";

const SECTIONS = [
  {
    title: "Holes",
    body: [
      "Use standard drill sizes wherever the hole isn't a precision fit — they're cut in one plunge with a stock drill. Non-standard diameters are interpolated with an end mill, which is slower.",
      "Keep depth under 4× diameter for easy drilling; up to ~10× is possible with peck cycles, beyond that needs gun drilling. Blind holes end in a 118° cone unless you specify (and pay for) a flat bottom.",
      "Precision fits (H7 dowel or bearing bores) are reamed or bored — call them out only where needed, each adds a tool and an inspection step.",
    ],
  },
  {
    title: "Threads",
    body: [
      "Stick to metric coarse threads M3–M12 — every shop has the taps. Below M2 taps break easily; above M12 threads are usually thread-milled.",
      "Thread engagement beyond 1.5× the diameter adds almost no strength (the first few turns carry most of the load). In aluminum and plastics, 2× is plenty; for repeated assembly use helicoil inserts instead.",
      "Leave at least 0.5× diameter of un-threaded depth at the bottom of a blind tapped hole so the tap doesn't bottom out.",
    ],
  },
  {
    title: "Pockets & internal corners",
    body: [
      "Every inside vertical corner has a radius equal to the cutter's. Specify a radius ≥ 1/3 of pocket depth, a little larger than a standard tool (R3.2 for Ø6, R5.2 for Ø10) so the tool sweeps the corner instead of plunging into it.",
      "Keep pocket depth under 4× its smallest width. Longer tools deflect and must run slower; past 6× cost climbs fast and wall finish suffers.",
      "If a mating part needs a sharp corner, add a dog-bone or T-bone relief instead of asking for an impossible sharp internal corner.",
    ],
  },
  {
    title: "Walls & thin features",
    body: [
      "Minimum wall thickness: ~0.8 mm for metals, ~1.5 mm for plastics. Thinner walls vibrate during cutting (chatter), lose accuracy and may need extra fixturing or several light passes.",
      "Tall, thin ribs and bosses behave the same way — keep height under ~4× thickness where possible, or support them with fillets to the floor.",
      "Plastics (especially nylon) move with heat and moisture; leave wider tolerances on thin plastic features than you would on aluminum.",
    ],
  },
  {
    title: "Text, undercuts & setups",
    body: [
      "Engraved text is cheaper than raised text. Use a sans-serif font at ≥ 20 pt (about 5 mm tall) and ≥ 0.5 mm stroke so a small engraving cutter can follow it.",
      "Undercuts need special T-slot or lollipop cutters — keep them to standard widths (whole mm) and shallow depths, or redesign them out.",
      "Each extra face the shop has to reach is another setup. Group features on as few sides as possible; for genuinely multi-sided parts, 5-axis often costs less than four 3-axis setups.",
    ],
  },
];

export function FeatureGuide() {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-3xl px-6 py-14">
      <Link to="/resources" className="text-sm text-ink-secondary hover:text-ink-primary">
        {t("features.back")}
      </Link>
      <h1 className="mt-2 font-display text-3xl font-bold text-ink-primary">{t("features.title")}</h1>
      <p className="mt-2 text-ink-secondary">{t("features.subtitle")}</p>

      <div className="mt-8 space-y-8">
        {SECTIONS.map((section) => (
          <Card key={section.title}>
            <h2 className="font-display text-lg font-semibold text-ink-primary">{section.title}</h2>
            <div className="mt-3 space-y-2 text-sm text-ink-secondary">
              {section.body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
