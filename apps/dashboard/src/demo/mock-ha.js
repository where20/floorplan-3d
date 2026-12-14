// House 3D live demo: a stand-in for the Home Assistant frontend. A <home-assistant> element with a
// mock `hass` frames the app (the app reads hass from its parent, exactly as inside Home Assistant),
// so the dashboard, the editor and the Display sheet run on a static site with no real devices.
// Every state is generated from the demo plan's own entity links; service calls change them.
// The plan the editor saves stays in this browser (localStorage).

import { isStaticHost } from './static-host.mjs';

const STORE_KEY = 'house3d-demo-store';
const el = document.querySelector('home-assistant');
const frame = document.querySelector('iframe');

let states = {};
const registry = {};   // entity_id -> registry display entry (device_id, translation_key, name)
const timers = [];     // per-second behaviours (auto-off timers, the TV picture, a person walking)
let plan = null;

const store = (() => { try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch { return {}; } })();
const saveStore = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch { /* private mode */ } };

// ---------- 本地 AI 接入层服务（node tools/agent_server.mjs） ----------
//
// 服务在的时候，户型以它为准：AI 改完写进服务端的户型文件，页面实时跟着变。
// 服务不在（GitHub Pages 那种纯静态站）就退回打包进来的 demo 户型 + 浏览器本地存储。
let serverPlan = null;        // 服务端那份户型
let lastPush = '';            // 刚推上去的那份，用来认出"自己改的"、不用重载
const itemEntity = new Map();  // 户型物件 id -> HA 实体 id（灯、插座、空调…）

/* 静态托管上没有服务端，别去试 /plan.json：
   那是**绝对路径**，在 Pages 的子路径下必然 404，还会在控制台留一条红字。
   认一认主机名，纯静态站直接用打包进来的演示户型。 */
const STATIC_HOST = isStaticHost(location.hostname);

async function fetchServerPlan() {
  if (STATIC_HOST) return null;
  try {
    const r = await fetch('/plan.json', { cache: 'no-cache' });
    if (!r.ok) return null;
    const p = await r.json();
    return p && Array.isArray(p.rooms) && p.rooms.length ? p : null;
  } catch { return null; }
}

/* ---------- colour helpers ---------- */
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
function hsToRgb(h, s) {
  s /= 100; const c = s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = 1 - c;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [r, g, b].map((v) => Math.round((v + m) * 255));
}
function rgbToHs([r, g, b]) {
  const mx = Math.max(r, g, b) / 255, mn = Math.min(r, g, b) / 255, d = mx - mn;
  const [R, G, B] = [r / 255, g / 255, b / 255];
  let h = 0;
  if (d > 0) h = mx === R ? (60 * (G - B) / d + 360) % 360 : mx === G ? 60 * (B - R) / d + 120 : 60 * (R - G) / d + 240;
  return [Math.round(h * 10) / 10, Math.round((mx > 0 ? d / mx : 0) * 1000) / 10];
}
function kelvinToRgb(k) { // rough, for rgb_color in colour-temperature mode
  const t = k / 100;
  const r = t <= 66 ? 255 : 329.7 * (t - 60) ** -0.1332;
  const g = t <= 66 ? 99.47 * Math.log(t) - 161.12 : 288.12 * (t - 60) ** -0.0755;
  const b = t >= 66 ? 255 : t <= 19 ? 0 : 138.52 * Math.log(t - 10) - 305.04;
  return [r, g, b].map((v) => Math.round(clamp(v, 0, 255)));
}

/* ---------- states ---------- */
let ctx = 0;
function put(id, state, attributes, { keepChanged = false } = {}) {
  const now = new Date().toISOString();
  const prev = states[id];
  states = { ...states, [id]: {
    entity_id: id, state, attributes,
    last_changed: keepChanged && prev && prev.state === state ? prev.last_changed : now,
    last_updated: now, context: { id: `demo-${++ctx}`, parent_id: null, user_id: 'demo' },
  } };
}
const attrs = (id) => ({ ...(states[id]?.attributes || {}) });
function reg(id, extra = {}) { registry[id] = { entity_id: id, name: null, ...registry[id], ...extra }; }

