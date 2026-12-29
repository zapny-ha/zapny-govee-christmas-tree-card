/* Zapny Govee Christmas Tree Card – custom Lovelace card (vanilla JS, no build step)
 * resources: url: /local/govee-tree-card.js  type: module
 * config:
 *   type: custom:zapny-govee-christmas-tree-card     # (legacy `custom:govee-tree-card` still works)
 *   entity: light.christmas_tree_lights          # govee2mqtt light (effects = Govee scenes)
 *   segment_prefix: light.christmas_tree_lights_segment_   # optional, real feedback
 *   segment_count: 10                                       # optional
 *   speed_entity: number.xxx                                # optional
 *   effects: [Christmas Eve, Twinkle]                       # optional: limit the full list
 *   favorites: [ {effect: Christmas Eve, icon: "🎅", name: Vianoce}, Twinkle ]  # big kid buttons
 *   favorites_entity: input_text.tree_favorites   # optional: share user-edited favourites between devices
 *   allow_edit: true                                  # pencil button for editing favourites in the card
 *   layout: auto | vertical | horizontal   # horizontal = 16:9 tile; auto switches at ~600 px width
 */
const VERSION = "2.0.0";
const CARD_TYPE = "zapny-govee-christmas-tree-card";
const LEGACY_TYPE = "govee-tree-card";
// ---- UI texts (en + sk, language taken from hass.locale / hass.language) ----
const I18N = {
  en: {
    title: "Christmas tree", edit_favs: "Edit favourites", power: "Power", search: "Search effect…", search_aria: "Search effect",
    fav: "Favourites", all_effects: "All effects", color: "Colour", bri_speed: "Brightness and speed", bri: "Brightness", speed: "Speed",
    speed_note: "Speed only changes the preview animation (the Govee API does not allow changing scene speed).",
    cat_xmas: "Christmas", cat_music: "Music", cat_other: "Other", cat_all: "All",
    setting: "Setting: {x}…", effect: "Effect: {x}", static: "Static colour", off: "Off", unavailable: "Unavailable",
    none_found: "Nothing found.",
    no_list: "Entity {e} has no effect_list (state: {s}). Check the entity and remove an empty `effects` option from the configuration.",
    reset: "Restore defaults", saved_shared: "Saved to the shared helper.", saved_local: "Saved on this device only.",
    helper_limit: "The helper is limited to {n} characters, saved on this device only.",
    ed_edit: "Edit button", ed_new: "New button", ed_effect: "Effect (search the list)", ed_icon: "Emoji", ed_name: "Name (optional)",
    ed_hint: "Effects: {n}. Type part of the name (case does not matter) and pick an effect from the list.",
    ed_nolist: "The effect list was not found. Type the effect name exactly as the light knows it.",
    ed_many: "The text matches more than one effect, pick one from the list.", ed_missing: "Effect not found in the list, pick one from the list.",
    save: "Save", cancel: "Cancel", delete: "Delete", add: "Add",
    cfg_entity: "Light (govee2mqtt)", cfg_layout: "Layout", cfg_segment_count: "Number of segments", cfg_segment_prefix: "Segment entity prefix",
    cfg_speed_entity: "Speed entity (number, optional)", cfg_favorites_entity: "Favourites helper (input_text, optional)", cfg_allow_edit: "Allow editing favourites in the card",
    cfg_auto: "Automatic", cfg_horizontal: "Horizontal (16:9)", cfg_vertical: "Vertical",
  },
  sk: {
    title: "Stromček", edit_favs: "Upraviť obľúbené", power: "Zapnúť alebo vypnúť", search: "Hľadať efekt…", search_aria: "Hľadať efekt",
    fav: "Obľúbené", all_effects: "Všetky efekty", color: "Farba", bri_speed: "Jas a rýchlosť", bri: "Jas", speed: "Rýchlosť",
    speed_note: "Rýchlosť mení zatiaľ iba náhľad animácie (Govee API rýchlosť scén nepustí).",
    cat_xmas: "Vianoce", cat_music: "Hudba", cat_other: "Ostatné", cat_all: "Všetky",
    setting: "Nastavujem: {x}…", effect: "Efekt: {x}", static: "Statická farba", off: "Vypnuté", unavailable: "Nedostupné",
    none_found: "Nič sa nenašlo.",
    no_list: "Entita {e} nemá žiadny effect_list (stav: {s}). Skontroluj entitu a z konfigurácie odstráň prázdnu voľbu `effects`.",
    reset: "Obnoviť predvolené", saved_shared: "Ukladá sa do zdieľaného helpera.", saved_local: "Ukladá sa len v tomto zariadení.",
    helper_limit: "Helper má limit {n} znakov, uložené je len v tomto zariadení.",
    ed_edit: "Upraviť tlačidlo", ed_new: "Nové tlačidlo", ed_effect: "Efekt (hľadaj v zozname)", ed_icon: "Emoji", ed_name: "Názov (voliteľné)",
    ed_hint: "Efektov: {n}. Píš časť názvu (na veľkosti nezáleží) a vyber efekt zo zoznamu.",
    ed_nolist: "Zoznam efektov (effect_list) sa nenašiel. Názov efektu zadaj presne tak, ako ho pozná svetlo.",
    ed_many: "Hľadaný text sedí na viac efektov, vyber jeden zo zoznamu.", ed_missing: "Efekt sa v zozname nenašiel, vyber ho zo zoznamu.",
    save: "Uložiť", cancel: "Zrušiť", delete: "Zmazať", add: "Pridať",
    cfg_entity: "Svetlo (govee2mqtt)", cfg_layout: "Rozloženie", cfg_segment_count: "Počet segmentov", cfg_segment_prefix: "Predpona entít segmentov",
    cfg_speed_entity: "Entita rýchlosti (number, voliteľné)", cfg_favorites_entity: "Helper pre obľúbené (input_text, voliteľné)", cfg_allow_edit: "Povoliť úpravu obľúbených v karte",
    cfg_auto: "Automaticky", cfg_horizontal: "Horizontálne (16:9)", cfg_vertical: "Vertikálne",
  },
};
const langOf = hass => String(hass?.locale?.language || hass?.language || (typeof navigator !== "undefined" && navigator.language) || "en").toLowerCase().startsWith("sk") ? "sk" : "en";
const tr = (hass, k, v = {}) => {
  const d = I18N[langOf(hass)];
  return String(d[k] ?? I18N.en[k] ?? k).replace(/\{(\w+)\}/g, (_, n) => v[n] ?? "");
};
// Colour swatches, bulb colours and the tree scene are content (they show real light colours), not UI colours.
const FALLBACK_COLORS = ["#ff2d2d","#ff8a00","#ffe14a","#2ecc40","#00c8ff","#3b6bff","#b04bff","#ff5ccf","#ffffff"];
const norm = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const hex2rgb = h => [1,3,5].map(i => parseInt(h.substr(i,2),16));
const hsl = (h,s,l) => `hsl(${h%360} ${s}% ${l}%)`;

