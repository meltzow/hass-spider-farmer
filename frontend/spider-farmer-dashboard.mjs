import { AUTO_TARGETS, clockTime, compareReading, configuredStageLightHours, currentControllerStage, language, periodHours, referenceLightHours, text, validWindow } from "./dashboard-model.mjs?v=8";

const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
const METRICS = ["temperature", "humidity", "vpd", "soil_temperature", "soil_moisture", "soil_ec", "ppfd", "co2"];

class SpiderFarmerDashboard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._cards = [];
    this._page = "overview";
    this._comparisonProfile = "auto";
    this._comparisonStage = "";
    this._generation = 0;
  }
  setConfig(config) {
    if (!config.entities?.light) throw new Error("Configure the Spider Farmer entity mapping.");
    this._config = config;
    this._locale = null;
    if (this._hass) this.hass = this._hass;
  }
  set hass(hass) {
    this._hass = hass;
    if (!this._config) return;
    const locale = language(hass.language);
    if (locale !== this._locale) {
      this._locale = locale;
      this._build();
    } else {
      for (const card of this._cards) card.hass = hass;
      this._updateReadings();
    }
  }
  getCardSize() { return 12; }
  _t(key) { return text(this._locale, key); }
  _state(key) { return this._hass.states[this._config.entities[key]]; }
  _value(key) { return this._state(key)?.state; }
  _formatted(key) {
    const state = this._state(key);
    return state ? this._hass.formatEntityState(state) : this._t("unavailable");
  }
  _moreInfo(key) {
    this.dispatchEvent(new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId: this._config.entities[key] } }));
  }
  async _build() {
    const generation = ++this._generation;
    this.lang = this._locale;
    this._cards = [];
    this._stageKey = undefined;
    this.shadowRoot.innerHTML = `<style>
      :host{display:block;color:var(--primary-text-color);font-family:var(--paper-font-body1_-_font-family,Roboto,sans-serif)}
      *{box-sizing:border-box} .wrap{max-width:1480px;margin:auto;padding:20px}
      header{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:20px}
      h1{font-size:28px;margin:0 0 5px}h2{font-size:19px;margin:0 0 16px}p{line-height:1.5;margin:8px 0;color:var(--secondary-text-color)}
      .columns{display:grid;grid-template-columns:1.1fr 1fr 0.8fr;gap:24px;align-items:start}.tiles{display:grid;grid-template-columns:1fr 1fr;gap:12px}
      ha-card,.box{display:block;background:var(--ha-card-background,var(--card-background-color));border:1px solid var(--ha-card-border-color,var(--divider-color));border-radius:var(--ha-card-border-radius,12px);padding:16px}
      .actions{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
      input,button,select{font:inherit;color:var(--primary-text-color);border:1px solid var(--divider-color);border-radius:8px;background:var(--card-background-color);padding:10px 12px;min-height:44px}
      button{cursor:pointer}button.primary{background:var(--primary-color);color:var(--text-primary-color,#fff);border-color:transparent}button:disabled{opacity:.5;cursor:default}
      button[aria-current=page]{border-color:var(--primary-color)}button:focus-visible,input:focus-visible{outline:2px solid var(--primary-color);outline-offset:3px}
      .metric{cursor:pointer;min-height:112px}.label{color:var(--secondary-text-color);font-size:14px}.reading{font-size:26px;font-weight:500;margin:9px 0}
      .metric-heading{display:flex;align-items:center;gap:8px}.metric-heading ha-state-icon{color:var(--secondary-text-color);--mdc-icon-size:24px;flex-shrink:0}
      .sub{font-size:13px;color:var(--secondary-text-color)}
      .stack{display:grid;gap:12px}.fans{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}.native{display:contents}
      .hidden{display:none!important}
      .plan-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}.plan-grid h3{margin:0 0 10px}.plan-fields{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0}
      .plan-stages{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px;margin-top:16px}.plan-stage summary{cursor:pointer;list-style:none}.plan-stage summary .sub{display:block}.plan-stage summary::-webkit-details-marker{display:none}.plan-stage summary::after{content:"⌄";float:right;color:var(--secondary-text-color)}.plan-stage[open] summary::after{content:"⌃"}.plan-stage h3{margin:0 0 5px}.plan-stage .details{margin-top:14px;border-top:1px solid var(--divider-color);padding-top:12px}.plan-stage .details p{margin:5px 0}.plan-stage .block{margin-top:12px;padding-top:10px;border-top:1px solid var(--divider-color)}
      .comparison{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:12px}.comparison .reading{font-size:21px}.status{font-weight:600}.status.low,.status.high{color:var(--error-color,#d9534f)}.status.inRange{color:var(--success-color,#4caf50)}.status.noReading,.status.lightOff{color:var(--secondary-text-color)}
      dialog{color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:16px;max-width:min(520px,calc(100vw - 32px));width:100%;padding:24px}
      dialog::backdrop{background:rgba(0,0,0,.5)}dialog header{margin-bottom:12px}dialog h2{margin:0}form{display:grid;gap:16px}label{display:grid;gap:7px}output{line-height:1.5}dialog .actions{justify-content:flex-end}
      @media(max-width:1050px){.columns{grid-template-columns:1fr 1fr}.outlets{grid-column:1/-1}.outlets .stack{grid-template-columns:repeat(3,1fr)}}
      @media(max-width:650px){.wrap{padding:12px}.columns{grid-template-columns:1fr}.outlets{grid-column:auto}.outlets .stack{grid-template-columns:1fr 1fr}.reading{font-size:23px}}
      @media(max-width:750px){.plan-grid,.plan-fields{grid-template-columns:1fr}.comparison{grid-template-columns:repeat(2,minmax(0,1fr))}}
      @media(max-width:450px){.comparison{grid-template-columns:1fr}}
    </style><div class="wrap">
      <header><div><h1>${esc(this._t("greenhouse"))}</h1><p>${esc(this._t("live"))}</p></div><nav class="actions">
        <button data-page="overview">${esc(this._t("overview"))}</button><button data-page="plant-plan">${esc(this._t("plantPlan"))}</button><button data-page="system">${esc(this._t("system"))}</button>
      </nav></header>
      <div id="overview">
        <div class="columns"><section><h2>${esc(this._t("measurements"))}</h2><div class="tiles" id="metrics"></div>
        </section><section><h2>${esc(this._t("devices"))}</h2><div class="stack"><div id="light-control"></div><div id="mode-control"></div>
          <ha-card><strong>${esc(this._t("window"))}</strong><p id="window-summary"></p><button id="edit-window">${esc(this._t("editWindow"))}</button></ha-card>
        </div><div class="fans" id="fans"></div><p class="sub">${esc(this._t("noDevice"))}</p></section>
        <section class="outlets"><h2>${esc(this._t("outlets"))}</h2><div class="stack" id="outlets"></div></section></div>
      </div>
      <section id="plant-plan" class="hidden"><h2>${esc(this._t("plantPlan"))}</h2><div class="plan-grid">
        <ha-card><h3>${esc(this._t("controllerPlan"))}</h3><div id="controller-plan"></div><div id="plan-control"></div><p class="sub">${esc(this._t("planToggleWarning"))}</p><p class="sub">${esc(this._t("planReadOnly"))}</p></ha-card>
        <ha-card><h3>${esc(this._t("referenceProfile"))}</h3><div class="plan-fields"><label>${esc(this._t("referenceProfile"))}<select id="comparison-profile"><option value="auto">${esc(this._t("auto"))}</option><option value="photo">${esc(this._t("photo"))}</option></select></label>
          <label>${esc(this._t("comparisonStage"))}<select id="comparison-stage"><option value="">${esc(this._t("chooseStage"))}</option>${["seedling","vegetative","earlyFlower","lateFlower"].map(key => `<option value="${key}">${esc(this._t(key))}</option>`).join("")}</select></label></div>
          <p id="profile-note"></p><p id="reference-cycle"></p><p class="sub">${esc(this._t("referenceNote"))}</p></ha-card></div>
        <div id="plan-stages" class="plan-stages"></div><p class="sub">${esc(this._t("lightCycleCaution"))}</p><div id="plan-comparison" class="comparison"></div><p class="sub">${esc(this._t("vpdNote"))}</p>
      </section>
      <section id="system" class="hidden"><h2>${esc(this._t("system"))}</h2><div id="connection"></div><p>${esc(this._t("systemNote"))}</p><button id="device-page">${esc(this._t("devicePage"))}</button></section>
      <dialog id="window-dialog" aria-labelledby="window-title"><header><h2 id="window-title">${esc(this._t("window"))}</h2><button id="close-dialog" aria-label="${esc(this._t("close"))}">×</button></header>
        <p>${esc(this._t("windowNote"))}</p><form id="window-form" novalidate><label>${esc(this._t("start"))}<input name="start" type="time" step="60" required></label>
          <label>${esc(this._t("end"))}<input name="end" type="time" step="60" required></label><label>${esc(this._t("brightness"))} (%)<input name="brightness" type="number" min="1" max="100" step="1" required></label>
          <output id="form-result" aria-live="polite"></output><div class="actions"><button type="button" id="cancel-dialog">${esc(this._t("cancel"))}</button><button class="primary" type="submit" id="save-window">${esc(this._t("save"))}</button></div></form>
      </dialog></div>`;
    const root = this.shadowRoot;
    root.querySelectorAll("[data-page]").forEach(button => button.onclick = () => { this._page = button.dataset.page; this._showPage(); });
    root.querySelector("#comparison-profile").value = this._comparisonProfile;
    root.querySelector("#comparison-stage").value = this._comparisonStage;
    root.querySelector("#comparison-profile").onchange = event => { this._comparisonProfile = event.target.value; this._updatePlantPlan(); };
    root.querySelector("#comparison-stage").onchange = event => { this._comparisonStage = event.target.value; this._updatePlantPlan(); };
    root.querySelector("#edit-window").onclick = () => this._openWindow();
    root.querySelector("#close-dialog").onclick = root.querySelector("#cancel-dialog").onclick = () => { this._dialogOpen = false; root.querySelector("dialog").close(); };
    root.querySelector("dialog").oncancel = () => { this._dialogOpen = false; };
    root.querySelector("#window-form").onsubmit = event => this._saveWindow(event);
    root.querySelector("#window-form").oninput = () => this._captureDraft();
    root.querySelector("#device-page").onclick = () => { window.history.pushState(null, "", `/config/devices/device/${this._config.device_id}`); window.dispatchEvent(new Event("location-changed")); };
    this._showPage();
    this._updateReadings();
    if (this._dialogOpen) this._openWindow(true);
    try {
      this._helpers = await window.loadCardHelpers();
      if (generation !== this._generation) return;
      this._lightMode = undefined;
      this._updateLightControl();
      this._native("#mode-control", { type: "entities", show_header_toggle: false, entities: [{ entity: this._config.entities.light_mode, name: this._t("light_mode") }] });
      for (const key of ["blower", "fan"]) if (this._config.entities[key]) this._native("#fans", this._tile(key, this._t(key)));
      for (let n = 1; n <= 5; n++) {
        const key = `outlet_o${n}`;
        if (!this._config.entities[key]) continue;
        const alias = this._value(`outlet_name_o${n}`);
        const name = alias && !["unknown", "unavailable"].includes(alias) ? alias : `${this._t("outlet")} ${n}`;
        this._native("#outlets", this._tile(key, `${n} · ${name}`, { icon_tap_action: { action: "toggle", confirmation: { text: this._t("confirmOutlet") } } }));
      }
      this._native("#connection", this._tile("online", this._t("controller")));
      if (this._config.entities.plan_enabled) this._native("#plan-control", this._tile("plan_enabled", this._t("plantPlan"), {
        tap_action: { action: "toggle", confirmation: { text: this._t("planToggleConfirm") } },
        icon_tap_action: { action: "toggle", confirmation: { text: this._t("planToggleConfirm") } },
      }));
    } catch (error) {
      if (generation === this._generation) root.querySelector("#light-control").textContent = this._t("controlsFailed");
      console.error("Spider Farmer dashboard controls:", error);
    }
  }
  _showPage() {
    const root = this.shadowRoot;
    root.querySelector("#overview").classList.toggle("hidden", this._page !== "overview");
    root.querySelector("#system").classList.toggle("hidden", this._page !== "system");
    root.querySelector("#plant-plan").classList.toggle("hidden", this._page !== "plant-plan");
    root.querySelectorAll("[data-page]").forEach(button => button.setAttribute("aria-current", button.dataset.page === this._page ? "page" : "false"));
  }
  _tile(key, name, extra = {}) { return { type: "tile", entity: this._config.entities[key], name, tap_action: { action: "more-info" }, icon_tap_action: { action: "more-info" }, ...extra }; }
  _native(selector, config) {
    const card = this._helpers.createCardElement(config);
    card.hass = this._hass;
    this.shadowRoot.querySelector(selector).append(card);
    this._cards.push(card);
    return card;
  }
  _updateLightControl() {
    if (!this._helpers) return;
    const mode = this._value("light_mode");
    if (mode === this._lightMode && this._lightCard) return;
    this._lightMode = mode;
    const holder = this.shadowRoot.querySelector("#light-control");
    holder.replaceChildren();
    this._cards = this._cards.filter(card => card !== this._lightCard);
    this._lightCard = this._native("#light-control", this._tile("light", this._t("light"), mode === "manual" ? { features: [{ type: "light-brightness" }], features_position: "bottom" } : {}));
  }
  _updateReadings() {
    if (!this.shadowRoot.querySelector("#metrics")) return;
    this.shadowRoot.querySelector("#metrics").innerHTML = METRICS.filter(key => this._config.entities[key]).map(key => {
      return `<ha-card class="metric" data-metric="${key}" role="button" tabindex="0"><div class="metric-heading"><ha-state-icon aria-hidden="true"></ha-state-icon><div class="label">${esc(this._t(key))}</div></div><div class="reading">${esc(this._formatted(key))}</div></ha-card>`;
    }).join("");
    this.shadowRoot.querySelectorAll("[data-metric]").forEach(card => {
      const state = this._state(card.dataset.metric);
      const icon = card.querySelector("ha-state-icon");
      icon.hass = this._hass;
      icon.stateObj = state;
      icon.icon = this._hass.entities?.[this._config.entities[card.dataset.metric]]?.icon || state?.attributes.icon;
      card.onclick = () => this._moreInfo(card.dataset.metric);
      card.onkeydown = event => { if (["Enter", " "].includes(event.key)) { event.preventDefault(); this._moreInfo(card.dataset.metric); } };
    });
    const { start, end, brightness } = this._windowValues();
    this.shadowRoot.querySelector("#window-summary").textContent = validWindow(start,end,brightness) ? `${start.slice(0,5)} – ${end.slice(0,5)} · ${brightness} %` : this._t("noWindow");
    this._updateLightControl();
    this._updatePlantPlan();
  }
  _updatePlantPlan() {
    const root = this.shadowRoot;
    if (!root.querySelector("#controller-plan")) return;
    const plan = this._state("light")?.attributes.plant_plan;
    const todayParts = new Intl.DateTimeFormat("en-US", { timeZone: this._hass.config?.time_zone || "UTC", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
    const part = type => todayParts.find(item => item.type === type)?.value;
    const today = `${part("year")}-${part("month")}-${part("day")}`;
    const active = currentControllerStage(plan, today);
    const separate = this._windowValues();
    const separateText = validWindow(separate.start, separate.end, separate.brightness)
      ? `${separate.start.slice(0, 5)}–${separate.end.slice(0, 5)}` : this._t("noWindow");
    root.querySelector("#controller-plan").innerHTML = !plan ? `<p>${esc(this._t("noPlan"))}</p>` :
      `<p class="status ${plan.enabled ? "inRange" : "noReading"}">${esc(plan.enabled ? this._t("active") : this._t("inactive"))}</p>
       <p>${esc(this._t("currentStage"))}: <strong>${esc(plan.enabled ? active?.label || this._t("noCurrentStage") : this._t("inactiveStage"))}</strong></p>
       <p>${esc(this._t("controllerMode"))}: ${esc(this._formatted("light_mode"))}</p>
       <p>${esc(this._t("separateWindow"))}: <strong>${esc(separateText)}</strong></p>
       ${configuredStageLightHours(active) === null ? "" : `<p>${esc(this._t("configuredCycle"))}: ${configuredStageLightHours(active)}/${24 - configuredStageLightHours(active)}</p>`}`;
    const stageList = root.querySelector("#plan-stages");
    const stageKey = JSON.stringify([plan?.stages, active?.label, this._locale]);
    if (stageKey !== this._stageKey) {
      const openStages = new Set([...stageList.querySelectorAll("details[open]")].map(node => node.dataset.stage));
      stageList.innerHTML = (plan?.stages || []).map((stage, index) => this._stageCard(stage, index, active === stage || openStages.has(String(index)))).join("");
      this._stageKey = stageKey;
    }
    root.querySelector("#profile-note").textContent = this._t(this._comparisonProfile === "auto" ? "autoNote" : "photoNote");
    const cycle = referenceLightHours(this._comparisonProfile, this._comparisonStage);
    root.querySelector("#reference-cycle").textContent = cycle === null ? "" : `${this._t("referenceCycle")}: ${cycle}/${24 - cycle} · ${cycle} ${this._t("hours")}`;
    const holder = root.querySelector("#plan-comparison");
    const targets = this._comparisonProfile === "auto" ? AUTO_TARGETS[this._comparisonStage] : null;
    holder.innerHTML = targets ? ["temperature", "humidity", "vpd", "ppfd"].map(key => {
      const range = targets[key];
      const unit = { temperature: "°C", humidity: "%", vpd: "kPa", ppfd: "µmol/m²/s" }[key];
      const status = key === "ppfd" && this._value("light") === "off" ? "lightOff" : compareReading(this._value(key), range);
      return `<ha-card><div class="label">${esc(this._t(key))}</div><div class="reading">${esc(this._formatted(key))}</div><div class="sub">${esc(this._t("target"))}: ${range[0]}–${range[1]} ${unit}</div><p class="status ${status}">${esc(this._t(status))}</p></ha-card>`;
    }).join("") : this._comparisonProfile === "photo" ? "" : `<ha-card><p>${esc(this._t("comparisonMissing"))}</p></ha-card>`;
  }
  _stageCard(stage, index, open) {
    const light = (item, port) => {
      if (!item) return "";
      const periods = (item.time_periods || []).filter(period => period.enabled && periodHours(period) !== null);
      const ppfd = (item.ppfd_periods || []).filter(period => period.enabled && periodHours(period) !== null);
      if (!periods.length && !ppfd.length) return "";
      const render = (period, label, unit) => `<p>${esc(label)}: ${esc(clockTime(period.start_seconds))}–${esc(clockTime(period.end_seconds))} · ${periodHours(period)} ${esc(this._t("hours"))}${period.brightness == null ? "" : ` · ${esc(period.brightness)} ${unit}`}</p>`;
      return `<div class="block"><strong>${esc(this._t("lightPort"))} ${port}</strong> · ${esc(this._t("modeCode"))} ${esc(item.mode_type ?? "?")}${periods.map(period => render(period, this._t("timeWindow"), "%")).join("")}${ppfd.map(period => render(period, this._t("ppfdWindow"), "µmol/m²/s")).join("")}</div>`;
    };
    const targets = stage.targets || {};
    const env = [["temp", "temperature", "°C"], ["humi", "humidity", "%"], ["co2", "co2", "ppm"]].filter(([key]) => targets[key]).map(([key, label, unit]) => {
      const item = targets[key];
      return `<p>${esc(this._t(label))}: ${esc(this._t("day"))} ${esc(item.day ?? "?")} ${unit} · ${esc(this._t("night"))} ${esc(item.night ?? "?")} ${unit} · ${esc(this._t("deadband"))} ${esc(item.deadband ?? "?")}</p>`;
    }).join("");
    const dates = `${stage.start_date || "?"} – ${stage.end_date || "?"}`;
    const cycle = configuredStageLightHours(stage);
    const period = stage.light1?.time_periods?.find(item => item.enabled);
    const planWindow = cycle === null ? "" : `${this._t("planWindow")}: ${clockTime(period.start_seconds)}–${clockTime(period.end_seconds)} · ${cycle}/${24 - cycle}`;
    return `<details class="box plan-stage" data-stage="${index}" ${open ? "open" : ""}><summary><h3>${esc(stage.label || this._t("unknownStage"))}</h3><span class="sub">${esc(dates)}</span>${planWindow ? `<span class="sub">${esc(planWindow)}</span>` : ""}</summary><div class="details">${light(stage.light1, 1)}${light(stage.light2, 2)}${env ? `<div class="block"><strong>${esc(this._t("configuredTargets"))}</strong>${env}</div>` : ""}</div></details>`;
  }
  _windowValues() {
    const window = this._state("light")?.attributes.daily_light_window;
    if (window !== undefined) {
      const time = seconds => Number.isInteger(seconds) && seconds >= 0 && seconds < 86400
        ? `${String(Math.floor(seconds / 3600)).padStart(2,"0")}:${String(Math.floor(seconds % 3600 / 60)).padStart(2,"0")}` : "";
      return { start: time(window?.start_seconds), end: time(window?.end_seconds), brightness: window?.brightness ?? "" };
    }
    // Compatibility with integration versions without the light's summary attribute.
    const known = key => { const value = this._value(key); return value && !["unknown","unavailable"].includes(value) ? value : ""; };
    return { start: known("light_on_time").slice(0,5), end: known("light_off_time").slice(0,5), brightness: known("light_schedule_brightness") };
  }
  _captureDraft() {
    const form = this.shadowRoot.querySelector("form");
    this._draft = { start: form.elements.start.value, end: form.elements.end.value, brightness: form.elements.brightness.value };
  }
  _openWindow(preserve = false) {
    const form = this.shadowRoot.querySelector("form");
    if (!preserve) this._draft = this._windowValues();
    for (const key of ["start","end","brightness"]) form.elements[key].value = this._draft?.[key] ?? "";
    this.shadowRoot.querySelector("#form-result").textContent = "";
    this._dialogOpen = true;
    this.shadowRoot.querySelector("dialog").showModal();
  }
  async _saveWindow(event) {
    event.preventDefault();
    this._captureDraft();
    const { start, end, brightness } = this._draft;
    const output = this.shadowRoot.querySelector("#form-result");
    if (!validWindow(start,end,brightness)) { output.textContent = this._t("invalid"); return; }
    const button = this.shadowRoot.querySelector("#save-window");
    button.disabled = true;
    button.textContent = this._t("saving");
    try {
      await this._hass.callService("spider_farmer", "set_daily_light_schedule", { entity_id: this._config.entities.light, start_time: start, end_time: end, brightness: Number(brightness) });
      output.textContent = this._t("sent");
    } catch (error) { output.textContent = error.message || this._t("failed"); }
    finally { button.disabled = false; button.textContent = this._t("save"); }
  }
}

if (!customElements.get("spider-farmer-dashboard")) customElements.define("spider-farmer-dashboard", SpiderFarmerDashboard);
window.customCards = window.customCards || [];
window.customCards.push({ type: "spider-farmer-dashboard", name: "Spider Farmer", description: "Localized controller dashboard" });