function lightAttrs(name, caps, { on = false, bri = 180, kelvin = 2700, hs = null } = {}) {
  const modes = caps.includes('color') ? ['color_temp', 'hs'] : caps.includes('temp') ? ['color_temp']
    : caps.includes('brightness') ? ['brightness'] : ['onoff'];
  const a = { friendly_name: name, supported_color_modes: modes, supported_features: 0 };
  if (modes.includes('color_temp')) { a.min_color_temp_kelvin = 2200; a.max_color_temp_kelvin = 6500; }
  if (!on) return a;
  if (!modes.includes('onoff')) a.brightness = bri;
  if (hs && modes.includes('hs')) { a.color_mode = 'hs'; a.hs_color = hs; a.rgb_color = hsToRgb(hs[0], hs[1]); }
  else if (modes.includes('color_temp')) { a.color_mode = 'color_temp'; a.color_temp_kelvin = kelvin; a.rgb_color = kelvinToRgb(kelvin); }
  else a.color_mode = modes[0];
  return a;
}

// Sun from the viewer's clock: up 06:00-18:00, highest at noon, rising in the east.
function sunNow() {
  const d = new Date();
  const h = d.getHours() + d.getMinutes() / 60;
  const elevation = Math.round(55 * Math.sin((Math.PI * (h - 6)) / 12) * 10) / 10;
  const azimuth = Math.round((((h - 6) / 12) * 180 + 90 + 360) % 360);
  return { elevation, azimuth };
}

