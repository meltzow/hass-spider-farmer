import test from "node:test";
import assert from "node:assert/strict";
import { AUTO_TARGETS, STRINGS, compareReading, currentControllerStage, language, text, validWindow } from "./dashboard-model.mjs";

test("both UI languages contain every non-empty key", () => {
  assert.deepEqual(Object.keys(STRINGS.de).sort(), Object.keys(STRINGS.en).sort());
  for (const strings of Object.values(STRINGS)) assert.ok(Object.values(strings).every(value => typeof value === "string" && value.length));
  assert.equal(language("de-DE"), "de");
  assert.equal(language("en-GB"), "en");
  assert.equal(text("en", "measurements"), "Measurements");
  assert.equal(text("de", "measurements"), "Messwerte");
  assert.equal(text("en", "start"), "Start time");
  assert.equal(text("de", "start"), "Startzeit");
});

test("window validation accepts overnight and rejects ambiguous or invalid inputs", () => {
  assert.ok(validWindow("18:00", "06:00", "60"));
  assert.ok(validWindow("08:00:00", "20:00:00", "1"));
  for (const args of [["08:00", "08:00:00", "50"], ["25:00", "12:00", "50"], ["08:00", "20:00", ""], ["08:00", "20:00", "0"], ["08:00", "20:00", "101"], ["08:00", "20:00", "5.5"]]) assert.equal(validWindow(...args), false);
});

test("plan comparison distinguishes below, within, above and missing live readings", () => {
  assert.equal(compareReading("21", AUTO_TARGETS.seedling.temperature), "low");
  assert.equal(compareReading("22", AUTO_TARGETS.seedling.temperature), "inRange");
  assert.equal(compareReading("26", AUTO_TARGETS.seedling.temperature), "high");
  assert.equal(compareReading("unavailable", AUTO_TARGETS.seedling.temperature), "noReading");
  assert.equal(compareReading("0", AUTO_TARGETS.seedling.ppfd), "low");
});

test("controller phase is selected only from an enabled plan with matching dates", () => {
  const plan = { enabled: true, stages: [{ label: "Growth", start_date: "2026-11-01", end_date: "2026-11-30" }, { label: "Flower", start_date: "2026-12-01", end_date: "2026-12-31" }] };
  assert.equal(currentControllerStage(plan, "2026-12-01")?.label, "Flower");
  assert.equal(currentControllerStage(plan, "2027-01-01"), null);
  assert.equal(currentControllerStage({ ...plan, enabled: false }, "2026-12-01"), null);
});
