# Plant plan: controller state and plant reference ranges

## First dashboard slice

The optional dashboard keeps **Overview** unchanged and adds **Plant plan**.
The new tab reads a bounded summary of `getConfigFile.plan` from the light entity:
enabled state, phase labels, observed packed dates, per-light time/PPFD windows,
and environmental targets. The phase shown as
current is inferred only when today's HA-timezone date falls inside an enabled
controller phase. The app template's name is not in this MQTT block; the tab
therefore does not invent a selected "Cannabis" plan name. A plan with past
dates can still report `enabled: 1`; this is shown as no current phase.
The separate `device.light.timePeriod` and the saved
`plan.stage[*].light1.timePeriod` are shown with distinct labels. Their
`startTime` and `endTime` values are seconds since midnight and are formatted
directly without a timezone shift. The HA timezone is used only to choose
which plan date counts as today.

The PS5 device also exposes a Plant plan switch. It re-reads the entire current
plan, changes only `enabled`, and requires a subsequent controller readback.
The dashboard offers this switch with a confirmation prompt when its entity is
mapped. This `setConfigField(["plan"])` write is inferred from the generic
config protocol; an app command trace and physical PS5 acceptance are still
needed before claiming it behaves exactly like the app's **Start plan** button.
No live plan command was sent during development of this slice.

Separately, a browser-local comparison selector has an **Autoflower example**
and a **Photoperiod light-cycle explanation**. The user must choose the actual
phase before any comparison appears. This selection is a preview, not persisted
in Home Assistant or written to Spider Farmer. It never changes the controller
plan, targets, outlets or light schedule. The current light operating mode is
shown beside the plan to make manual-mode overrides visible.

Temperature, relative humidity, VPD and PPFD cards compare live HA readings with
example ranges. `unknown` and `unavailable` are not treated as zero; PPFD is
not classified as too low when the light is off. PPFD is an instantaneous
measurement at the sensor, not the daily light integral (DLI) at the canopy.
The card does not diagnose whole-day light exposure or automate climate. VPD
reference ranges (seedling 0.4–0.8, vegetative 0.8–1.2, flower 1.0–1.5 kPa)
follow the [Spider Farmer GGS FAQ](https://spiderfarmer.eu/ggs-faq/). VPD is
derived from temperature and humidity; the displayed controller VPD does not
establish a leaf-temperature-adjusted value. The dashboard does not set VPD
as a controller target.

## Three independent autoflower sources

Values differ by source and cultivar. These are starting ranges, not
controller defaults or guaranteed ideal values. Temperature below is for
lights-on where a source makes the distinction. Fahrenheit values from
Homegrown are rounded to whole Celsius in this comparison.

| Source | Seedling | Vegetative | Early flower | Late flower | Light cycle |
| --- | --- | --- | --- | --- | --- |
| [Royal Queen Seeds](https://www.royalqueenseeds.com/uk/content/18-autoflowering-cannabis-seeds) | No phase table; about 21 °C general | No phase table | Flower RH 40–50% | No separate value | 18/6 or 24/0 throughout; flowering is age-driven |
| [Homegrown Cannabis](https://homegrowncannabis.com/grow-your-own/article/growing-autoflowers) | Weeks 1–2: 21–26 °C, RH 70–80% | Weeks 3–4: 22–29 °C, RH 50–60% | Weeks 5–7: 21–29 °C, RH 40–55% | Weeks 8–12: 18–27 °C, RH 35–45% | 18/6 throughout |
| [MSNL Seeds](https://www.msnlseeds.com/blog/best-temperature-and-humidity-for-autoflowers/) | 22–25 °C, RH 60–70% | 22–26 °C, RH 50–60% | 22–25 °C, RH 45–55% | 20–24 °C, RH 40–50% | [18/6 or 20/4](https://www.msnlseeds.com/blog/how-to-maximise-autoflower-yields/) |

The first example profile uses the MSNL temperature/RH ranges, plus that
publisher's [PPFD examples](https://www.msnlseeds.com/uk/blog/autoflower-lighting-explained-par-ppfd-and-dli):
seedling 100–300, vegetative 400–600, flowering 700–900 µmol/m²/s.
These PPFD ranges should not be treated as an automatic dimming rule: the same
MSNL light article states a flowering DLI of 35–45 mol/m²/day and an 18–20 h
light cycle. 700–900 PPFD for 18–20 h would yield approximately 45–65 DLI
under constant intensity, so the article's example figures are not fully
consistent with one another. We expose the source rather than claim precision.

For **photoperiod** plants, an 18/6 vegetative cycle followed by 12/12 for
flowering is the standard distinction described by
[Royal Queen Seeds](https://www.royalqueenseeds.com/uk/content/18-autoflowering-cannabis-seeds).
Autoflowers do not require that 12/12 switch. The current preview does not
assign photoperiod climate ranges or issue either schedule.

## Data ownership and next feature boundary

1. **Cloud templates**: observed REST reads list system/account templates.
   Their exact content and safe selection/apply flow are not implemented.
2. **Controller plan**: MQTT `getConfigFile.plan` reports stage dates, targets
   and per-stage light blocks. The dashboard displays those settings and
   calculates a daily 21/3-style cycle only from one enabled all-week
   time-window period in observed mode 1. It does not infer a cycle from an
   opaque mode code. Effective scheduling and date changes without cloud access
   need a controlled offline test. `modeType: 12` is a mode code, not 12 hours.
   A configured PPFD window is shown as such, with no assertion that it is
   effective in an unverified mode.
3. **Local plant profile**: curated, versioned reference data for comparing
   sensors. It must remain distinct from the controller's actual target values
   and from an app template name. A later feature should persist plant/cultivar,
   phase, start date, source and user-edited ranges in HA; it can then offer a
   reviewed proposal to copy selected values to the controller.

Before an editor sends stage or target writes, verify the full PS5 payload and
app behavior, re-read configuration immediately before writing, show a diff,
request an explicit user action, then confirm the resulting controller readback.
No stage write or automatic actuator control is part of this slice.