async function build() {
  serverPlan = await fetchServerPlan();
  plan = serverPlan || await (await fetch(new URL('plans/demo.json', location.href), { cache: 'no-cache' })).json();
  const ha = (x) => (x?.link?.service === 'homeassistant' ? x.link.id : null);
  // 户型物件 id -> 实体 id：服务端推来的设备状态要按这个映射回本页面的模拟实体
  for (const l of plan.lights) { const e = ha(l); if (e) itemEntity.set(l.id, e); }
  for (const a of plan.acs || []) { const e = ha(a); if (e) itemEntity.set(a.id, e); }
  const rooms = new Map(plan.rooms.map((r) => [r.id, r]));
  // an evening at home: these are on, everything else off (ids that aren't in the plan are skipped)
  const ON = new Set(['light.living_floor_lamp', 'light.tv_backlight', 'light.bedroom_1_lamp_left', 'light.dining_pendant',
    'light.kitchen_counter', 'light.bedroom_2_desk_lamp', 'switch.ebike_charger', 'switch.fridge_plug', 'switch.living_lamp_plug',
    'switch.bedroom_2_fan_plug', 'switch.entry_spots']);
  const named = new Set();
  const byRoom = new Map();

  for (const l of plan.lights) {
    const id = ha(l);
    if (!id || named.has(id)) continue;
    named.add(id);
    const domain = id.split('.')[0];
    reg(id, { area_id: l.room });
    if (domain === 'light') {
      const on = ON.has(id);
      const isBacklight = Boolean(l.follow);
      put(id, on ? 'on' : 'off', lightAttrs(l.name, l.capabilities || [], { on, bri: isBacklight ? 210 : 170, hs: isBacklight ? [262, 78] : null }));
      if (!byRoom.has(l.room)) byRoom.set(l.room, []);
      byRoom.get(l.room).push(id);
    } else if (domain === 'switch') {
      put(id, ON.has(id) ? 'on' : 'off', { friendly_name: l.name });
    } else if (domain === 'media_player') {
      if (l.type === 'tv') {
        put(id, 'playing', { friendly_name: l.name, app_name: 'Demo Player', media_title: 'Northern lights in 4K', volume_level: 0.25,
          is_volume_muted: false, source: 'HDMI 1', source_list: ['HDMI 1', 'HDMI 2', 'Live TV'], supported_features: 0 });
      } else {
        put(id, 'on', { friendly_name: l.name, volume_level: 0.3, is_volume_muted: false, source: 'TV ARC',
          source_list: ['TV ARC', 'Bluetooth', 'Wi-Fi'], sound_mode: 'surround', sound_mode_list: ['standard', 'surround', 'night'], supported_features: 0 });
      }
    }
    if (l.remote) { put(l.remote, 'on', { friendly_name: `${l.name} remote` }); reg(l.remote); }
    if (l.volumeScript) { put(l.volumeScript, 'off', { friendly_name: `${l.name} volume step` }); reg(l.volumeScript); }
    if (l.follow) { put(l.follow, 'on', { friendly_name: `${l.name} follows the picture` }); reg(l.follow); }
  }

  // presence sensors: someone asleep in one bedroom, someone walking about in the other
  let walker = null;
  for (const l of plan.lights.filter((x) => x.type === 'presence')) {
    const asleep = !walker && l.inBed;
    if (l.presence) { put(l.presence, 'on', { friendly_name: `${l.name} presence`, device_class: 'occupancy' }); reg(l.presence); }
    if (l.inBed) { put(l.inBed, asleep ? 'on' : 'off', { friendly_name: `${l.name} in bed`, device_class: 'occupancy' }); reg(l.inBed); }
    if (l.moving) { put(l.moving, asleep ? 'off' : 'on', { friendly_name: `${l.name} moving`, device_class: 'motion' }); reg(l.moving); }
    if (l.distance) { put(l.distance, asleep ? '1.9' : '2.2', { friendly_name: `${l.name} distance`, unit_of_measurement: 'm' }); reg(l.distance); }
    if (!asleep && l.distance) walker = l;
  }
  if (walker) {
    let t = 0;
    timers.push(() => { // walks to and fro between 1.0 and 3.2 m from the sensor
      t += 1;
      const d = 2.1 + 1.1 * Math.sin(t / 4);
      put(walker.distance, d.toFixed(2), attrs(walker.distance));
      return true;
    });
  }

  // the thermostat
  for (const a of plan.acs || []) {
    const id = ha(a);
    if (!id) continue;
    put(id, 'heat', { friendly_name: a.name, hvac_modes: ['off', 'heat', 'cool', 'auto'], current_temperature: 20.5, temperature: 21,
      fan_modes: ['auto', 'on'], fan_mode: 'auto', hvac_action: 'heating', min_temp: 7, max_temp: 35, target_temp_step: 0.5, supported_features: 0 });
    reg(id, { area_id: a.room });
  }

  // HA light groups: the rooms with the most linked lamps get one (floor zones + group chips)
  const groups = [...byRoom.entries()].filter(([, ids]) => ids.length >= 2).sort((x, y) => y[1].length - x[1].length).slice(0, 2);
  for (const [room, ids] of groups) {
    const id = `light.${room}_lights`;
    put(id, ids.some((m) => states[m].state === 'on') ? 'on' : 'off', { friendly_name: `${rooms.get(room)?.name || room} lights`, entity_id: ids });
    reg(id);
  }

  // TV colour helpers (the dashboard's "Backlight from the picture" section)
  put('input_number.tv_colour_interval', '1.0', { friendly_name: 'TV colour interval', min: 0, max: 10, step: 0.5, unit_of_measurement: 's' });
  put('input_number.tv_colour_band', '15.0', { friendly_name: 'TV colour band', min: 5, max: 50, step: 5, unit_of_measurement: '%' });

  // a plug with its own auto-off (TP-Link / Tapo style): enabled, minutes, and the time it switches off
  const plug = ['switch.ebike_charger', 'switch.washer_plug'].find((e) => states[e]);
  if (plug) {
    const o = plug.split('.')[1];
    const dev = `demo-device-${o}`;
    reg(plug, { device_id: dev });
    put(`switch.${o}_auto_off_enabled`, 'on', { friendly_name: 'Auto-off enabled' }); reg(`switch.${o}_auto_off_enabled`, { device_id: dev, translation_key: 'auto_off_enabled' });
    put(`number.${o}_turn_off_in`, '120', { friendly_name: 'Turn off in', min: 1, max: 1440, step: 1, unit_of_measurement: 'min' });
    reg(`number.${o}_turn_off_in`, { device_id: dev, translation_key: 'auto_off_minutes' });
    const at = `sensor.${o}_auto_off_at`;
    reg(at, { device_id: dev, translation_key: 'auto_off_at' });
    const arm = () => put(at, states[plug].state === 'on' && states[`switch.${o}_auto_off_enabled`].state === 'on'
      ? new Date(Date.now() + 87 * 60e3).toISOString() : 'unknown', { friendly_name: 'Auto-off at', device_class: 'timestamp' });
    arm();
    autoOff.push({ plug, at, arm });
  }
  // a countdown number on the same device as a switch (Tuya "Timer" style), seconds left
  const fan = ['switch.bedroom_2_fan_plug', 'switch.bedroom_1_ceiling_fan'].find((e) => states[e]);
  if (fan) {
    const dev = `demo-device-${fan.split('.')[1]}`;
    const n = `number.${fan.split('.')[1]}_timer`;
    reg(fan, { device_id: dev });
    reg(n, { device_id: dev, name: 'Timer' });
    put(n, states[fan].state === 'on' ? '1500' : '0', { friendly_name: 'Timer', min: 0, max: 86400, step: 1, unit_of_measurement: 's' });
    countdowns.push({ sw: fan, n });
  }

  // the TV backlight follows the (imaginary) picture while its switch is on and the TV plays
  const follower = plan.lights.find((l) => l.follow && ha(l));
  const tv = plan.lights.find((l) => l.type === 'tv' && ha(l));
  if (follower && tv) {
    const palette = [[262, 78], [205, 85], [28, 90], [330, 70], [180, 60], [48, 85], [240, 70]];
    let i = 0, wait = 0;
    timers.push(() => {
      const id = ha(follower);
      if (states[follower.follow]?.state !== 'on' || states[ha(tv)]?.state !== 'playing' || states[id]?.state !== 'on') return false;
      if (--wait > 0) return false;
      wait = Math.max(1, Math.round(Number(states['input_number.tv_colour_interval']?.state) || 1)) + 1;
      i = (i + 1) % palette.length;
      const a = attrs(id);
      a.color_mode = 'hs'; a.hs_color = palette[i]; a.rgb_color = hsToRgb(...palette[i]);
      put(id, 'on', a);
      return true;
    });
  }

  const s = sunNow();
  put('sun.sun', s.elevation > 0 ? 'above_horizon' : 'below_horizon', { friendly_name: 'Sun', ...s });
  timers.push(() => {
    const n = sunNow();
    const a = states['sun.sun'].attributes;
    if (n.elevation === a.elevation && n.azimuth === a.azimuth) return false;
    put('sun.sun', n.elevation > 0 ? 'above_horizon' : 'below_horizon', { friendly_name: 'Sun', ...n });
    return true;
  });
  for (const id of Object.keys(states)) reg(id);
}
const autoOff = [];
const countdowns = [];

