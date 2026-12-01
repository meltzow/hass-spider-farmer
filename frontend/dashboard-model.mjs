// User-facing dashboard strings are deliberately separate from HA backend names.
export const STRINGS = {
  en: {
    greenhouse: "Greenhouse", overview: "Overview", system: "System", live: "Live controller data · interface draft",
    measurements: "Measurements", devices: "Digital devices", outlets: "Outlets", controller: "Controller",
    temperature: "Air temperature", humidity: "Relative humidity", vpd: "VPD", soil_temperature: "Soil temperature",
    soil_moisture: "Soil moisture", soil_ec: "Soil EC", ppfd: "PPFD", co2: "CO₂", light: "Light · digital port",
    blower: "Exhaust fan", fan: "Circulation fan", light_mode: "Operating mode", window: "Daily light window",
    noWindow: "No complete time window reported by the controller.", editWindow: "Edit light window",
    unavailable: "No current reading", profiles: "Plant profiles", loadProfile: "Load comparison profile",
    tomato: "Tomatoes · daytime example", cannabis: "Cannabis · placeholder", noProfile: "No comparison profile",
    profileHint: "Comparison only. Loading a profile does not change controller settings.",
    tomatoNote: "Broad daytime reference for protected tomato production; not a universal optimum. Variety, stage and growing medium matter.",
    emptyProfile: "This placeholder includes no growing recommendations or target values.",
    noTargets: "No target range configured", calibration: "Needs substrate / sensor calibration",
    noLight: "Light output % is not PPFD. No light target assessed without a suitable measurement.",
    water: "Water", waterNote: "Water consumption is not measured. No watering advice is derived from soil percentage alone.",
    below: "Below range", above: "Above range", within: "Within range", lowerEdge: "Within range · lower end",
    upperEdge: "Within range · upper end", warmer: "Air temperature below the reference range.",
    cooler: "Air temperature above the reference range.", moreHumidity: "Relative humidity below the reference range.",
    lessHumidity: "Relative humidity above the reference range.", target: "Reference", source: "Source and context",
    sourceName: "De Ruiter / Bayer: Temperature, Humidity and Water in Protected Culture Tomatoes",
    noDevice: "Greyed-out devices have no current status report.", systemNote: "Account, diagnostics and name management remain on the device page.",
    devicePage: "Device and diagnostics", close: "Close", start: "Start time", end: "End time", brightness: "Brightness",
    save: "Save and activate", cancel: "Cancel", saving: "Sending…", sent: "Command sent. Actual light switching is not yet confirmed.",
    invalid: "Choose different start/end times and brightness from 1 to 100%.", failed: "Could not save the window.",
    windowNote: "Controller local time. An end before the start spans midnight. Save activates the real controller's time-window mode.",
    outlet: "Outlet", confirmOutlet: "Switch this real outlet?", loading: "Loading controls…",
    controlsFailed: "Controls could not be loaded. Reload the page.", lower: "below", higher: "above",
  },
  de: {
    greenhouse: "Gewächshaus", overview: "Übersicht", system: "System", live: "Echte Controllerwerte · Oberflächenentwurf",
    measurements: "Messwerte", devices: "Digitale Geräte", outlets: "Steckdosen", controller: "Controller",
    temperature: "Lufttemperatur", humidity: "Luftfeuchtigkeit", vpd: "VPD", soil_temperature: "Bodentemperatur",
    soil_moisture: "Bodenfeuchte", soil_ec: "Boden-EC", ppfd: "PPFD", co2: "CO₂", light: "Licht · digitaler Anschluss",
    blower: "Abluft", fan: "Umluft", light_mode: "Betriebsmodus", window: "Tägliches Lichtfenster",
    noWindow: "Kein vollständiges Zeitfenster vom Controller gemeldet.", editWindow: "Lichtfenster bearbeiten",
    unavailable: "Kein aktueller Messwert", profiles: "Pflanzenprofile", loadProfile: "Vergleichsprofil laden",
    tomato: "Tomaten · Tagesbeispiel", cannabis: "Cannabis · Platzhalter", noProfile: "Kein Vergleichsprofil",
    profileHint: "Nur ein Vergleich. Ein Profil zu laden ändert keine Controller-Einstellungen.",
    tomatoNote: "Breiter Tagesrichtbereich für Tomaten im geschützten Anbau; kein universelles Optimum. Sorte, Phase und Substrat sind relevant.",
    emptyProfile: "Dieser Platzhalter enthält keine Anbauempfehlungen oder Zielwerte.",
    noTargets: "Kein Zielbereich hinterlegt", calibration: "Substrat- / Sensorkalibrierung erforderlich",
    noLight: "Lampenleistung in % ist kein PPFD. Ohne geeigneten Messwert wird kein Lichtziel bewertet.",
    water: "Wasser", waterNote: "Der Wasserverbrauch wird nicht gemessen. Aus Boden-Prozentwerten allein wird keine Gießempfehlung abgeleitet.",
    below: "Unterhalb des Bereichs", above: "Oberhalb des Bereichs", within: "Im Bereich", lowerEdge: "Im Bereich · unterer Rand",
    upperEdge: "Im Bereich · oberer Rand", warmer: "Lufttemperatur unterhalb des Richtbereichs.",
    cooler: "Lufttemperatur oberhalb des Richtbereichs.", moreHumidity: "Luftfeuchtigkeit unterhalb des Richtbereichs.",
    lessHumidity: "Luftfeuchtigkeit oberhalb des Richtbereichs.", target: "Richtbereich", source: "Quelle und Einordnung",
    sourceName: "De Ruiter / Bayer: Temperatur, Luftfeuchtigkeit und Wasser bei Tomaten im geschützten Anbau",
    noDevice: "Ausgegraute Geräte haben keinen aktuellen Statusbericht.", systemNote: "Konto, Diagnose und Namensverwaltung bleiben auf der Geräteseite.",
    devicePage: "Gerät und Diagnose", close: "Schließen", start: "Startzeit", end: "Endzeit", brightness: "Helligkeit",
    save: "Speichern und aktivieren", cancel: "Abbrechen", saving: "Wird gesendet…", sent: "Befehl gesendet. Die tatsächliche Lichtschaltung ist noch nicht bestätigt.",
    invalid: "Wähle unterschiedliche Start-/Endzeiten und eine Helligkeit von 1 bis 100 %.", failed: "Das Lichtfenster konnte nicht gespeichert werden.",
    windowNote: "Lokale Controller-Uhrzeit. Ende vor Start gilt über Mitternacht. Speichern aktiviert den Zeitfenstermodus am echten Controller.",
    outlet: "Steckdose", confirmOutlet: "Diese echte Steckdose umschalten?", loading: "Bedienelemente werden geladen…",
    controlsFailed: "Bedienelemente konnten nicht geladen werden. Lade die Seite neu.", lower: "darunter", higher: "darüber",
  },
};

