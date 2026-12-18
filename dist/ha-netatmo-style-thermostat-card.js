/*
 * Netatmo-style Thermostat Card for Home Assistant
 * https://github.com/adkulik/ha-netatmo-style-thermostat-card
 *
 * An unofficial, community-made card. Not affiliated with, endorsed by or
 * sponsored by Netatmo or Legrand. "Netatmo" is a trademark of its owner and
 * is used here only to describe the visual style the card is inspired by.
 *
 * MIT License
 */

const CARD_VERSION = "0.1.2";
const CARD_TAG = "netatmo-style-thermostat-card";

console.info(
  `%c NETATMO-STYLE-THERMOSTAT-CARD %c v${CARD_VERSION} `,
  "color:#fff;background:#454545;font-weight:700;padding:2px 4px;border-radius:3px 0 0 3px",
  "color:#454545;background:#f5b400;font-weight:700;padding:2px 4px;border-radius:0 3px 3px 0"
);

/* ------------------------------------------------------------------ */
/* Translations                                                        */
/* ------------------------------------------------------------------ */

const STRINGS = {
  en: {
    outside: "outside",
    until: "until",
    sending: "Sending…",
    heating: "heating",
    cooling: "cooling",
    idle: "idle",
    off: "off",
    presets: {
      schedule: "Schedule",
      manual: "Manual",
      away: "Away",
      frost_guard: "Frost guard",
      boost: "Boost",
      eco: "Eco",
      comfort: "Comfort",
      home: "Home",
      sleep: "Sleep",
      activity: "Activity",
      none: "Manual",
    },
    hvac: {
      off: "Off",
      heat: "Heating",
      cool: "Cooling",
      heat_cool: "Heat / cool",
      auto: "Auto",
      dry: "Dry",
      fan_only: "Fan",
    },
    unavailable: "Unavailable",
    editor: {
      entity: "Thermostat (climate entity)",
      name: "Name",
      outside_entity: "Outside temperature sensor (optional)",
      end_time_entity: "Setpoint end time sensor (optional)",
      debounce: "Send delay after the last tap (ms)",
      appearance: "Appearance",
      show_header: "Show header",
      presets: "Preset buttons",
    },
  },
  hu: {
    outside: "kint",
    until: "eddig",
    sending: "Beállítás küldése…",
    heating: "fűt",
    cooling: "hűt",
    idle: "pihen",
    off: "ki",
    presets: {
      schedule: "Menetrend",
      manual: "Kézi +",
      away: "Távol",
      frost_guard: "Fagyvédelem",
      boost: "Max",
      eco: "Eco",
      comfort: "Komfort",
      home: "Otthon",
      sleep: "Alvás",
      activity: "Aktív",
      none: "Kézi",
    },
    hvac: {
      off: "Kikapcsolva",
      heat: "Fűtés",
      cool: "Hűtés",
      heat_cool: "Fűtés / hűtés",
      auto: "Automatikus",
      dry: "Szárítás",
      fan_only: "Ventilátor",
    },
    unavailable: "Nem elérhető",
    editor: {
      entity: "Termosztát (climate entitás)",
      name: "Név",
      outside_entity: "Kültéri hőmérséklet szenzor (opcionális)",
      end_time_entity: "Célérték lejárati idő szenzor (opcionális)",
      debounce: "Küldési késleltetés az utolsó koppintás után (ms)",
      appearance: "Megjelenés",
      show_header: "Fejléc mutatása",
      presets: "Preset gombok",
    },
  },
};