/* ---------- services ---------- */
const targets = (target, data) => [target?.entity_id, data?.entity_id].flat().filter(Boolean);
function memberIds(id) { const m = states[id]?.attributes?.entity_id; return Array.isArray(m) ? m : [id]; }

function lightOn(id, data) {
  const cur = states[id];
  if (!cur) return;
  const a = { ...cur.attributes };
  const modes = a.supported_color_modes || ['onoff'];
  if (data.brightness != null) a.brightness = clamp(Math.round(data.brightness), 1, 255);
  if (data.brightness_pct != null) a.brightness = clamp(Math.round(data.brightness_pct * 2.55), 1, 255);
  if (a.brightness == null && !modes.includes('onoff')) a.brightness = 200;
  const k = data.color_temp_kelvin ?? data.kelvin;
  if (k != null && modes.includes('color_temp')) { a.color_mode = 'color_temp'; a.color_temp_kelvin = Math.round(clamp(k, 2200, 6500)); a.rgb_color = kelvinToRgb(a.color_temp_kelvin); delete a.hs_color; }
  if (data.rgb_color && modes.includes('hs')) { a.color_mode = 'hs'; a.rgb_color = data.rgb_color; a.hs_color = rgbToHs(data.rgb_color); }
  if (data.hs_color && modes.includes('hs')) { a.color_mode = 'hs'; a.hs_color = data.hs_color; a.rgb_color = hsToRgb(...data.hs_color); }
  if (!a.color_mode) {
    a.color_mode = modes.includes('color_temp') ? 'color_temp' : modes[0];
    if (a.color_mode === 'color_temp') { a.color_temp_kelvin = a.color_temp_kelvin || 2700; a.rgb_color = kelvinToRgb(a.color_temp_kelvin); }
  }
  put(id, 'on', a);
}
function setOnOff(id, on, data = {}) {
  const domain = id.split('.')[0];
  for (const m of memberIds(id)) {
    if (m !== id) { setOnOff(m, on, data); continue; }
    if (domain === 'light' && on) { lightOn(m, data); continue; }
    if (domain === 'light') { const a = attrs(m); for (const k of ['brightness', 'color_mode', 'hs_color', 'rgb_color', 'color_temp_kelvin']) delete a[k]; put(m, 'off', a); continue; }
    if (domain === 'media_player') { put(m, on ? (states[m].attributes.app_name ? 'playing' : 'on') : 'off', attrs(m)); continue; }
    if (domain === 'climate') { put(m, on ? 'heat' : 'off', attrs(m)); continue; }
    put(m, on ? 'on' : 'off', attrs(m));
  }
  if (memberIds(id).length > 1) put(id, memberIds(id).some((m) => states[m]?.state === 'on') ? 'on' : 'off', attrs(id));
  for (const g of Object.keys(states)) { // keep the groups' own state in step
    const ms = states[g].attributes?.entity_id;
    if (Array.isArray(ms) && ms.includes(id)) put(g, ms.some((m) => states[m]?.state === 'on') ? 'on' : 'off', attrs(g));
  }
  for (const t of autoOff) if (t.plug === id) t.arm();
  for (const c of countdowns) if (c.sw === id && !on) put(c.n, '0', attrs(c.n));
}

