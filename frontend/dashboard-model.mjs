// User-facing dashboard strings are deliberately separate from HA backend names.
export const STRINGS = {
  en: {
    greenhouse: "Greenhouse", overview: "Overview", plantPlan: "Plant plan", system: "System", live: "Live controller data · interface draft",
    measurements: "Measurements", devices: "Digital devices", outlets: "Outlets", controller: "Controller",
    temperature: "Air temperature", humidity: "Relative humidity", vpd: "VPD", soil_temperature: "Soil temperature",
    soil_moisture: "Soil moisture", soil_ec: "Soil EC", ppfd: "PPFD", co2: "CO₂", light: "Light · digital port",
    blower: "Exhaust fan", fan: "Circulation fan", light_mode: "Operating mode", window: "Daily light window",
    noWindow: "No complete time window reported by the controller.", editWindow: "Edit light window",
    unavailable: "No current reading",
    noDevice: "Greyed-out devices have no current status report.", systemNote: "Account, diagnostics and name management remain on the device page.",
    devicePage: "Device and diagnostics", close: "Close", start: "Start time", end: "End time", brightness: "Brightness",
    save: "Save and activate", cancel: "Cancel", saving: "Sending…", sent: "Command sent. Actual light switching is not yet confirmed.",
    invalid: "Choose different start/end times and brightness from 1 to 100%.", failed: "Could not save the window.",
    windowNote: "Controller local time. An end before the start spans midnight. Save activates the real controller's time-window mode.",
    outlet: "Outlet", confirmOutlet: "Switch this real outlet?", loading: "Loading controls…",
    controlsFailed: "Controls could not be loaded. Reload the page.",
    controllerPlan: "Controller plan", active: "Enabled", inactive: "Stopped", noPlan: "No plan reported by the controller.",
    currentStage: "Current phase by controller dates", noCurrentStage: "No phase covers today; check the dates in the Spider Farmer app.", inactiveStage: "Plan disabled",
    stageDates: "Controller phases", referenceProfile: "Comparison profile", auto: "Cannabis · autoflower (example)", photo: "Cannabis · photoperiod (light cycle only)",
    comparisonStage: "Comparison phase", chooseStage: "Choose a phase", seedling: "Seedling", vegetative: "Vegetative growth", earlyFlower: "Early flowering", lateFlower: "Late flowering",
    referenceNote: "These are example ranges, not controller settings. Choosing this profile or phase sends nothing to the device.",
    photoNote: "Photoperiod plants typically change from 18/6 to 12/12 for flowering. Environment ranges for this profile are not configured yet.",
    autoNote: "Autoflowers flower by age. 18/6 is a common light cycle through flowering; no automatic 12/12 switch is required.",
    comparisonMissing: "Select a comparison phase to see measured values against example ranges.", target: "Reference range", low: "Below range", high: "Above range", inRange: "Within range", noReading: "No current reading", lightOff: "Light off · no PPFD comparison", current: "Current", controllerMode: "Light operating mode", unknownStage: "Unclear controller phase", planReadOnly: "The app template name and effective stage switching are not verified.",
    planToggleWarning: "Starting or stopping the plan may immediately change connected lights and climate devices. The controller must confirm the new state.", planToggleConfirm: "Change the real controller's planting plan state?", planControlMissing: "Plan control is not mapped in this dashboard.",
    lightPort: "Light", timeWindow: "Time window", ppfdWindow: "Configured PPFD window", duration: "Light duration", targetBrightness: "Brightness", configuredTargets: "Configured environment", day: "Day", night: "Night", deadband: "Deadband", dayPeriod: "Day period", modeCode: "Mode code", noLightWindow: "No complete enabled time window", hours: "h light", referenceCycle: "Reference light cycle", configuredCycle: "Configured light cycle", separateWindow: "Separate light setting", planWindow: "Saved plan window", lightCycleCaution: "The separate light setting and saved plan windows are different controller blocks. A stopped plan does not run its phase windows; mode and weekdays can also affect the active cycle.", vpdNote: "VPD combines temperature and humidity. It is a reading, not a separate controller target.",
  },
  de: {
    greenhouse: "Gewächshaus", overview: "Übersicht", plantPlan: "Pflanzplan", system: "System", live: "Echte Controllerwerte · Oberflächenentwurf",
    measurements: "Messwerte", devices: "Digitale Geräte", outlets: "Steckdosen", controller: "Controller",
    temperature: "Lufttemperatur", humidity: "Luftfeuchtigkeit", vpd: "VPD", soil_temperature: "Bodentemperatur",
    soil_moisture: "Bodenfeuchte", soil_ec: "Boden-EC", ppfd: "PPFD", co2: "CO₂", light: "Licht · digitaler Anschluss",
    blower: "Abluft", fan: "Umluft", light_mode: "Betriebsmodus", window: "Tägliches Lichtfenster",
    noWindow: "Kein vollständiges Zeitfenster vom Controller gemeldet.", editWindow: "Lichtfenster bearbeiten",
    unavailable: "Kein aktueller Messwert",
    noDevice: "Ausgegraute Geräte haben keinen aktuellen Statusbericht.", systemNote: "Konto, Diagnose und Namensverwaltung bleiben auf der Geräteseite.",
    devicePage: "Gerät und Diagnose", close: "Schließen", start: "Startzeit", end: "Endzeit", brightness: "Helligkeit",
    save: "Speichern und aktivieren", cancel: "Abbrechen", saving: "Wird gesendet…", sent: "Befehl gesendet. Die tatsächliche Lichtschaltung ist noch nicht bestätigt.",
    invalid: "Wähle unterschiedliche Start-/Endzeiten und eine Helligkeit von 1 bis 100 %.", failed: "Das Lichtfenster konnte nicht gespeichert werden.",
    windowNote: "Lokale Controller-Uhrzeit. Ende vor Start gilt über Mitternacht. Speichern aktiviert den Zeitfenstermodus am echten Controller.",
    outlet: "Steckdose", confirmOutlet: "Diese echte Steckdose umschalten?", loading: "Bedienelemente werden geladen…",
    controlsFailed: "Bedienelemente konnten nicht geladen werden. Lade die Seite neu.",
    controllerPlan: "Controller-Pflanzplan", active: "Aktiviert", inactive: "Gestoppt", noPlan: "Der Controller meldet keinen Pflanzplan.",
    currentStage: "Aktuelle Phase nach Controller-Datum", noCurrentStage: "Keine Phase umfasst den heutigen Tag; prüfe die Daten in der Spider-Farmer-App.", inactiveStage: "Plan deaktiviert",
    stageDates: "Controller-Phasen", referenceProfile: "Vergleichsprofil", auto: "Cannabis · Autoflower (Beispiel)", photo: "Cannabis · photoperiodisch (nur Lichtzyklus)",
    comparisonStage: "Vergleichsphase", chooseStage: "Phase wählen", seedling: "Keimling", vegetative: "Wachstum", earlyFlower: "Frühe Blüte", lateFlower: "Späte Blüte",
    referenceNote: "Dies sind Beispielbereiche, keine Controller-Einstellungen. Die Auswahl von Vergleichsprofil und Phase sendet nichts ans Gerät.",
    photoNote: "Photoperiodische Pflanzen werden für die Blüte üblicherweise von 18/6 auf 12/12 umgestellt. Umgebungsbereiche sind für dieses Profil noch nicht hinterlegt.",
    autoNote: "Autoflower blüht altersabhängig. 18/6 ist ein gängiger Lichtzyklus auch während der Blüte; eine automatische 12/12-Umschaltung ist nicht nötig.",
    comparisonMissing: "Wähle eine Vergleichsphase, um Messwerte mit Beispielbereichen zu vergleichen.", target: "Referenzbereich", low: "Unter Bereich", high: "Über Bereich", inRange: "Im Bereich", noReading: "Kein aktueller Messwert", lightOff: "Licht aus · kein PPFD-Vergleich", current: "Aktuell", controllerMode: "Licht-Betriebsmodus", unknownStage: "Controller-Phase unklar", planReadOnly: "Name der App-Vorlage und wirksame Phasenumschaltung sind noch nicht verifiziert.",
    planToggleWarning: "Das Starten oder Stoppen kann angeschlossene Lampen und Klimageräte sofort verändern. Der Controller muss den neuen Zustand bestätigen.", planToggleConfirm: "Den echten Pflanzplan am Controller umschalten?", planControlMissing: "Die Plansteuerung ist in diesem Dashboard noch nicht zugeordnet.",
    lightPort: "Lampe", timeWindow: "Zeitfenster", ppfdWindow: "Konfiguriertes PPFD-Zeitfenster", duration: "Lichtdauer", targetBrightness: "Helligkeit", configuredTargets: "Eingestellte Umgebung", day: "Tag", night: "Nacht", deadband: "Totband", dayPeriod: "Tageszeit", modeCode: "Moduscode", noLightWindow: "Kein vollständiges aktives Zeitfenster", hours: "h Licht", referenceCycle: "Referenz-Lichtzyklus", configuredCycle: "Eingestellter Lichtzyklus", separateWindow: "Eigenständiges Lichtfenster", planWindow: "Gespeichertes Planfenster", lightCycleCaution: "Das eigenständige Lichtfenster und die gespeicherten Planfenster sind verschiedene Controller-Einstellungen. Bei gestopptem Plan laufen seine Phasenfenster nicht; Modus und Wochentage können den wirksamen Zyklus ebenfalls beeinflussen.", vpdNote: "VPD ergibt sich aus Temperatur und Luftfeuchte. Es ist ein Messwert, kein eigenes Controller-Ziel.",
  },
};