// Which preview animation matches an effect name (names come from govee2mqtt scenes)
const XMAS = /christmas|candy cane|sled|let it snow|delivering gifts|new years|winter|snow|classic christmas|thanksgiving/i;
function effectKind(name = "") {
  const n = name.toLowerCase().replace(/ b$/, "");
  if (n.startsWith("music")) return "music";
  if (/christmas|xmas|candy cane|delivering gifts/.test(n)) return "christmas";
  if (/rainbow|colorful|dreamland|aurora|kaleidoscope|gradient|universe|carnival/.test(n)) return "rainbow";
  if (/twinkle|sparkle|star|snow|firefl|firework|flash|milky way|raindrop|glitter|party|celebrat|hooray|joyful/.test(n)) return "twinkle";
  if (/breath|candle|fire|flame|heartbeat|meditat|sleep|moonlight|quiet|sooth|mild|romantic|reading|night|calm/.test(n)) return "breathe";
  if (/chase|flow|meteor|wave|water|ribbon|swing|helix|zigzag|ripple|spin|windmill|downpour|sailboat|progress|crossing/.test(n)) return "chase";
  return "static";
}
// rough colour themes for the preview only (the real colours come from Govee)
function effectPalette(name = "") {
  const n = name.toLowerCase();
  if (/candy cane/.test(n)) return ["#ff2020", "#ffffff"];
  if (/valentine|romantic|heart|hot pink|sweet|lollipop|unspoken/.test(n)) return ["#ff4f9a", "#ff2050", "#ffd0e8"];
  if (/halloween|fright|ghost/.test(n)) return ["#ff7a00", "#9b30ff", "#222"];
  if (/ocean|sky|water|rain|wave|sail|moonlight|winter|snow/.test(n)) return ["#2f7bff", "#7fd6ff", "#ffffff"];
  if (/sun|fire|flame|candle|desert|afternoon|morning|awaken?/.test(n)) return ["#ff6a00", "#ffb347", "#ffe08a"];
  if (/forest|spring|saint|cornfield|earth|flower|easter|blossom|leaves/.test(n)) return ["#2ecc40", "#a8e063", "#ffe14a"];
  if (/night|starry|milky|universe|sleep|dream/.test(n)) return ["#3b2bff", "#9b5cff", "#fff3c4"];
  return null;
}
// ---- Data-driven preview profiles: effect name (lowercase) -> animation. Add new effects here. ----
// h = height 0 (top) .. 1 (bottom), th = angle around the tree in radians, seg(n) = band index when split into n bands
const C = { red: "#ff2020", green: "#27ff4a", white: "#ffffff", yellow: "#ffe14a", orange: "#ff8a00" };
const PROFILES = {
  // whole tree flashes through the colours, one per second
  "christmas bell": { type: "flash", colors: [C.yellow, C.orange, C.green, C.white, C.red], period: 1 },
  // 5 bands, the colours shift from band to band every second
  "candy cane": { type: "bands", n: 5, colors: [C.green, C.red, C.white, C.yellow], period: 1 },
  // 10 bands pulsing alternately, band colours swap every second
  "candy cane b": { type: "pulse", n: 10, colors: [C.red, C.white], period: 1 },
  // 5 bands, green and red swap every 2 s
  "christmas": { type: "bands", n: 5, colors: [C.green, C.red], period: 2, alt: true },
  // dark, green flows in from the top and red from the bottom (flickering fronts), they pass through each other, then leave opposite ways; loop
  "christmas b": { type: "meet", top: C.green, bottom: C.red, period: 12 },
  // white/green/red thirds orbit the tree, one lap in 5 s
  "christmas bell b": { type: "orbit", colors: [C.white, C.green, C.red], period: 5 },
};
const hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
const PROFILE_FX = {
  flash: (P, b, t) => P.colors[Math.floor(t / P.period) % P.colors.length],
  bands: (P, b, t) => {
    const sg = Math.min(P.n - 1, Math.floor(b.t * P.n)), st = Math.floor(t / P.period);
    return P.colors[(P.alt ? sg % 2 + st : sg + st) % P.colors.length];
  },
  pulse: (P, b, t) => {
    const sg = Math.min(P.n - 1, Math.floor(b.t * P.n)), ph = (t / P.period) % 1;
    const col = P.colors[(sg + Math.floor(t / P.period)) % P.colors.length];
    const a = .25 + .75 * (.5 + .5 * Math.sin(ph * 6.2832 + (sg % 2) * Math.PI));
    return [col, a];
  },
  orbit: (P, b, t) => {
    const pos = ((b.th / 6.2832 + t / P.period) % 1 + 1) % 1;   // pattern moves right to left on the front side
    return P.colors[Math.min(P.colors.length - 1, Math.floor(pos * P.colors.length))];
  },
  meet: (P, b, t, i) => {
    const u = (t % P.period) / P.period, cl = x => Math.max(0, Math.min(1, x)), h = b.t;
    const gf = cl((u - .1) / .55), gt = cl((u - .65) / .25);
    const fl = k => hash(i, Math.floor(t * 12) + k) > .45;
    const g = h >= gt && h <= gf && (Math.abs(h - gf) > .06 || fl(0)) && gf > 0 && gt < 1;
    const r = h <= 1 - gt && h >= 1 - gf && (Math.abs(h - (1 - gf)) > .06 || fl(7)) && gf > 0 && gt < 1;
    if (g && r) return fl(3) ? P.top : P.bottom;
    return g ? P.top : r ? P.bottom : null;
  },
};
function profileOf(name) { return PROFILES[String(name || "").trim().toLowerCase()]; }

