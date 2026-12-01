import { language, text, PROFILES, compareReading, validWindow } from "./dashboard-model.mjs";

const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
const METRICS = ["temperature", "humidity", "vpd", "soil_temperature", "soil_moisture", "soil_ec", "ppfd", "co2"];

class SpiderFarmerDashboard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._profile = "tomato";
    this._cards = [];
    this._page = "overview";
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
    this.shadowRoot.innerHTML = `<style>
      :host{display:block;color:var(--primary-text-color);font-family:var(--paper-font-body1_-_font-family,Roboto,sans-serif)}
      *{box-sizing:border-box} .wrap{max-width:1480px;margin:auto;padding:20px}
      header{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:20px}
      h1{font-size:28px;margin:0 0 5px}h2{font-size:19px;margin:0 0 16px}p{line-height:1.5;margin:8px 0;color:var(--secondary-text-color)}
      .columns{display:grid;grid-template-columns:1.1fr 1fr 0.8fr;gap:24px;align-items:start}.tiles{display:grid;grid-template-columns:1fr 1fr;gap:12px}
      ha-card,.box{display:block;background:var(--ha-card-background,var(--card-background-color));border:1px solid var(--ha-card-border-color,var(--divider-color));border-radius:var(--ha-card-border-radius,12px);padding:16px}
      .profile{margin-bottom:24px}.profile-top,.actions{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.profile-top h2{margin:0 auto 0 0}
      select,input,button{font:inherit;color:var(--primary-text-color);border:1px solid var(--divider-color);border-radius:8px;background:var(--card-background-color);padding:10px 12px;min-height:44px}
      button{cursor:pointer}button.primary{background:var(--primary-color);color:var(--text-primary-color,#fff);border-color:transparent}button:disabled{opacity:.5;cursor:default}
      button[aria-current=page]{border-color:var(--primary-color)}button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid var(--primary-color);outline-offset:3px}
      .metric{cursor:pointer;min-height:150px}.label{color:var(--secondary-text-color);font-size:14px}.reading{font-size:26px;font-weight:500;margin:9px 0}
      .status{font-size:13px;line-height:1.45}.sub{font-size:13px;color:var(--secondary-text-color)}.below,.above{color:var(--warning-color,#e4a126)}
      .within,.lowerEdge,.upperEdge{color:var(--success-color,#438f5c)}.band{height:8px;background:var(--divider-color);position:relative;margin:15px 3px 9px;border-radius:4px}
      .range{position:absolute;left:25%;width:50%;height:100%;background:var(--success-color,#438f5c);opacity:.7}.marker{position:absolute;top:-5px;height:18px;width:3px;background:var(--primary-text-color)}
      .stack{display:grid;gap:12px}.fans{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}.native{display:contents}
      a{color:var(--primary-color)}details{margin-top:12px}summary{cursor:pointer;min-height:32px}.notice{margin-top:12px}.hidden{display:none!important}
      dialog{color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:16px;max-width:min(520px,calc(100vw - 32px));width:100%;padding:24px}
      dialog::backdrop{background:rgba(0,0,0,.5)}dialog header{margin-bottom:12px}dialog h2{margin:0}form{display:grid;gap:16px}label{display:grid;gap:7px}output{line-height:1.5}dialog .actions{justify-content:flex-end}
      @media(max-width:1050px){.columns{grid-template-columns:1fr 1fr}.outlets{grid-column:1/-1}.outlets .stack{grid-template-columns:repeat(3,1fr)}}
      @media(max-width:650px){.wrap{padding:12px}.columns{grid-template-columns:1fr}.outlets{grid-column:auto}.outlets .stack{grid-template-columns:1fr 1fr}.profile-top>*{max-width:100%}.reading{font-size:23px}}
    </style><div class="wrap">
      <header><div><h1>${esc(this._t("greenhouse"))}</h1><p>${esc(this._t("live"))}</p></div><nav class="actions">
        <button data-page="overview">${esc(this._t("overview"))}</button><button data-page="system">${esc(this._t("system"))}</button>
      </nav></header>
      <div id="overview">
        <ha-card class="profile"><div class="profile-top"><h2>${esc(this._t("profiles"))}</h2>
          <select id="profile" aria-label="${esc(this._t("profiles"))}">${Object.entries(PROFILES).map(([id, profile]) => `<option value="${id}" ${id === this._profile ? "selected" : ""}>${esc(this._t(profile.label))}</option>`).join("")}</select>
          <button id="load-profile">${esc(this._t("loadProfile"))}</button></div><p>${esc(this._t("profileHint"))}</p><p id="profile-note"></p>
          <details id="profile-source"><summary>${esc(this._t("source"))}</summary><a href="${PROFILES.tomato.source}" target="_blank" rel="noopener noreferrer">${esc(this._t("sourceName"))}</a></details>
        </ha-card>
        <div class="columns"><section><h2>${esc(this._t("measurements"))}</h2><div class="tiles" id="metrics"></div>
          <ha-card class="notice"><strong>${esc(this._t("water"))}</strong><p>${esc(this._t("waterNote"))}</p><p>${esc(this._t("noLight"))}</p></ha-card>
        </section><section><h2>${esc(this._t("devices"))}</h2><div class="stack"><div id="light-control"></div><div id="mode-control"></div>
          <ha-card><strong>${esc(this._t("window"))}</strong><p id="window-summary"></p><button id="edit-window">${esc(this._t("editWindow"))}</button></ha-card>
        </div><div class="fans" id="fans"></div><p class="sub">${esc(this._t("noDevice"))}</p></section>
        <section class="outlets"><h2>${esc(this._t("outlets"))}</h2><div class="stack" id="outlets"></div></section></div>
      </div>
      <section id="system" class="hidden"><h2>${esc(this._t("system"))}</h2><div id="connection"></div><p>${esc(this._t("systemNote"))}</p><button id="device-page">${esc(this._t("devicePage"))}</button></section>
      <dialog id="window-dialog" aria-labelledby="window-title"><header><h2 id="window-title">${esc(this._t("window"))}</h2><button id="close-dialog" aria-label="${esc(this._t("close"))}">×</button></header>
        <p>${esc(this._t("windowNote"))}</p><form id="window-form" novalidate><label>${esc(this._t("start"))}<input name="start" type="time" step="60" required></label>
          <label>${esc(this._t("end"))}<input name="end" type="time" step="60" required></label><label>${esc(this._t("brightness"))} (%)<input name="brightness" type="number" min="1" max="100" step="1" required></label>
          <output id="form-result" aria-live="polite"></output><div class="actions"><button type="button" id="cancel-dialog">${esc(this._t("cancel"))}</button><button class="primary" type="submit" id="save-window">${esc(this._t("save"))}</button></div></form>
      </dialog></div>`;
    const root = this.shadowRoot;
    root.querySelectorAll("[data-page]").forEach(button => button.onclick = () => { this._page = button.dataset.page; this._showPage(); });
    root.querySelector("#load-profile").onclick = () => { this._profile = root.querySelector("#profile").value; this._updateReadings(); };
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
    } catch (error) {
      if (generation === this._generation) root.querySelector("#light-control").textContent = this._t("controlsFailed");
      console.error("Spider Farmer dashboard controls:", error);
    }
  }
  _showPage() {
    const root = this.shadowRoot;
    root.querySelector("#overview").classList.toggle("hidden", this._page !== "overview");
    root.querySelector("#system").classList.toggle("hidden", this._page !== "system");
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
    const profile = PROFILES[this._profile];
    this.shadowRoot.querySelector("#profile-note").textContent = this._profile === "tomato" ? this._t("tomatoNote") : this._profile === "cannabis" ? this._t("emptyProfile") : this._t("profileHint");
    this.shadowRoot.querySelector("#profile-source").hidden = !profile.source;
    this.shadowRoot.querySelector("#metrics").innerHTML = METRICS.filter(key => this._config.entities[key]).map(key => {
      const state = this._state(key);
      const target = profile.targets[key];
      const result = compareReading(state?.state, state?.attributes.unit_of_measurement, target);
      const note = result.state === "noTargets" && ["soil_moisture", "soil_ec"].includes(key) ? "calibration" : result.state;
      const band = result.position === undefined ? "" : `<div class="band" aria-hidden="true"><span class="range"></span><span class="marker" style="left:${result.position}%"></span></div><div class="sub">${esc(this._t("target"))}: ${target.min}–${target.max} ${esc(target.unit)}</div>`;
      const hint = key === "temperature" && result.state === "below" ? "warmer" : key === "temperature" && result.state === "above" ? "cooler" : key === "humidity" && result.state === "below" ? "moreHumidity" : key === "humidity" && result.state === "above" ? "lessHumidity" : null;
      return `<ha-card class="metric" data-metric="${key}" role="button" tabindex="0"><div class="label">${esc(this._t(key))}</div><div class="reading">${esc(this._formatted(key))}</div><div class="status ${result.state}">${esc(this._t(note))}</div>${band}${hint ? `<p class="sub">${esc(this._t(hint))}</p>` : ""}</ha-card>`;
    }).join("");
    this.shadowRoot.querySelectorAll("[data-metric]").forEach(card => {
      card.onclick = () => this._moreInfo(card.dataset.metric);
      card.onkeydown = event => { if (["Enter", " "].includes(event.key)) { event.preventDefault(); this._moreInfo(card.dataset.metric); } };
    });
    const start = this._value("light_on_time"), end = this._value("light_off_time");
    this.shadowRoot.querySelector("#window-summary").textContent = start && end && ![start,end].some(v => ["unknown","unavailable"].includes(v)) ? `${start.slice(0,5)} – ${end.slice(0,5)} · ${this._formatted("light_schedule_brightness")}` : this._t("noWindow");
    this._updateLightControl();
  }
  _captureDraft() {
    const form = this.shadowRoot.querySelector("form");
    this._draft = { start: form.elements.start.value, end: form.elements.end.value, brightness: form.elements.brightness.value };
  }
  _openWindow(preserve = false) {
    const form = this.shadowRoot.querySelector("form");
    const known = key => { const value = this._value(key); return value && !["unknown","unavailable"].includes(value) ? value : ""; };
    if (!preserve) this._draft = { start: known("light_on_time").slice(0,5), end: known("light_off_time").slice(0,5), brightness: known("light_schedule_brightness") };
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
window.customCards.push({ type: "spider-farmer-dashboard", name: "Spider Farmer", description: "Localized controller dashboard and comparison-profile preview" });