// Examples from MSNL's 2026 autoflower temperature/RH and PPFD guides.
// The ranges are reference data, not verified controller setpoints.
export const AUTO_TARGETS = {
  seedling: { temperature: [22, 25], humidity: [60, 70], vpd: [0.4, 0.8], ppfd: [100, 300] },
  vegetative: { temperature: [22, 26], humidity: [50, 60], vpd: [0.8, 1.2], ppfd: [400, 600] },
  earlyFlower: { temperature: [22, 25], humidity: [45, 55], vpd: [1.0, 1.5], ppfd: [700, 900] },
  lateFlower: { temperature: [20, 24], humidity: [40, 50], vpd: [1.0, 1.5], ppfd: [700, 900] },
};

export function referenceLightHours(profile, stage) {
  if (!stage) return null;
  return profile === "photo" && ["earlyFlower", "lateFlower"].includes(stage) ? 12 : 18;
}

export function clockTime(seconds) {
  if (!Number.isInteger(seconds) || seconds < 0 || seconds >= 86400) return null;
  return `${String(Math.floor(seconds / 3600)).padStart(2, "0")}:${String(Math.floor(seconds % 3600 / 60)).padStart(2, "0")}`;
}

export function periodHours(period) {
  if (!period?.enabled || clockTime(period.start_seconds) === null || clockTime(period.end_seconds) === null || period.start_seconds === period.end_seconds) return null;
  return ((period.end_seconds - period.start_seconds + 86400) % 86400) / 3600;
}