const FAV_DEFAULTS = [["Christmas Eve","🎅"],["Candy Cane","🍭"],["Twinkle","✨"],["Rainbow","🌈"],["Let It Snow","❄️"],["Aurora","🌌"],["Fireworks B","🎆"],["Music: Rhythm","🎵"]];
const CATS = [["xmas","cat_xmas","mdi:pine-tree"],["music","cat_music","mdi:music"],["other","cat_other","mdi:palette"],["all","cat_all","mdi:view-grid"]];
const catOf = n => /^music/i.test(n) ? "music" : XMAS.test(n) ? "xmas" : "other";

class ZapnyGoveeChristmasTreeCard extends HTMLElement {
  _t(k, v) { return tr(this._hass, k, v); }
  setConfig(c) {
    if (!c.entity) throw new Error("entity is required");
    this._c = { segment_count: 10, segment_prefix: "light.christmas_tree_lights_segment_", ...c };
    this._speed = +(localStorage.getItem("govee-tree-speed") || 50);
    this._build();
  }
  getCardSize() { return 8; }
  static getConfigElement() { return document.createElement(CARD_TYPE + "-editor"); }
  static getStubConfig() { return { entity: "light.christmas_tree_lights" }; }

  set hass(h) {
    this._hass = h;
    if (this._root && this._built && langOf(h) !== this._lang) this._build();   // UI language follows the Home Assistant language
    this._sync();
  }

