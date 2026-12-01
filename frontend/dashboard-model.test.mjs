import test from "node:test";
import assert from "node:assert/strict";
import { STRINGS, PROFILES, language, text, compareReading, validWindow } from "./dashboard-model.mjs";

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

test("reference comparison distinguishes below, edge, inside and above", () => {
  const range = PROFILES.tomato.targets.temperature;
  assert.equal(compareReading("20", "°C", range).state, "below");
  assert.equal(compareReading("21", "°C", range).state, "lowerEdge");
  assert.equal(compareReading("24", "°C", range).state, "within");
  assert.equal(compareReading("26.5", "°C", range).state, "upperEdge");
  assert.equal(compareReading("28", "°C", range).state, "above");
  assert.equal(compareReading("20", "°C", range).distance, 1);
});

test("unknown, unavailable, missing units and missing targets do not imply healthy", () => {
  for (const raw of [null, undefined, "", "unknown", "unavailable", "bad"]) assert.equal(compareReading(raw, "°C", PROFILES.tomato.targets.temperature).state, "unavailable");
  assert.equal(compareReading("75", "°F", PROFILES.tomato.targets.temperature).state, "noTargets");
  assert.equal(compareReading("26", "%", null).state, "noTargets");
  assert.deepEqual(PROFILES.cannabis.targets, {});
  assert.equal(PROFILES.tomato.targets.soil_moisture, undefined);
});

test("window validation accepts overnight and rejects ambiguous or invalid inputs", () => {
  assert.ok(validWindow("18:00", "06:00", "60"));
  assert.ok(validWindow("08:00:00", "20:00:00", "1"));
  for (const args of [["08:00", "08:00:00", "50"], ["25:00", "12:00", "50"], ["08:00", "20:00", ""], ["08:00", "20:00", "0"], ["08:00", "20:00", "101"], ["08:00", "20:00", "5.5"]]) assert.equal(validWindow(...args), false);
});