async function callService(domain, service, data = {}, target = {}) {
  const ids = targets(target, data);
  const isOn = (id) => states[id] && !['off', 'unavailable', 'standby'].includes(states[id].state);
  for (const id of ids) {
    if (!states[id] && domain !== 'script') continue;
    const d = id.split('.')[0];
    if (['turn_on', 'turn_off', 'toggle'].includes(service) && domain !== 'script') {
      setOnOff(id, service === 'turn_on' || (service === 'toggle' && !isOn(id)), data);
    } else if (domain === 'media_player') {
      const a = attrs(id);
      if (service === 'volume_set') a.volume_level = clamp(data.volume_level, 0, 1);
      if (service === 'volume_mute') a.is_volume_muted = Boolean(data.is_volume_muted);
      if (service === 'volume_up' || service === 'volume_down') a.volume_level = clamp((a.volume_level || 0) + (service === 'volume_up' ? 0.02 : -0.02), 0, 1);
      if (service === 'select_source') a.source = data.source;
      if (service === 'select_sound_mode') a.sound_mode = data.sound_mode;
      let st = states[id].state;
      if (service === 'media_play_pause') st = st === 'playing' ? 'paused' : 'playing';
      if (service === 'media_play') st = 'playing';
      if (service === 'media_pause') st = 'paused';
      put(id, st, a);
    } else if (d === 'climate') {
      const a = attrs(id);
      let st = states[id].state;
      if (service === 'set_hvac_mode') st = data.hvac_mode;
      if (service === 'set_temperature') a.temperature = data.temperature;
      if (service === 'set_fan_mode') a.fan_mode = data.fan_mode;
      a.hvac_action = st === 'off' ? 'off' : st === 'cool' ? 'cooling' : 'heating';
      put(id, st, a);
    } else if (service === 'set_value' && (d === 'input_number' || d === 'number')) {
      put(id, String(data.value), attrs(id));
      for (const t of autoOff) if (id.endsWith('_turn_off_in')) t.arm();
    } else if (domain === 'script' && service === 'turn_on') {
      // a soundbar volume step script: change the soundbar a little (the only script the demo plan uses)
      const sb = Object.keys(states).find((e) => e.startsWith('media_player.') && states[e].attributes.sound_mode_list);
      const steps = Number(data?.variables?.steps) || 0;
      if (sb && steps) callService('media_player', steps > 0 ? 'volume_up' : 'volume_down', {}, { entity_id: sb });
    }
    // remote.send_command and anything else: nothing to change in the demo
  }
  publish();
}