  _build() {
    this._lang = langOf(this._hass); this._built = true; this._sig = null;
    const r = this._root || (this._root = this.attachShadow({ mode: "open" }));
    const N = this._c.segment_count;
    // bulbs on a spiral around a cone
    this._bulbs = [];
    let bulbs = "";
    const B = 54;
    for (let i = 0; i < B; i++) {
      const t = i / (B - 1), y = 30 + t * 250;
      const w = 12 + t * 105, x = 150 + Math.sin(t * 17) * w;
      this._bulbs.push({ t, th: t * 17, x, y, seg: Math.floor(t * N) % N, ph: Math.random() * 6.28 });
      bulbs += `<circle class="b" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.6"/>`;
    }
    r.innerHTML = `
<style>
 :host{
  --zapny-accent:var(--zapny-theme-accent,#FFB400);   /* Zapny design language: accent (amber) */
  --zapny-on-accent:#0F1B2D;                            /* navy text/icon on amber */
  --zapny-ok:#14B8A6;
  --zapny-radius-s:8px;--zapny-gap:12px;
  --zapny-surface:var(--secondary-background-color);--zapny-border:var(--divider-color);
  --zapny-text:var(--primary-text-color);--zapny-text-2:var(--secondary-text-color);
  display:block}
 ha-card{padding:16px;overflow:hidden}
 button{font:inherit;color:var(--zapny-text)}
 button:focus-visible,input:focus-visible{outline:2px solid var(--zapny-accent);outline-offset:2px}
 .top{display:flex;justify-content:space-between;align-items:center;gap:8px}
 h2{margin:0;font-size:var(--ha-card-header-font-size,20px);font-weight:500;display:flex;align-items:center;gap:8px}
 .pw{width:56px;height:56px;border-radius:50%;border:1px solid var(--zapny-border);cursor:pointer;background:var(--zapny-surface);display:inline-flex;align-items:center;justify-content:center;--mdc-icon-size:28px}
 .pw.on{background:var(--zapny-accent);color:var(--zapny-on-accent);border-color:transparent}
 svg{width:100%;max-height:360px;display:block;margin:4px auto}
 .b{fill:#333;transition:fill .15s}   /* unlit bulb: scene content */
 .lbl{font-size:13px;color:var(--zapny-text-2);text-align:center;margin:-4px 0 8px}
 .sec{margin:14px 0 6px;font-weight:600;font-size:14px}
 .fav{display:grid;grid-template-columns:repeat(auto-fill,minmax(90px,1fr));gap:8px}
 .fav button{min-height:44px;padding:10px 4px;border-radius:var(--zapny-radius-s);border:1px solid var(--zapny-border);cursor:pointer;background:var(--zapny-surface);font-size:12px;display:flex;flex-direction:column;align-items:center;gap:2px}
 .fav button i{font-style:normal;font-size:28px}  /* favourite icons are user-chosen emoji: content */
 .fav button.sel,.fx button.sel,.tabs button.sel{border-color:transparent;background:var(--zapny-accent);color:var(--zapny-on-accent)}
 .ed{background:var(--zapny-surface);border-radius:var(--zapny-radius-s);padding:10px;margin-top:8px}
 .ed input,#q{width:100%;box-sizing:border-box;min-height:44px;margin:3px 0;padding:7px 10px;border-radius:var(--zapny-radius-s);border:1px solid var(--zapny-border);background:var(--card-background-color);color:var(--zapny-text)}
 .ed input.err{border-color:var(--error-color)}
 .ed .el{max-height:110px;overflow:auto;display:flex;flex-wrap:wrap;gap:4px;margin:4px 0}
 .ed .el button,.ed .act button,.link{min-height:44px;padding:5px 12px;border-radius:var(--zapny-radius-s);border:1px solid var(--zapny-border);cursor:pointer;background:var(--card-background-color);font-size:13px}
 .ed .el button.sel{background:var(--zapny-accent);color:var(--zapny-on-accent);border-color:transparent}
 .ed .em{display:flex;flex-wrap:wrap;gap:2px} .ed .em button{font-size:18px;min-width:44px;min-height:44px;border:0;background:none;cursor:pointer}
 .ed .act{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}
 .ed .act .ok{background:var(--zapny-accent);color:var(--zapny-on-accent);border-color:transparent}
 .ed .act .del{background:var(--error-color);color:var(--text-primary-color,#fff);border-color:transparent}
 .fav button.pend,.fx button.pend{border-color:var(--zapny-accent);border-width:2px;animation:pend .8s ease-in-out infinite alternate} @keyframes pend{from{opacity:1}to{opacity:.55}}
 .fav button.sel::after,.fx button.sel::after{content:" \\2713"}
 .fav button.add{border:2px dashed var(--zapny-border);background:none} .editing .fav button:not(.add){animation:wig .5s infinite alternate} @keyframes wig{to{transform:rotate(-2deg)}}
 .link{background:none;text-decoration:underline;color:var(--zapny-text-2);border:0}
 .sm{width:44px!important;height:44px!important;--mdc-icon-size:22px!important}
 .sm.on{background:var(--zapny-accent);color:var(--zapny-on-accent)}
 .tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px} .tabs button{min-height:44px;padding:6px 14px;border-radius:22px;border:1px solid var(--zapny-border);cursor:pointer;background:var(--zapny-surface);font-size:13px;display:inline-flex;align-items:center;gap:6px;--mdc-icon-size:18px}
 .fx{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px;max-height:210px;overflow:auto}
 .fx button{min-height:44px;padding:12px 6px;border-radius:var(--zapny-radius-s);border:1px solid var(--zapny-border);font-size:14px;cursor:pointer;background:var(--zapny-surface)}
 .sw{display:flex;flex-wrap:wrap;gap:10px}
 .sw button{width:44px;height:44px;border-radius:50%;border:3px solid var(--zapny-border);cursor:pointer}
 .sw button.sel{border-color:var(--zapny-text)}
 input[type=range]{width:100%;min-height:44px;accent-color:var(--zapny-accent)}
 .row{display:flex;align-items:center;gap:10px} .row span{width:90px;font-size:14px}
 ha-card.h{aspect-ratio:16/9;padding:12px 16px;box-sizing:border-box;display:flex;flex-direction:column}
 ha-card.h h2{font-size:17px} ha-card.h .pw{width:44px;height:44px;--mdc-icon-size:22px}
 ha-card.h .main{display:grid;grid-template-columns:38% 1fr;gap:18px;flex:1;min-height:0}
 ha-card.h .left{display:flex;flex-direction:column;min-height:0}
 ha-card.h svg{flex:1;min-height:0;max-height:none;width:100%}
 ha-card.h .right{overflow:auto;min-height:0;padding-right:4px}
 ha-card.h .sec{margin:8px 0 4px} ha-card.h .fx{max-height:none;grid-template-columns:repeat(auto-fill,minmax(96px,1fr))}
 ha-card.h .fav{grid-template-columns:repeat(auto-fill,minmax(68px,1fr));gap:6px} ha-card.h .fav button{padding:4px 2px;font-size:11px} ha-card.h .fav button i{font-size:20px}
 ha-card.h .right{scrollbar-width:thin} ha-card.h .row{margin:2px 0} ha-card.h .tabs button{padding:4px 12px;font-size:12px}
 ha-card.h .fx button{padding:8px 4px;font-size:13px} ha-card.h .sw button{width:44px;height:44px}
 .note{font-size:12px;color:var(--zapny-text-2);margin-top:2px}
 .unavail{opacity:.5}
 @media (max-width:480px){ha-card{padding:12px}.fav{grid-template-columns:repeat(auto-fill,minmax(80px,1fr))}}
 @media (prefers-reduced-motion:reduce){.fav button.pend,.fx button.pend,.editing .fav button:not(.add){animation:none}.b{transition:none}}
</style>
<ha-card>
 <div class="top"><h2><ha-icon icon="mdi:pine-tree"></ha-icon>${this._c.name || this._t("title")}</h2><div style="display:flex;gap:8px;align-items:center">${this._c.allow_edit === false ? "" : `<button class="pw sm" id="ebtn" title="${this._t("edit_favs")}" aria-label="${this._t("edit_favs")}" aria-pressed="false"><ha-icon icon="mdi:pencil"></ha-icon></button>`}<button class="pw" id="pw" title="${this._t("power")}" aria-label="${this._t("power")}" aria-pressed="false"><ha-icon icon="mdi:power"></ha-icon></button></div></div>
 <div class="main"><div class="left">
 <svg viewBox="0 0 300 330" role="img" aria-label="${this._t("title")}">
  <polygon points="150,12 36,290 264,290" fill="#0d3b1d"/>
  <polygon points="150,12 62,290 238,290" fill="#145a2c" opacity=".55"/>
  <rect x="136" y="290" width="28" height="30" fill="#5a3a1c"/>
  ${bulbs}
 </svg>
 <div class="lbl" id="lbl" role="status" aria-live="polite"></div></div>
 <div class="right">
 <div id="favs"><div class="sec">${this._t("fav")}</div><div class="fav" id="fav"></div><div id="ed"></div><div id="eft"></div></div>
 <div class="sec">${this._t("all_effects")}</div>
 <div class="tabs" id="tabs"></div><input id="q" type="search" placeholder="${this._t("search")}" aria-label="${this._t("search_aria")}"><div class="fx" id="fx"></div>
 <div class="sec">${this._t("color")}</div><div class="sw" id="sw"></div>
 <div class="sec">${this._t("bri_speed")}</div>
 <div class="row"><span>${this._t("bri")}</span><input type="range" id="br" aria-label="${this._t("bri")}" min="1" max="255"></div>
 <div class="row"><span>${this._t("speed")}</span><input type="range" id="sp" aria-label="${this._t("speed")}" min="1" max="100"></div>
 <div class="note" id="spn"></div>
 </div></div>
</ha-card>`;
    const $ = id => r.getElementById(id);
    $("pw").onclick = () => this._svc("light", this._on ? "turn_off" : "turn_on", {});
    $("br").onchange = e => this._svc("light", "turn_on", { brightness: +e.target.value });
    $("sp").value = this._speed;
    $("sp").oninput = e => {
      this._speed = +e.target.value; localStorage.setItem("govee-tree-speed", this._speed);
    };
    $("sp").onchange = e => { if (this._c.speed_entity) this._hass.callService("number", "set_value", { entity_id: this._c.speed_entity, value: +e.target.value }); };
    $("sw").innerHTML = FALLBACK_COLORS.map(c => `<button data-c="${c}" style="background:${c}" aria-label="${c}"></button>`).join("");
    $("sw").onclick = e => { const c = e.target.dataset?.c; if (c) { this._color = hex2rgb(c); this._svc("light", "turn_on", { rgb_color: hex2rgb(c) }); } };
    const pick = e => {
      const b = e.target.closest("[data-f]"); if (!b) return;
      const f = b.dataset.f;
      if (f !== this._effect) {   // pending feedback until the light reports the new effect (MQTT can take 7+ s)
        this._pending = f; this._sig = null; this._sync();
        clearTimeout(this._pt); this._pt = setTimeout(() => { this._pending = null; this._sig = null; this._hass && this._sync(); }, 30000);
      }
      this._svc("light", "turn_on", { effect: f });
    };
    $("fx").onclick = pick;
    $("fav").onclick = e => {
      const b = e.target.closest("button"); if (!b) return;
      if (!this._edit) return pick(e);
      if (b.classList.contains("add")) this._openEd(-1); else this._openEd(+b.dataset.i);
    };
    if ($("ebtn")) $("ebtn").onclick = () => { this._edit = !this._edit; $("ebtn").classList.toggle("on", this._edit); $("ebtn").setAttribute("aria-pressed", String(this._edit)); this._ed = null; this._sig = null; this._sync(); };
    this._cat = this._cat || "xmas"; this._q = "";
    $("tabs").onclick = e => { const t = e.target.dataset?.t; if (t) { this._cat = t; this._sig = null; this._sync(); } };
    $("q").oninput = e => { this._q = e.target.value.trim().toLowerCase(); this._sig = null; this._sync(); };
    $("spn").textContent = this._c.speed_entity ? "" : this._t("speed_note");
    this._applyLayout();
    if (!this._ro && window.ResizeObserver) { this._ro = new ResizeObserver(() => this._applyLayout()); this._ro.observe(this); }
    if (!this._raf) { const loop = t => { this._frame(t / 1000); this._raf = requestAnimationFrame(loop); }; this._raf = requestAnimationFrame(loop); }
  }
  // ---------- user-editable favourites ----------
  // Priority: input_text helper (shared) > localStorage (this device) > YAML `favorites` > defaults
  _favKey() { return "govee-tree-favs:" + this._c.entity; }
  _parseFavs(str) {
    return str.split(";").map(x => x.split("|")).filter(a => a[0]).map(([effect, icon, name]) => ({ effect, icon: icon || "⭐", name: name || "" }));
  }
  _serFavs(l) { return l.map(f => [f.effect, f.icon || "", f.name && f.name !== f.effect ? f.name : ""].join("|").replace(/[;]/g, ",")).join(";"); }
  _favList() {
    const he = this._c.favorites_entity && this._hass.states[this._c.favorites_entity];
    if (he && he.state && !["unknown", "unavailable", ""].includes(he.state)) { const l = this._parseFavs(he.state); if (l.length) return l; }
    try { const v = localStorage.getItem(this._favKey()); if (v) return JSON.parse(v); } catch (e) {}
    if (this._c.favorites) return this._c.favorites.map(f => typeof f === "string" ? { effect: f } : f);
    return FAV_DEFAULTS.map(([effect, icon]) => ({ effect, icon }));
  }
  _saveFavs(l) {
    try { l ? localStorage.setItem(this._favKey(), JSON.stringify(l)) : localStorage.removeItem(this._favKey()); } catch (e) {}
    const eid = this._c.favorites_entity; this._favMsg = "";
    if (eid) {
      const max = this._hass.states[eid]?.attributes?.max || 255;
      const v = l ? this._serFavs(l) : "";
      if (v.length > max) this._favMsg = this._t("helper_limit", { n: max });
      else this._hass.callService("input_text", "set_value", { entity_id: eid, value: v });
    }
    this._ed = null; this._renderEd(); this._sig = null; this._sync();
  }
  _openEd(i) {
    const cur = i >= 0 ? this._favList()[i] : { effect: "", icon: "⭐", name: "" };
    this._ed = { i, d: { ...cur }, q: "" }; this._renderEd();
  }
  _renderEd() {
    const $ = id => this._root.getElementById(id), e = this._ed, el = $("ed");
    if (!e) { el.innerHTML = ""; el.className = ""; return; }
    el.className = "ed";
    this._effList = this._effects();
    const EM = "🎅🍭✨🌈❄️🌌🎆🎵🎄⭐🔔🕯️🎁🦌☃️🎉💖🔥🌙🎶".match(/\p{Extended_Pictographic}\uFE0F?/gu);
    el.innerHTML = `<b>${e.i >= 0 ? this._t("ed_edit") : this._t("ed_new")}</b>
 <input id="ef" placeholder="${this._t("ed_effect")}" aria-label="${this._t("ed_effect")}" value="${e.d.effect}"><small id="eh"></small><div class="el" id="edl"></div>
 <input id="ei" placeholder="${this._t("ed_icon")}" aria-label="${this._t("ed_icon")}" maxlength="4" value="${e.d.icon || ""}"><div class="em">${EM.map(x => `<button data-e="${x}" aria-label="${x}">${x}</button>`).join("")}</div>
 <input id="en" placeholder="${this._t("ed_name")}" aria-label="${this._t("ed_name")}" value="${e.d.name || ""}">
 <div class="act"><button class="ok" id="eok">${this._t("save")}</button><button id="ecx">${this._t("cancel")}</button>${e.i >= 0 ? `<button class="del" id="edel">${this._t("delete")}</button>` : ""}</div>`;
    const fill = () => {
      const q = norm($("ef").value.trim()), list = this._effList || [];
      $("eh").textContent = list.length ? this._t("ed_hint", { n: list.length }) : this._t("ed_nolist");
      $("edl").innerHTML = list.filter(f => !q || norm(f).includes(q)).slice(0, 40).map(f => `<button data-x="${f}" class="${f === e.d.effect ? "sel" : ""}">${f}</button>`).join("");
    };
    fill();
    $("ef").oninput = ev => { e.d.effect = ev.target.value; fill(); };
    $("edl").onclick = ev => { const x = ev.target.dataset?.x; if (x) { e.d.effect = x; $("ef").value = x; fill(); } };
    $("ei").oninput = ev => { e.d.icon = ev.target.value; };
    el.querySelector(".em").onclick = ev => { const x = ev.target.dataset?.e; if (x) { e.d.icon = x; $("ei").value = x; } };
    $("en").oninput = ev => { e.d.name = ev.target.value; };
    $("ecx").onclick = () => { this._ed = null; this._renderEd(); };
    if ($("edel")) $("edel").onclick = () => { const l = this._favList(); l.splice(e.i, 1); this._saveFavs(l); };
    $("eok").onclick = () => {
      const list = this._effList || [], v = (e.d.effect || "").trim().toLowerCase();
      if (!v) { $("ef").classList.add("err"); return; }
      if (list.length) {
        let m = list.filter(f => f.toLowerCase() === v);
        if (!m.length) m = list.filter(f => f.toLowerCase().includes(v));
        if (m.length !== 1) { $("ef").classList.add("err"); $("eh").textContent = m.length ? this._t("ed_many") : this._t("ed_missing"); return; }
        e.d.effect = m[0];
      } else e.d.effect = e.d.effect.trim();
      const l = this._favList(); if (e.i >= 0) l[e.i] = e.d; else l.push(e.d); this._saveFavs(l);
    };
  }
  _applyLayout() {
    const l = this._c.layout || "auto", w = this.getBoundingClientRect().width;
    const h = l === "horizontal" || (l === "auto" && w >= 600);
    this._root.querySelector("ha-card").classList.toggle("h", h);
  }
  disconnectedCallback() { this._ro && this._ro.disconnect(); this._ro = null; cancelAnimationFrame(this._raf); this._raf = null; }
  connectedCallback() { if (this._root && !this._raf) this._build(); }