// Every value that comes from Home Assistant state or card config goes through esc()
// before it is written into HTML, so it is shown as text and never parsed as markup.
const esc = (value) =>
  String(value ?? "").replace(/[&<>"'`]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "`": "&#96;" })[c]);

const lang = (hass) => {
  const l = (hass && (hass.locale?.language || hass.language)) || "en";
  return l.toLowerCase().startsWith("hu") ? "hu" : "en";
};
const t = (hass) => STRINGS[lang(hass)];

/* ------------------------------------------------------------------ */
/* Preset buttons and mode icons                                       */
/* ------------------------------------------------------------------ */

// Presets that get a round button in the bottom bar when the entity supports them.
const DEFAULT_PRESET_BUTTONS = [
  { preset: "frost_guard", icon: "mdi:snowflake" },
  { preset: "away", icon: "mdi:home-export-outline" },
];

const MODE_ICONS = {
  schedule: ["mdi:home", "#f5b400"],
  home: ["mdi:home", "#f5b400"],
  comfort: ["mdi:home", "#f5b400"],
  manual: ["mdi:home-thermometer", "#e8833a"],
  none: ["mdi:home-thermometer", "#e8833a"],
  away: ["mdi:home-export-outline", "#7e7e7e"],
  frost_guard: ["mdi:snowflake", "#4a90d9"],
  boost: ["mdi:fire", "#e8833a"],
  eco: ["mdi:leaf", "#4caf50"],
  sleep: ["mdi:weather-night", "#5c6bc0"],
  off: ["mdi:power", "#9e9e9e"],
  heat: ["mdi:fire", "#e8833a"],
  cool: ["mdi:snowflake", "#4a90d9"],
  auto: ["mdi:thermostat-auto", "#f5b400"],
};

/* ------------------------------------------------------------------ */
/* Segment digits                                                      */
/* ------------------------------------------------------------------ */

const SEGMENTS = {
  0: "abcdef", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd",
  6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg",
  "-": "g", O: "abcdef", F: "aefg", E: "adefg", r: "eg", n: "ceg",
};

// Draws text as blocky segment digits. Returns an SVG string.
function segments(text, color, scale) {
  const th = 12, w = 36, h = 72, gap = 6;
  let x = 0;
  let out = "";
  const rect = (a, b, c, d) => {
    out += `<rect x="${x + a}" y="${b}" width="${c}" height="${d}" fill="${color}"/>`;
  };
  for (const ch of String(text)) {
    if (ch === "°") {
      out += `<path fill-rule="evenodd" fill="${color}" d="M${x} 0h13v32h-13z M${x + 5} 5h3v22h-3z"/>`;
      x += 13 + gap;
      continue;
    }
    if (ch === "1") {
      rect(0, 0, th, h);
      x += th + gap;
      continue;
    }
    const seg = {
      a: [0, 0, w, th],
      b: [w - th, 0, th, h / 2 + th / 2],
      c: [w - th, h / 2 - th / 2, th, h / 2 + th / 2],
      d: [0, h - th, w, th],
      e: [0, h / 2 - th / 2, th, h / 2 + th / 2],
      f: [0, 0, th, h / 2 + th / 2],
      g: ch === "3" ? [w * 0.33, h / 2 - th / 2, w * 0.67, th] : [0, h / 2 - th / 2, w, th],
    };
    for (const k of SEGMENTS[ch] || "") rect(...seg[k]);
    x += w + gap;
  }
  const width = Math.max(x - gap, 1);
  return `<svg viewBox="0 0 ${width} ${h}" width="${width * scale}" height="${h * scale}" style="display:block">${out}</svg>`;
}

// A temperature: big integer part, then either a small superscript decimal or a degree sign.
function temperature(value, color, scale) {
  const n = Number(value);
  if (value === null || value === undefined || value === "" || Number.isNaN(n)) {
    return segments("--", color, scale);
  }
  const neg = n < 0;
  const abs = Math.abs(n);
  const whole = Math.floor(abs + 1e-9);
  const tenth = Math.round((abs - whole) * 10) % 10;
  const main = (neg ? "-" : "") + whole;
  return `<div class="temp" style="gap:${5 * scale}px">${segments(main, color, scale)}${
    tenth ? segments(tenth, color, scale * 0.5) : segments("°", color, scale)
  }</div>`;
}

const PANEL_SHAPE =
  "M5 1.2 Q50 -0.4 95 1.2 Q98.8 1.6 98.8 5 Q100.4 50 98.8 95 Q98.4 98.8 95 98.8 " +
  "Q50 100.4 5 98.8 Q1.2 98.4 1.2 95 Q-0.4 50 1.2 5 Q1.6 1.2 5 1.2 Z";

/* ------------------------------------------------------------------ */
/* The card                                                            */
/* ------------------------------------------------------------------ */

class NetatmoStyleThermostatCard extends HTMLElement {
  static getStubConfig(hass) {
    const climate = Object.keys(hass?.states || {}).find((e) => e.startsWith("climate."));
    return { entity: climate || "climate.example" };
  }

  static getConfigForm() {
    return {
      schema: [
        { name: "entity", required: true, selector: { entity: { domain: "climate" } } },
        { name: "name", selector: { text: {} } },
        {
          name: "outside_entity",
          selector: { entity: { domain: "sensor", device_class: "temperature" } },
        },
        {
          name: "end_time_entity",
          selector: { entity: { domain: "sensor", device_class: "timestamp" } },
        },
        {
          type: "grid",
          name: "",
          schema: [
            {
              name: "appearance",
              selector: {
                select: {
                  mode: "dropdown",
                  options: [
                    { value: "light", label: "Light" },
                    { value: "dark", label: "Dark" },
                    { value: "auto", label: "Auto (theme)" },
                  ],
                },
              },
            },
            {
              name: "debounce",
              selector: { number: { min: 300, max: 5000, step: 100, mode: "box", unit_of_measurement: "ms" } },
            },
          ],
        },
        { name: "show_header", selector: { boolean: {} } },
      ],
      computeLabel: (schema) => {
        const hass = document.querySelector("home-assistant")?.hass;
        return t(hass).editor[schema.name] || schema.name;
      },
    };
  }

  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._pending = null;
    this._sendTimer = null;
    this._pendingSince = 0;
    this._width = 340;
  }

  setConfig(config) {
    if (!config || !config.entity || !String(config.entity).startsWith("climate.")) {
      throw new Error("Please set a climate entity (entity: climate.xxx)");
    }
    this._config = {
      appearance: "light",
      debounce: 1500,
      show_header: true,
      ...config,
    };
    this._render();
  }

  set hass(hass) {
    const old = this._hass;
    this._hass = hass;
    const st = this._stateObj;
    // Drop the local value once Home Assistant reports it (or after 90 s, whatever happens).
    if (this._pending !== null && !this._sendTimer && st) {
      const confirmed = Number(st.attributes.temperature) === this._pending;
      if (confirmed || Date.now() - this._pendingSince > 90000) this._pending = null;
    }
    if (!old || this._relevantChanged(old, hass)) this._render();
  }

  get _stateObj() {
    return this._hass?.states?.[this._config?.entity];
  }

  _relevantChanged(oldHass, newHass) {
    const ids = [this._config.entity, this._config.outside_entity, this._config.end_time_entity].filter(Boolean);
    if (oldHass.themes?.darkMode !== newHass.themes?.darkMode) return true;
    if ((oldHass.locale?.language || oldHass.language) !== (newHass.locale?.language || newHass.language)) return true;
    return ids.some((id) => oldHass.states[id] !== newHass.states[id]);
  }

  connectedCallback() {
    if (!this._resizeObserver) {
      this._resizeObserver = new ResizeObserver((entries) => {
        const w = Math.round(entries[0].contentRect.width);
        if (w && Math.abs(w - this._width) > 4) {
          this._width = w;
          this._render();
        }
      });
    }
    this._resizeObserver.observe(this);
  }

  disconnectedCallback() {
    this._resizeObserver?.disconnect();
  }

  getCardSize() {
    return 8;
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: "auto" };
  }

  /* ---------------------------- actions --------------------------- */

  _step() {
    const st = this._stateObj;
    return Number(this._config.step) || Number(st?.attributes?.target_temp_step) || 0.5;
  }

  _adjust(direction) {
    const st = this._stateObj;
    if (!st) return;
    const a = st.attributes;
    const step = this._step();
    const base = this._pending !== null ? this._pending : Number(a.temperature);
    if (Number.isNaN(base)) return;
    const min = Number(a.min_temp ?? 7);
    const max = Number(a.max_temp ?? 35);
    let next = Math.round((base + direction * step) / step) * step;
    next = Math.min(max, Math.max(min, Number(next.toFixed(2))));
    this._pending = next;
    this._pendingSince = Date.now();
    clearTimeout(this._sendTimer);
    this._sendTimer = setTimeout(() => this._send(), Number(this._config.debounce) || 1500);
    this._vibrate();
    this._render();
  }

  _send() {
    this._sendTimer = null;
    const st = this._stateObj;
    if (!st || this._pending === null) return;
    this._pendingSince = Date.now();
    if (Number(st.attributes.temperature) === this._pending) {
      this._pending = null;
      this._render();
      return;
    }
    this._hass.callService("climate", "set_temperature", {
      entity_id: this._config.entity,
      temperature: this._pending,
    });
  }

  _setPreset(preset) {
    const st = this._stateObj;
    if (!st) return;
    const modes = st.attributes.preset_modes || [];
    const current = st.attributes.preset_mode;
    // Tapping the active preset goes back to the schedule (or the first preset) like the app.
    let target = preset;
    if (current === preset) {
      target = modes.includes("schedule") ? "schedule" : modes.includes("none") ? "none" : preset;
    }
    if (target === current) return;
    this._vibrate();
    this._hass.callService("climate", "set_preset_mode", {
      entity_id: this._config.entity,
      preset_mode: target,
    });
  }

  _modeTap() {
    const st = this._stateObj;
    const modes = st?.attributes?.preset_modes || [];
    if (modes.includes("schedule") && st.attributes.preset_mode !== "schedule") {
      this._setPreset("schedule");
    } else {
      this._moreInfo();
    }
  }

  _moreInfo() {
    this.dispatchEvent(
      new CustomEvent("hass-more-info", {
        detail: { entityId: this._config.entity },
        bubbles: true,
        composed: true,
      })
    );
  }

  _vibrate() {
    this.dispatchEvent(new CustomEvent("haptic", { detail: "light", bubbles: true, composed: true }));
  }

  /* ---------------------------- render ---------------------------- */

  _isDark() {
    const a = this._config.appearance;
    if (a === "dark") return true;
    if (a === "auto") return !!this._hass?.themes?.darkMode;
    return false;
  }

  _presetButtons(st) {
    const modes = st.attributes.preset_modes || [];
    const list = Array.isArray(this._config.presets) ? this._config.presets : DEFAULT_PRESET_BUTTONS;
    return list
      .map((p) => (typeof p === "string" ? { preset: p, icon: MODE_ICONS[p]?.[0] || "mdi:tune" } : p))
      .filter((p) => p && modes.includes(p.preset));
  }

  _modeInfo(st, s) {
    const a = st.attributes;
    const preset = a.preset_mode;
    let key = preset && preset !== "none" ? preset : st.state;
    if (st.state === "off") key = "off";
    const label =
      st.state === "off"
        ? s.hvac.off
        : (preset && s.presets[preset]) || (preset && preset !== "none" ? preset : s.hvac[st.state] || st.state);
    const [icon, color] = MODE_ICONS[key] || MODE_ICONS.manual;

    let sub = "";
    if (this._pending !== null && this._pending !== Number(a.temperature)) {
      sub = s.sending;
    } else {
      const endState = this._config.end_time_entity && this._hass.states[this._config.end_time_entity]?.state;
      const end = endState && !["unknown", "unavailable", ""].includes(endState) ? new Date(endState) : null;
      if (end && !Number.isNaN(end.getTime()) && end > new Date() && preset !== "schedule") {
        sub = `${s.until} ${end.toLocaleTimeString(this._hass.locale?.language || undefined, {
          hour: "2-digit",
          minute: "2-digit",
        })}`;
      } else if (preset === "schedule" && a.selected_schedule) {
        sub = a.selected_schedule;
      } else if (a.hvac_action) {
        sub = s[a.hvac_action] || a.hvac_action;
      }
    }
    return { label, icon, color, sub };
  }

  _render() {
    if (!this._config || !this._hass) return;
    const st = this._stateObj;
    const s = t(this._hass);
    const dark = this._isDark();

    if (!st || st.state === "unavailable") {
      this.shadowRoot.innerHTML = `${this._styles(dark, 1)}<ha-card><div class="unavail">${esc(
        this._config.name || this._config.entity
      )} · ${esc(s.unavailable)}</div></ha-card>`;
      return;
    }

    const a = st.attributes;
    const scale = Math.min(1, Math.max(0.62, (this._width - 28) / 312));
    const target = this._pending !== null ? this._pending : a.temperature;
    const off = st.state === "off";
    const name = this._config.name || a.friendly_name || this._config.entity;
    const heating = a.hvac_action === "heating";
    const cooling = a.hvac_action === "cooling";

    let outside = "";
    if (this._config.outside_entity) {
      const o = this._hass.states[this._config.outside_entity];
      const v = Number(o?.state);
      if (o && !Number.isNaN(v)) {
        const txt = v.toLocaleString(this._hass.locale?.language || undefined, {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        });
        outside = `${s.outside} ${txt} ${o.attributes.unit_of_measurement || "°C"}`;
      }
    }

    const mode = this._modeInfo(st, s);
    const buttons = this._presetButtons(st);
    const digitsColor = dark ? "#f2f2f2" : "#ffffff";
    const stemColor = dark ? "#4a4a4a" : "#555555";
    const panelFill = dark ? "#2e2e2e" : "#454545";
    const panelSvg = `data:image/svg+xml;utf8,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="none"><path fill="${panelFill}" d="${PANEL_SHAPE}"/></svg>`
    )}`;

    const header = this._config.show_header
      ? `<div class="header">
          <div class="name">${esc(name)}${
            heating
              ? '<ha-icon icon="mdi:fire" style="color:#e8833a"></ha-icon>'
              : cooling
              ? '<ha-icon icon="mdi:snowflake" style="color:#4a90d9"></ha-icon>'
              : ""
          }</div>
          ${outside ? `<div class="outside">${esc(outside)}</div>` : ""}
        </div>`
      : '<div class="spacer"></div>';

    this.shadowRoot.innerHTML = `
      ${this._styles(dark, scale)}
      <ha-card>
        <div class="top">
          ${header}
          <div class="panel" style="background-image:url('${panelSvg}')">
            <button class="pm plus" aria-label="+" ${off ? "disabled" : ""}><ha-icon icon="mdi:plus"></ha-icon></button>
            <div class="target" role="button" tabindex="0">${
              off ? segments("OFF", digitsColor, 1.0 * scale) : temperature(target, digitsColor, 1.45 * scale)
            }</div>
            <button class="pm minus" aria-label="-" ${off ? "disabled" : ""}><ha-icon icon="mdi:minus"></ha-icon></button>
          </div>
          <div class="stem"><div class="stem-inner">${temperature(a.current_temperature, stemColor, 0.78 * scale)}</div></div>
        </div>
        <div class="bar">
          <div class="mode" role="button" tabindex="0">
            <ha-icon icon="${esc(mode.icon)}" style="color:${esc(mode.color)}"></ha-icon>
            <div class="mode-text">
              <div class="mode-label">${esc(mode.label)}</div>
              ${mode.sub ? `<div class="mode-sub">${esc(mode.sub)}</div>` : ""}
            </div>
          </div>
          ${buttons
            .map(
              (b) =>
                `<button class="preset ${a.preset_mode === b.preset ? "active" : ""}" data-preset="${esc(b.preset)}" aria-label="${esc(
                  s.presets[b.preset] || b.preset
                )}"><ha-icon icon="${esc(b.icon)}"></ha-icon></button>`
            )
            .join("")}
        </div>
      </ha-card>`;

    const root = this.shadowRoot;
    root.querySelector(".plus")?.addEventListener("click", (e) => {
      e.stopPropagation();
      this._adjust(1);
    });
    root.querySelector(".minus")?.addEventListener("click", (e) => {
      e.stopPropagation();
      this._adjust(-1);
    });
    root.querySelector(".target")?.addEventListener("click", () => this._moreInfo());
    root.querySelector(".mode")?.addEventListener("click", () => this._modeTap());
    root.querySelectorAll(".preset").forEach((el) =>
      el.addEventListener("click", () => this._setPreset(el.dataset.preset))
    );
  }

  _styles(dark, scale) {
    const p = 250 * scale;
    return `<style>
      :host { display:block; }
      ha-card {
        overflow:hidden;
        padding:0;
        background:${dark ? "linear-gradient(90deg,#262626 0%,#1c1c1c 100%)" : "linear-gradient(90deg,#fdfdfd 0%,#f1f1f1 100%)"};
        color:${dark ? "#e6e6e6" : "#333"};
      }
      .top { display:flex; flex-direction:column; align-items:center; padding-bottom:${30 * scale}px; }
      .header { text-align:center; line-height:1.35; margin:16px 0 18px; }
      .spacer { height:22px; }
      .name { font-size:17px; font-weight:600; color:${dark ? "#eee" : "#444"}; display:flex; align-items:center; justify-content:center; gap:6px; }
      .name ha-icon { --mdc-icon-size:17px; }
      .outside { font-size:14px; color:#8a8a8a; }
      .panel {
        position:relative; z-index:2;
        width:${p}px; height:${p * 1.016}px;
        background-size:100% 100%; background-repeat:no-repeat;
        filter:drop-shadow(0 ${10 * scale}px ${14 * scale}px rgba(0,0,0,${dark ? 0.5 : 0.22}));
        display:grid; grid-template-rows:${78 * scale}px 1fr ${78 * scale}px; justify-items:center; align-items:center;
      }
      .pm {
        background:none; border:none; padding:0; cursor:pointer; color:#fff;
        width:${100 * scale}px; height:${54 * scale}px; display:flex; align-items:center; justify-content:center;
        -webkit-tap-highlight-color:transparent; border-radius:12px;
      }
      .pm:active { background:rgba(255,255,255,.08); }
      .pm[disabled] { opacity:.3; cursor:default; }
      .pm ha-icon { --mdc-icon-size:${30 * scale}px; }
      .target { cursor:pointer; margin-left:${14 * scale}px; }
      .temp { display:flex; align-items:flex-start; }
      .stem {
        position:relative; z-index:1; margin-top:-14px;
        width:${150 * scale}px; height:${118 * scale}px; box-sizing:border-box; padding-top:${28 * scale}px;
        background:${dark ? "#e8e8e8" : "#fff"}; border-radius:0 0 ${16 * scale}px ${16 * scale}px;
        box-shadow:0 6px 12px rgba(0,0,0,.10); display:flex; justify-content:center; align-items:flex-start;
      }
      .stem-inner { margin-left:${8 * scale}px; }
      .bar {
        display:flex; align-items:center; gap:12px;
        background:${dark ? "#202020" : "#fff"}; border-top:1px solid ${dark ? "#333" : "#e4e4e4"};
        padding:16px 16px 18px 20px;
      }
      .mode { flex:1; min-width:0; display:flex; align-items:center; gap:14px; cursor:pointer; -webkit-tap-highlight-color:transparent; }
      .mode ha-icon { --mdc-icon-size:30px; flex:none; }
      .mode-text { min-width:0; }
      .mode-label { font-size:17px; font-weight:600; color:${dark ? "#eee" : "#333"}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .mode-sub { font-size:14px; color:#8a8a8a; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .preset {
        flex:none; width:50px; height:50px; border-radius:50%; border:none; cursor:pointer; padding:0;
        background:${dark ? "#333" : "#efefef"}; color:${dark ? "#ddd" : "#454545"};
        display:flex; align-items:center; justify-content:center; -webkit-tap-highlight-color:transparent;
      }
      .preset ha-icon { --mdc-icon-size:26px; }
      .preset.active { background:${dark ? "#e6e6e6" : "#454545"}; color:${dark ? "#222" : "#fff"}; }
      .unavail { padding:24px; text-align:center; color:#8a8a8a; }
    </style>`;
  }
}

customElements.define(CARD_TAG, NetatmoStyleThermostatCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: CARD_TAG,
  name: "Netatmo-style Thermostat Card",
  description: "A thermostat card with a segment display, inspired by the Netatmo Energy app (unofficial).",
  preview: true,
  documentationURL: "https://github.com/adkulik/ha-netatmo-style-thermostat-card",
});