export function configuredStageLightHours(stage) {
  const light = stage?.light1;
  if (light?.mode_type !== 1) return null;
  const periods = (light.time_periods || []).filter(period => period.enabled);
  if (periods.length !== 1 || periods[0].weekmask !== 127) return null;
  return periodHours(periods[0]);
}

export function compareReading(reading, range) {
  if (!range || reading == null || ["", "unknown", "unavailable"].includes(String(reading))) return "noReading";
  const value = Number(reading);
  if (!Number.isFinite(value)) return "noReading";
  return value < range[0] ? "low" : value > range[1] ? "high" : "inRange";
}

export function currentControllerStage(plan, today) {
  if (!plan?.enabled || !Array.isArray(plan.stages)) return null;
  return plan.stages.find(stage => stage?.start_date && stage?.end_date && stage.start_date <= today && today <= stage.end_date) || null;
}

export function language(value = "en") {
  return String(value).toLowerCase().startsWith("de") ? "de" : "en";
}
export function text(locale, key) {
  return STRINGS[language(locale)][key] ?? STRINGS.en[key] ?? key;
}
export function validWindow(start, end, brightness) {
  const validTime = value => /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(value || "");
  const normalized = value => value?.length === 5 ? value + ":00" : value;
  const value = Number(brightness);
  return validTime(start) && validTime(end) && normalized(start) !== normalized(end) && brightness !== "" && Number.isInteger(value) && value >= 1 && value <= 100;
}