  // effect list: config -> effect_list of the main entity -> effect_list of any segment
  _effects() {
    if (Array.isArray(this._c.effects) && this._c.effects.length) return this._c.effects;
    const st = this._hass?.states || {}, own = st[this._c.entity]?.attributes?.effect_list;
    if (Array.isArray(own) && own.length) return own;
    for (let i = 1; i <= (this._c.segment_count || 0); i++) {
      const l = st[this._c.segment_prefix + String(i).padStart(3, "0")]?.attributes?.effect_list;
      if (Array.isArray(l) && l.length) return l;
    }
    return [];
  }
  _svc(d, s, data) { this._hass.callService(d, s, { entity_id: this._c.entity, ...data }); }

  _sync() {
    const st = this._hass.states[this._c.entity]; if (!st) return;
    const a = st.attributes, r = this._root, $ = id => r.getElementById(id);
    this._on = st.state === "on"; this._effect = a.effect || null;
    if (this._pending && this._effect === this._pending) { this._pending = null; clearTimeout(this._pt); this._sig = null; }
    this._rgb = a.rgb_color || this._rgb || [255, 200, 120]; this._bri = a.brightness ?? 255;
    $("pw").classList.toggle("on", this._on); $("pw").setAttribute("aria-pressed", String(this._on)); r.querySelector("ha-card").classList.toggle("unavail", st.state === "unavailable");
    $("br").value = this._bri;
    const list = this._effects();
    const fh = this._c.favorites_entity && this._hass.states[this._c.favorites_entity]?.state;
    const sig = list.length + "|" + this._effect + "|" + this._cat + "|" + this._q + "|" + this._edit + "|" + fh + "|" + this._pending;
    if (sig !== this._sig) {
      this._sig = sig;
      const btn = f => `<button data-f="${f}" class="${f === this._effect ? "sel" : f === this._pending ? "pend" : ""}">${f}</button>`;
      const cat = this._q ? "all" : this._cat;
      const shown = list.filter(f => (!this._q || norm(f).includes(norm(this._q))) && (cat === "all" || catOf(f) === cat));
      $("fx").innerHTML = shown.map(btn).join("") || (list.length ? `<i>${this._t("none_found")}</i>` : `<i>${this._t("no_list", { e: this._c.entity, s: st.state })}</i>`);
      $("tabs").innerHTML = CATS.map(([k, l, ic]) => `<button data-t="${k}" class="${k === cat ? "sel" : ""}" aria-pressed="${k === cat}"><ha-icon icon="${ic}"></ha-icon>${this._t(l)}</button>`).join("");
      const all = this._favList(), edit = this._edit;
      this._effList = list;
      const favs = all.map((f, i) => ({ ...f, i })).filter(f => edit || !list.length || list.includes(f.effect));
      $("favs").style.display = favs.length || edit ? "" : "none";
      $("favs").classList.toggle("editing", !!edit);
      $("fav").innerHTML = favs.map(f => `<button data-i="${f.i}" data-f="${f.effect}" class="${!edit && f.effect === this._effect ? "sel" : !edit && f.effect === this._pending ? "pend" : ""}"><i>${f.icon || "⭐"}</i>${f.name || f.effect}</button>`).join("")
        + (edit ? `<button class="add"><ha-icon icon="mdi:plus"></ha-icon>${this._t("add")}</button>` : "");
      $("eft").innerHTML = edit ? `<button class="link" id="erst">${this._t("reset")}</button> <small>${this._favMsg || (this._c.favorites_entity ? this._t("saved_shared") : this._t("saved_local"))}</small>` : "";
      if ($("erst")) $("erst").onclick = () => this._saveFavs(null);
    }
    $("lbl").textContent = this._pending ? this._t("setting", { x: this._pending }) : st.state === "unavailable" ? this._t("unavailable") : this._on ? (this._effect ? this._t("effect", { x: this._effect }) : this._t("static")) : this._t("off");
    // real feedback from segment entities, if configured
    const p = this._c.segment_prefix; this._seg = null;
    if (p) {
      const segs = [];
      for (let i = 1; i <= this._c.segment_count; i++) {
        const s = this._hass.states[p + String(i).padStart(3, "0")];
        segs.push(s && s.state === "on" && s.attributes.rgb_color ? s.attributes.rgb_color : null);
      }
      if (segs.some(Boolean)) this._seg = segs;
    }
  }