/* ---------- websocket commands ---------- */
async function callWS(msg) {
  if (msg.type === 'lovelace/config') {
    // 服务端有户型时以它为准（AI 可能刚改过）
    if (msg.url_path === 'house3d-data' && serverPlan) return { house3d_plan: serverPlan };
    if (!store[msg.url_path]) throw { code: 'config_not_found', message: 'Not saved yet' };
    return store[msg.url_path];
  }
  if (msg.type === 'lovelace/config/save') {
    store[msg.url_path] = msg.config; saveStore();
    if (msg.config?.house3d_plan) pushPlan(msg.config.house3d_plan);
    return null;
  }
  if (msg.type === 'config/entity_registry/list') return [];
  throw { code: 'unknown_command', message: `${msg.type} is not available in the demo` };
}
async function fetchWithAuth() {
  const text = 'The live demo has no Home Assistant behind it, so photo scans are switched off. '
    + 'Install House 3D in your own Home Assistant to scan rooms.';
  return { ok: false, status: 501, text: async () => text, json: async () => ({ message: text }) };
}

function publish() {
  el.hass = {
    states, callService, callWS, fetchWithAuth,
    user: { id: 'demo', is_admin: true, name: 'Demo' },
    entities: registry,
    devices: {},
    areas: Object.fromEntries((plan?.rooms || []).filter((r) => !r.partOf).map((r) => [r.id, { area_id: r.id, name: r.name || r.id }])),
    config: { unit_system: { temperature: '°C', length: 'm' }, location_name: 'Demo Home' },
  };
}

function tick() {
  let changed = false;
  for (const f of timers) changed = f() || changed;
  const now = Date.now();
  for (const t of autoOff) { // the plug switches itself off when its time comes
    const at = Date.parse(states[t.at]?.state);
    if (states[t.plug]?.state === 'on' && at && at <= now) { setOnOff(t.plug, false); changed = true; }
  }
  for (const c of countdowns) {
    const v = Number(states[c.n]?.state);
    if (v > 0 && Date.parse(states[c.n].last_updated) + v * 1000 <= now) { setOnOff(c.sw, false); put(c.n, '0', attrs(c.n)); changed = true; }
  }
  if (changed) publish();
}

/* ---------- 与本地 AI 接入层服务同步 ---------- */

// 编辑器里保存的户型也要写回服务端，它才是 AI 看到的那一份
async function pushPlan(plan) {
  lastPush = JSON.stringify(plan);
  try {
    await fetch('/plan.json', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ plan }) });
  } catch { /* 没有服务就算了 */ }
}