export function language(value = "en") {
  return String(value).toLowerCase().startsWith("de") ? "de" : "en";
}
export function text(locale, key) {
  return STRINGS[language(locale)][key] ?? STRINGS.en[key] ?? key;
}
export const TOMATO_SOURCE = "https://www.vegetables.bayer.com/content/dam/deruiterseeds/global/print-collateral/9068_DR_S4_TemperatureHumidityAndWaterInPCTomatoes.pdf";
export const PROFILES = {
  none: { label: "noProfile", targets: {} },
  tomato: { label: "tomato", targets: { temperature: { min: 21, max: 27, unit: "°C" }, humidity: { min: 60, max: 85, unit: "%" } }, source: TOMATO_SOURCE },
  cannabis: { label: "cannabis", targets: {} },
};

export function compareReading(raw, unit, range) {
  if (raw === null || raw === undefined || raw === "" || ["unknown", "unavailable"].includes(raw)) return { state: "unavailable" };
  const value = Number(raw);
  if (!Number.isFinite(value)) return { state: "unavailable" };
  if (!range || unit !== range.unit) return { state: "noTargets", value };
  const span = range.max - range.min;
  if (!(span > 0)) return { state: "noTargets", value };
  const fraction = (value - range.min) / span;
  const state = fraction < 0 ? "below" : fraction > 1 ? "above" : fraction < 0.2 ? "lowerEdge" : fraction > 0.8 ? "upperEdge" : "within";
  return { state, value, position: Math.max(0, Math.min(100, 25 + fraction * 50)), distance: Math.max(range.min - value, value - range.max, 0) };
}

export function validWindow(start, end, brightness) {
  const validTime = value => /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(value || "");
  const normalized = value => value?.length === 5 ? value + ":00" : value;
  const value = Number(brightness);
  return validTime(start) && validTime(end) && normalized(start) !== normalized(end) && brightness !== "" && Number.isInteger(value) && value >= 1 && value <= 100;
}