  _sigFrame() { return [this._on, this._effect, this._bri, this._rgb, this._seg].join("|"); }
  _frame(t) {
    if (!this._bulbs) return;
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { if (this._still === this._sigFrame()) return; this._still = this._sigFrame(); t = 0; } else this._still = null;
    const els = this._root.querySelectorAll(".b"), sp = 0.3 + this._speed / 25;
    const [R, G, B] = this._rgb || [255, 200, 120], base = `rgb(${R},${G},${B})`;
    const k = this._effect ? effectKind(this._effect) : "static", pal = this._effect && effectPalette(this._effect);
    const P = this._effect && profileOf(this._effect), kk = sp / 2.3;
    const br = this._on ? (this._bri || 255) / 255 : 0;
    this._bulbs.forEach((b, i) => {
      let col = pal ? pal[(i + Math.floor(t * sp * .5)) % pal.length] : base, a = 1;
      if (this._seg) { const c = this._seg[b.seg]; col = c ? `rgb(${c})` : "#222"; }
      else if (P) {
        let r = PROFILE_FX[P.type](P, b, t * kk, i);
        if (Array.isArray(r)) { a = r[1]; r = r[0]; }
        if (r === null) a = 0.05, col = "#444"; else col = r;
      }
      else switch (k) {
        case "rainbow": col = hsl(t * 40 * sp + i * 7, 95, 55); break;
        case "christmas": { const c = pal || ["#ff2020", "#27ff4a"]; col = c[(Math.floor(t * sp * 1.2) + i) % c.length]; break; }
        case "music": a = .2 + .8 * Math.abs(Math.sin(t * sp * 3 + b.seg * 1.3)) ** 2; col = hsl(b.seg * 36 + t * 30, 95, 55); break;
        case "twinkle": a = .15 + .85 * Math.max(0, Math.sin(t * sp * 2.2 + b.ph * 5)) ** 3; col = pal ? col : (i % 3 ? "#fff3c4" : base); break;
        case "breathe": a = .35 + .65 * (.5 + .5 * Math.sin(t * sp * 1.5)); break;
        case "chase": a = ((i - t * sp * 8) % 12 + 12) % 12 < 4 ? 1 : .15; break;
      }
      els[i].style.fill = br ? col : "#2a2a2a";
      els[i].style.opacity = br ? a * (.35 + .65 * br) : 1;
    });
  }
}
window.customCards = window.customCards || [];
if (!window.customCards.some(c => c.type === CARD_TYPE)) window.customCards.push({ type: CARD_TYPE, name: "Zapny Govee Christmas Tree Card", description: "Effects, colours and live preview for a Govee Christmas tree light (govee2mqtt)", preview: false, documentationURL: "https://github.com/zapny-ha/zapny-govee-christmas-tree-card" });
console.info(`%c ZAPNY-GOVEE-CHRISTMAS-TREE-CARD %c v${VERSION}`, "background:#FFB400;color:#0F1B2D", "");
customElements.define(CARD_TYPE, ZapnyGoveeChristmasTreeCard);
// Backwards compatibility: dashboards that still use `type: custom:govee-tree-card` keep working (not listed in the card picker).
if (!customElements.get(LEGACY_TYPE)) {
  customElements.define(LEGACY_TYPE, class extends ZapnyGoveeChristmasTreeCard {
    setConfig(c) { console.warn(`[zapny-govee-christmas-tree-card] type "custom:${LEGACY_TYPE}" is deprecated, use "custom:${CARD_TYPE}".`); super.setConfig(c); }
  });
}