const hexToRgb = (hex) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || '');
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

// 服务端改了设备状态（AI 开关了灯）→ 应用到本页面的模拟实体上
function applyServerState(state) {
  if (!state) return;
  for (const [itemId, s] of Object.entries(state.lights || {})) {
    const eid = itemEntity.get(itemId);
    if (!eid || !states[eid]) continue;
    const a = { ...states[eid].attributes };
    const modes = a.supported_color_modes || [];
    if (s.on) {
      if (s.brightness != null && !modes.includes('onoff')) a.brightness = Math.round(Math.min(1, Math.max(0.05, s.brightness)) * 255);
      const rgb = s.color ? hexToRgb(s.color) : null;
      if (rgb && modes.includes('hs')) { a.color_mode = 'hs'; a.rgb_color = rgb; a.hs_color = rgbToHs(rgb); }
      else if (s.temp != null && modes.includes('color_temp')) { a.color_mode = 'color_temp'; a.color_temp_kelvin = Math.round(s.temp); a.rgb_color = kelvinToRgb(s.temp); }
      put(eid, 'on', a);
    } else {
      for (const k of ['brightness', 'color_mode', 'hs_color', 'rgb_color', 'color_temp_kelvin']) delete a[k];
      put(eid, 'off', a);
    }
  }
  for (const [itemId, s] of Object.entries(state.acs || {})) {
    const eid = itemEntity.get(itemId);
    if (!eid || !states[eid]) continue;
    const a = { ...states[eid].attributes };
    if (s.target != null) a.temperature = s.target;
    if (s.mode) a.hvac_mode = s.mode;
    if (s.fan) a.fan_mode = s.fan;
    a.hvac_action = !s.on ? 'off' : s.mode === 'cool' ? 'cooling' : 'heating';
    put(eid, s.on ? (a.hvac_mode || 'heat') : 'off', a);
  }
  publish();
}

// AI 想看渲染图：页面里画一张给回去
async function doRender(msg) {
  const answer = { id: msg.id };
  try {
    const raw = await frame.contentWindow.house.agent({
      op: 'call', tool: 'render_home', arguments: msg.room ? { room: msg.room } : {},
      permissions: { control: true, edit: true },
    });
    const res = typeof raw === 'string' ? JSON.parse(raw) : raw;
    const img = (res?.content || []).find((c) => c.type === 'image');
    if (img) { answer.mimeType = img.mimeType; answer.data = img.data; }
  } catch (e) { answer.error = String(e); }
  try {
    await fetch('/render-result', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(answer) });
  } catch { /* 忽略 */ }
}

function subscribe() {
  if (!serverPlan) return;   // 没有服务就别连
  let es;
  try { es = new EventSource('/events'); } catch { return; }
  es.onmessage = (ev) => {
    let msg; try { msg = JSON.parse(ev.data); } catch { return; }
    if (msg.type === 'plan') {
      serverPlan = msg.plan;
      if (JSON.stringify(msg.plan) === lastPush) return;   // 是自己刚推上去的，不用重载
      location.reload();       // 3D 场景是按户型建的，重载最省事也最稳
    } else if (msg.type === 'state') {
      applyServerState(msg.state);
    } else if (msg.type === 'render') {
      doRender(msg);
    }
  };
}

document.getElementById('reset')?.addEventListener('click', () => {
  try { localStorage.removeItem(STORE_KEY); } catch { /* private mode */ }
  if (serverPlan) {                       // 有服务：户型归它管，连它一起复位
    fetch('/plan/reset', { method: 'POST' }).catch(() => {}).finally(() => location.reload());
    return;
  }
  location.reload();
});
document.getElementById('hide')?.addEventListener('click', () => document.querySelector('.demo-badge')?.remove());

await build();
publish();
setInterval(tick, 1000);
subscribe();
frame.src = import.meta.env.DEV ? 'index.html' : 'app.html'; // the dev server serves the app as index.html