// ---------- visual config editor (Lovelace card editor) ----------
class ZapnyGoveeChristmasTreeCardEditor extends HTMLElement {
  setConfig(c) { this._c = c; this._render(); }
  set hass(h) { this._hass = h; if (this._f) this._f.hass = h; }
  _render() {
    if (!this._f) {
      this._f = document.createElement("ha-form");
      this._f.computeLabel = s => { const k = "cfg_" + s.name; return I18N.en[k] ? tr(this._hass, k) : s.name; };
      this._f.schema = [
        { name: "entity", required: true, selector: { entity: { domain: "light" } } },
        { name: "layout", selector: { select: { mode: "dropdown", options: [{ value: "auto", label: tr(this._hass, "cfg_auto") }, { value: "horizontal", label: tr(this._hass, "cfg_horizontal") }, { value: "vertical", label: tr(this._hass, "cfg_vertical") }] } } },
        { name: "segment_count", selector: { number: { min: 0, max: 50, mode: "box" } } },
        { name: "segment_prefix", selector: { text: {} } },
        { name: "speed_entity", selector: { entity: { domain: "number" } } },
        { name: "favorites_entity", selector: { entity: { domain: "input_text" } } },
        { name: "allow_edit", selector: { boolean: {} } },
      ];
      this._f.addEventListener("value-changed", e => {
        const config = { ...e.detail.value };
        Object.keys(config).forEach(k => (config[k] === "" || config[k] === undefined) && delete config[k]);
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
      });
      this.appendChild(this._f);
    }
    this._f.hass = this._hass;
    this._f.data = { layout: "auto", segment_count: 10, segment_prefix: "light.christmas_tree_lights_segment_", allow_edit: true, ...this._c };
  }
}
customElements.define(CARD_TYPE + "-editor", ZapnyGoveeChristmasTreeCardEditor);
if (!customElements.get(LEGACY_TYPE + "-editor")) customElements.define(LEGACY_TYPE + "-editor", class extends ZapnyGoveeChristmasTreeCardEditor {});
