/* Rep Life — CrossFit training tracker
 * Step 1: movement progressions (editable stages, tick with date, notes, how-to,
 *         best-reps log with PR badges and chart), kg/lbs toggle (stored in kg).
 * Step 2: lift log (sets × reps × weight, estimated 1RM, PR badges, chart per lift).
 * JSON/CSV export + import, weekly backup reminder.
 * All data lives in this browser (localStorage). No server.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'nextrep.v1';
  const LEGACY_STORAGE_KEY = 'skilltree.v1'; // read once so data saved by earlier builds carries over
  const SCHEMA_VERSION = 7;
  const BACKUP_INTERVAL_DAYS = 7;
  const KG_PER_LB = 0.45359237;

  /* ---------- Storage (falls back to memory if the browser blocks it) ---------- */
  const store = (() => {
    try {
      const t = '__nextrep_test__';
      window.localStorage.setItem(t, '1');
      window.localStorage.removeItem(t);
      return {
        persistent: true,
        get: (k) => window.localStorage.getItem(k),
        set: (k, v) => window.localStorage.setItem(k, v),
      };
    } catch (e) {
      const mem = {};
      return {
        persistent: false,
        get: (k) => (k in mem ? mem[k] : null),
        set: (k, v) => { mem[k] = v; },
      };
    }
  })();

  /* ---------- Helpers ---------- */
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  const pad = (n) => String(n).padStart(2, '0');
  const isoOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const todayISO = () => isoOf(new Date());
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const fmtDate = (iso) => {
    if (!iso) return '';
    const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
    return `${d} ${MONTHS[m - 1]} ${y}`;
  };
  const fmtShort = (iso) => {
    const [, m, d] = iso.slice(0, 10).split('-').map(Number);
    return `${d} ${MONTHS[m - 1]}`;
  };
  const daysBetween = (isoA, isoB) => {
    const a = new Date(isoA.slice(0, 10) + 'T00:00:00');
    const b = new Date(isoB.slice(0, 10) + 'T00:00:00');
    return Math.round((b - a) / 86400000);
  };
  const relDays = (iso) => {
    const n = daysBetween(iso, todayISO());
    return n <= 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`;
  };
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (sel, root = document) => root.querySelector(sel);
  const norm = (s) => String(s || '').trim().toLowerCase();

  /* ---------- Units: stored in kg, shown in kg or lb ---------- */
  // Eight highlight colours: four bright and four deep, in four colour families. Each is offered in Light and in Dark.
  const ACCENTS = [['lime', 'Lime', '#c8f04b', 'lime', 'neon'], ['pink', 'Neon pink', '#ff4fb8', 'pink', 'neon'], ['blue', 'Electric blue', '#4cc9ff', 'blue', 'neon'], ['orange', 'Orange', '#ff9a3c', 'orange', 'neon'],
    ['matcha', 'Matcha', '#47700b', 'lime', 'deep'], ['berry', 'Berry Kiss', '#b81770', 'pink', 'deep'], ['sea', 'Deep Sea', '#06699c', 'blue', 'deep'], ['campfire', 'Campfire', '#a84b08', 'orange', 'deep']];
  // Before all eight were offered, Light stored the family name for its deep shade.
  const DEEP_OF = { lime: 'matcha', pink: 'berry', blue: 'sea', orange: 'campfire' };
  const knownAccent = (key) => ACCENTS.some(([k]) => k === key);
  const REC_KEYS = ['due', 'strength', 'skills', 'none', 'wod']; // the Recommended workouts, in their original order
  const DASH_SECTIONS = { today: 'Today', prs: 'Recent PRs', milestones: 'Progressions' };
  // The buttons in the “This week” card. New features get added to this list.
  const TOOLS = { calculator: ['Calculator', 'Weight calculator', 'calc'], timer: ['Timer', 'WOD timer', 'timer'] };
  // Light and Dark each keep their own colour: lightAccent for Light, accent for Dark.
  const accentKey = () => (document.documentElement.dataset.theme === 'light' ? 'lightAccent' : 'accent');
  const accent = () => ACCENTS.find(([k]) => k === state.settings[accentKey()]) || ACCENTS[accentKey() === 'lightAccent' ? 4 : 0];
  // Light, Dark, or Auto (follows the device). Dark unless chosen otherwise.
  const THEMES = [['light', 'Light'], ['dark', 'Dark'], ['auto', 'Auto']];
  const themeChoice = () => (THEMES.some(([k]) => k === state.settings.theme) ? state.settings.theme : 'dark');
  const deviceLight = window.matchMedia('(prefers-color-scheme: light)');
  const swatchRow = (key, title) => {
    const chosen = knownAccent(state.settings[key]) ? state.settings[key] : key === 'lightAccent' ? 'matcha' : 'lime';
    return `<h3 class="sheet-sub">${title}</h3>
      <div class="swatches" role="group" aria-label="${title}">${ACCENTS.map(([k, name, colour]) => `<button type="button" class="swatch ${k === chosen ? 'on' : ''}" data-accent-pick="${k}" data-accent-for="${key}" aria-pressed="${k === chosen}"><i style="background:${colour}"></i><span>${name}</span></button>`).join('')}</div>`;
  };
  function applyTheme() {
    const t = themeChoice() === 'auto' ? (deviceLight.matches ? 'light' : 'dark') : themeChoice();
    document.documentElement.dataset.theme = t;
    if (!locked) { const a = accent(); document.documentElement.dataset.accent = a[3]; document.documentElement.dataset.fill = a[4]; }
    document.querySelector('meta[name="theme-color"]').content = t === 'light' ? '#f4f5f0' : '#0e100f';
    document.querySelector('meta[name="color-scheme"]').content = t;
  }
  const unit = () => (state.settings.unit === 'lb' ? 'lb' : 'kg');
  const unitLabel = () => (unit() === 'lb' ? 'lbs' : 'kg');
  const kgToDisplay = (kg) => (unit() === 'lb' ? kg / KG_PER_LB : kg);
  const displayToKg = (v) => (unit() === 'lb' ? v * KG_PER_LB : v);
  const round1 = (n) => Math.round(n * 10) / 10;
  const fmtW = (kg) => `${round1(kgToDisplay(kg)).toLocaleString('en', { maximumFractionDigits: 1 })}\u00a0${unitLabel()}`;
  const fmtAdded = (kg) => (kg > 0 ? `\u00a0+${fmtW(kg)}` : '');

  const FEELS = [['easy', 'Easy'], ['right', 'About right'], ['hard', 'Hard']];
  const feelOf = (v) => (FEELS.some(([k]) => k === v) ? v : '');
  const PLAN_LOG = { lifts: 'sessions', skills: 'bestReps', wods: 'results' };
  function normalizePlan(src, out) {
    const p = src.plan || {};
    out.plan = {
      date: String(p.date || ''),
      wod: cleanWod(p.wod),
      // routines and sessions loaded whole: one card each
      groups: (Array.isArray(p.groups) ? p.groups : []).filter((g) => g && g.id).map((g) => { const w = cleanWod(g.wod); return { id: String(g.id), name: String(g.name || 'Session').slice(0, 120), ...(w ? { wod: w } : {}), ...(g.guided ? { guided: true, from: String(g.from || '') } : {}), ...(g.source ? { source: String(g.source) } : {}) }; }),
      items: (Array.isArray(p.items) ? p.items : []).filter((x) => x && PLAN_LOG[x.kind] && x.ref).map((x) => ({
        id: x.id || uid(), kind: x.kind, ref: String(x.ref), sets: Number(x.sets) || null, reps: Number(x.reps) || null,
        movement: String(x.movement || ''), my: String(x.my || ''), logged: String(x.logged || ''),
        ...(x.grp ? { grp: String(x.grp) } : {}), ...(Number(x.pair) > 0 ? { pair: Number(x.pair) } : {}), ...(x.inwod ? { inwod: true } : {}), ...(x.routine ? { routine: true } : {}), ...(Number(x.secs) > 0 ? { secs: Math.min(900, Math.round(Number(x.secs))) } : {}),
        build: !!x.build, start: String(x.start || ''), every: Math.max(0, Math.min(900, Math.round(Number(x.every) || 0))),
        rest: Math.max(0, Math.min(900, Math.round(Number(x.rest) || 0))),
        loads: (Array.isArray(x.loads) ? x.loads : []).map((v) => (Number.isFinite(v) && v >= 0 ? v : null)),
      })),
    };
  }
  // Week Plan: other days, kept by date in the same shape as today's plan, plus an optional note.
  function normalizeWeek(src, out) {
    out.week = {};
    Object.entries(src.week || {}).forEach(([d, v]) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !v) return;
      const t = {}; normalizePlan({ plan: Object.assign({}, v, { date: d }) }, t);
      const { items, groups, wod } = t.plan; const note = String(v.note || '').slice(0, 1000);
      if (items.length || groups.length || wod || note) out.week[d] = { note, items, groups, ...(wod ? { wod } : {}) };
    });
  }
  // A CrossFit-style workout attached to a routine or to today's plan: what to do and how to time it.
  const cleanWod = (w) => {
    if (!w || !['amrap', 'emom', 'time'].includes(w.format)) return null;
    const n = (v, max) => Math.min(max, Math.max(1, Math.round(Number(v) || 1)));
    return { format: w.format, minutes: n(w.minutes, 180), rounds: n(w.rounds, 50), text: String(w.text || '').slice(0, 1000) };
  };
  function normalizeRoutines(src, out) {
    const secs = (v) => Math.max(0, Math.min(900, Math.round(Number(v) || 0)));
    const count = (v, max) => Math.min(max, Math.max(0, Math.round(Number(v) || 0))) || null;
    out.routines = (Array.isArray(src.routines) ? src.routines : []).filter(Boolean).map((r) => ({
      id: r.id || uid(), name: String(r.name || ''), note: String(r.note || ''), lastStarted: String(r.lastStarted || '').slice(0, 10), wod: cleanWod(r.wod),
      items: (Array.isArray(r.items) ? r.items : []).filter((x) => x && PLAN_LOG[x.kind] && x.ref).map((x) => ({
        id: x.id || uid(), kind: x.kind, ref: String(x.ref), name: String(x.name || ''), sets: count(x.sets, 20), reps: count(x.reps, 999),
        movement: String(x.movement || ''), build: !!x.build, every: secs(x.every), rest: secs(x.rest),
        ...(Number(x.kg) > 0 ? { kg: Number(x.kg) } : {}), ...(Number(x.pair) > 0 ? { pair: Number(x.pair) } : {}), ...(x.inwod ? { inwod: true } : {}), ...(secs(x.secs) ? { secs: secs(x.secs) } : {}),
      })),
      ...(r.from ? { from: String(r.from), sig: String(r.sig || '') } : {}), // saved with a star
      ...(['st', 'kb', 'pi'].includes(r.own) ? { own: r.own } : {}), // made on its own tab
    }));
  }

  /* ---------- Data model ----------
   * state = {
   *   version, createdAt, seededKeys: [skill keys already seeded],
   *   settings: { lastExportAt, backupSnoozeUntil, unit: 'kg'|'lb' },
   *   skills: [{
   *     id, key, name, description,
   *     movements: [string]                   // suggestions for the best-reps log
   *     stages: [{ id, group, name, criterion, done, completedAt, notes, howTo }],
   *     bestReps: [{ id, date, movement, reps, sets, addedKg, boxIn, note }],   // reps = the best set; sets = reps of every set, or null for one set; weights always kg, box height always inches
   *     practiceLog: ['YYYY-MM-DD'],          // auto-filled; used by the dashboard
   *     focus: { stageId, drills, weeklyVolume }   // reserved
   *   }]
   * }
   */
  const S = (group, name, criterion) => ({ id: uid(), group, name, criterion, done: false, completedAt: null, notes: '', howTo: '', demo: null });

  /* Looping demo clips (AI-generated, reviewed for technique; stored in videos/ so they work offline).
   * stage.demo: null = use the built-in default for that stage, '' = no clip, or a clip key. */
  const DEMO_CLIPS = {
    strict_pullup: 'Strict pull-up',
    weighted_pullup: 'Weighted strict pull-up',
    kipping_swing: 'Kipping swing',
    kipping_pullup: 'Kipping pull-up',
    low_bar: 'Low-bar transition',
  };
  const DEMO_DEFAULTS = {
    bmu: { 'strict pull-up — 1 rep': 'strict_pullup', 'strict pull-up — 5 reps': 'strict_pullup', 'strict pull-up — 10 reps': 'strict_pullup',
      'kipping pull-up': 'kipping_pullup', 'low-bar transition': 'low_bar' },
    pullup: { 'strict pull-up — 1 rep': 'strict_pullup', 'strict pull-up — 5 reps': 'strict_pullup', 'strict pull-up — 10 reps': 'strict_pullup',
      'kipping swing': 'kipping_swing', 'kipping pull-up — 10 reps': 'kipping_pullup', 'kipping pull-up — 20 reps': 'kipping_pullup', 'weighted strict pull-up': 'weighted_pullup' },
    c2b: { 'kipping pull-up — 10 reps': 'kipping_pullup' },
    t2b: { 'kipping swing': 'kipping_swing' },
  };
  const defaultDemo = (key, name) => ((DEMO_DEFAULTS[key] || {})[String(name || '').trim().toLowerCase()] || '');
  const demoOf = (sk, st) => {
    const k = st.demo === null || st.demo === undefined ? defaultDemo(sk.key, st.name) : st.demo;
    return DEMO_CLIPS[k] ? k : '';
  };
  const HOWTO = window.NEXTREP_HOWTO || { lookup: () => '' };
  const defaultHowTo = (key, name) => (key ? HOWTO.lookup(key, name) : '');

  const SEEDS = {
    bmu: () => ({
      key: 'bmu', name: 'Pull-up → Bar muscle-up', description: 'Strict strength, then kipping, then the transition.',
      movements: ['Bar muscle-up', 'Strict pull-up', 'Chest-to-bar'],
      stages: [
        S('Strict pull-up', 'Strict pull-up — 1 rep', '1 strict rep, dead hang to chin over bar'),
        S('Strict pull-up', 'Strict pull-up — 5 reps', '5 strict reps unbroken'),
        S('Strict pull-up', 'Strict pull-up — 10 reps', '10 strict reps unbroken'),
        S('Kipping', 'Kipping pull-up', '10 unbroken kipping reps'),
        S('Kipping', 'Chest-to-bar', '5 unbroken chest-to-bar reps'),
        S('Kipping', 'High pull-ups to the navel', '3 reps with the bar reaching the navel'),
        S('Transition drills', 'False-grip hang', '30 s false-grip hang'),
        S('Transition drills', 'Low-bar transition', '5 controlled reps on a low bar'),
        S('Transition drills', 'Banded transition', '3 reps with a light band'),
        S('Bar muscle-up', 'First unbroken rep', '1 bar muscle-up'),
        S('Bar muscle-up', 'Sets of 3', '3 unbroken bar muscle-ups'),
        S('Bar muscle-up', 'Sets of 5+', '5+ unbroken bar muscle-ups'),
      ],
    }),
    pullup: () => ({
      key: 'pullup', name: 'Pull-ups', description: 'Strict, kipping, butterfly and weighted.',
      movements: ['Strict pull-up', 'Kipping pull-up', 'Butterfly pull-up', 'Weighted strict pull-up'],
      stages: [
        S('Strict', 'Strict pull-up — 1 rep', '1 strict rep from a dead hang'),
        S('Strict', 'Strict pull-up — 5 reps', '5 strict reps unbroken'),
        S('Strict', 'Strict pull-up — 10 reps', '10 strict reps unbroken'),
        S('Kipping', 'Kipping swing', '10 controlled kip swings'),
        S('Kipping', 'Kipping pull-up — 10 reps', '10 unbroken kipping reps'),
        S('Kipping', 'Kipping pull-up — 20 reps', '20 unbroken kipping reps'),
        S('Butterfly', 'Butterfly pull-up', '10 unbroken butterfly reps'),
        S('Weighted', 'Weighted strict pull-up', '3 strict reps with 10 kg added'),
      ],
    }),
    c2b: () => ({
      key: 'c2b', name: 'Chest-to-bar', description: 'From pull-up strength to big unbroken sets.',
      movements: ['Kipping chest-to-bar', 'Strict chest-to-bar', 'Butterfly chest-to-bar'],
      stages: [
        S('Foundation', 'Kipping pull-up — 10 reps', '10 unbroken kipping pull-ups'),
        S('Foundation', 'Strict chest-to-bar', '1 strict rep, chest touches the bar'),
        S('Kipping', 'First kipping chest-to-bar', '1 rep with chest contact'),
        S('Kipping', 'Chest-to-bar — 5 reps', '5 unbroken reps'),
        S('Kipping', 'Chest-to-bar — 10 reps', '10 unbroken reps'),
        S('Butterfly', 'Butterfly chest-to-bar', '10 unbroken butterfly reps'),
        S('Butterfly', 'Chest-to-bar — 15+ reps', '15+ unbroken reps'),
      ],
    }),
    t2b: () => ({
      key: 't2b', name: 'Toes-to-bar', description: 'Compression and kip timing.',
      movements: ['Kipping toes-to-bar', 'Strict toes-to-bar', 'Hanging knee raise'],
      stages: [
        S('Strict', 'Hanging knee raise', '10 controlled reps, knees to chest'),
        S('Strict', 'Strict toes-to-bar', '1 strict rep, no swing'),
        S('Kipping', 'Kipping swing', '10 controlled kip swings'),
        S('Kipping', 'Kipping toes-to-bar', '1 rep with both toes touching the bar'),
        S('Volume', 'Sets of 5', '5 unbroken toes-to-bar'),
        S('Volume', 'Sets of 10+', '10+ unbroken toes-to-bar'),
      ],
    }),
    hspu: () => ({
      key: 'hspu', name: 'Handstand push-up', description: 'Pressing strength upside down.',
      movements: ['Strict HSPU', 'Kipping HSPU', 'Box pike HSPU', 'Pike push-up', 'Wall walk'],
      stages: [
        S('Foundation', 'Pike push-up', '10 controlled reps'),
        S('Foundation', 'Wall walk', '3 wall walks, nose to wall'),
        S('Foundation', 'Box pike HSPU', '5 reps, head to floor'),
        S('Wall HSPU', 'Wall HSPU — partial range', '3 reps to an ab-mat stack'),
        S('Wall HSPU', 'Wall HSPU — full range', '1 strict rep, head to floor'),
        S('Wall HSPU', 'Kipping HSPU', '3 unbroken kipping reps'),
        S('Volume', 'Sets of 5+', '5+ unbroken HSPU'),
      ],
    }),
    du: () => ({
      key: 'du', name: 'Double-unders', description: 'Rhythm, then consistency.',
      movements: ['Double-unders unbroken', 'Single-unders unbroken'],
      stages: [
        S('Rhythm', 'Single-under rhythm', '60 s of single-unders without a trip'),
        S('Rhythm', 'Power jumps', '20 high jumps with fast wrists'),
        S('First reps', 'First double-under', '1 double-under'),
        S('Unbroken', '10 in a row', '10 unbroken double-unders'),
        S('Unbroken', '25 in a row', '25 unbroken double-unders'),
        S('Unbroken', '50 in a row', '50 unbroken double-unders'),
        S('Unbroken', '100 unbroken', '100 unbroken double-unders'),
      ],
    }),
    rmu: () => ({
      key: 'rmu', name: 'Ring muscle-up', description: 'Strict pull and dip strength, then the turnover above the rings.',
      movements: ['Ring muscle-up', 'Strict ring muscle-up', 'False-grip ring pull-up', 'Strict ring dip'],
      stages: [
        S('Foundation', 'False-grip ring hang', '20 s hang with the wrists over the rings'),
        S('Foundation', 'False-grip ring row', '8 reps, rings to the chest, grip kept'),
        S('Foundation', 'False-grip ring pull-up', '3 strict reps, rings to the chest'),
        S('Transition', 'Low-ring transition', '5 controlled reps, feet on the floor'),
        S('Transition', 'Banded ring muscle-up', '3 reps with a light band'),
        S('Ring muscle-up', 'First ring muscle-up', '1 rep, hang to locked-out support'),
        S('Ring muscle-up', 'Sets of 3', '3 unbroken ring muscle-ups'),
      ],
    }),
    ringdip: () => ({
      key: 'ringdip', name: 'Ring dip', description: 'Steady support first, then full-depth pressing on the rings.',
      movements: ['Strict ring dip', 'Bar dip', 'Kipping ring dip', 'Weighted ring dip'],
      stages: [
        S('Foundation', 'Ring support hold', '30 s, arms locked, rings still'),
        S('Foundation', 'Box or bench dip', '10 reps, upper arms parallel to the floor'),
        S('Foundation', 'Bar dip', '5 strict reps, shoulders below elbows'),
        S('Ring dip', 'Assisted ring dip', '5 reps with a band or feet on the floor'),
        S('Ring dip', 'First strict ring dip', '1 rep, full depth to lockout'),
        S('Volume', 'Sets of 5', '5 unbroken strict ring dips'),
        S('Volume', 'Sets of 10+', '10+ unbroken ring dips'),
      ],
    }),
    hswalk: () => ({
      key: 'hswalk', name: 'Handstand walk', description: 'A solid handstand first, then shifting weight and stepping.',
      movements: ['Handstand walk (steps)', 'Handstand shoulder taps', 'Handstand shrugs'],
      stages: [
        S('Foundation', 'Wall-facing handstand hold', '30 s, belly to the wall'),
        S('Foundation', 'Handstand shoulder taps', '10 taps, wall-facing'),
        S('Balance', 'Freestanding handstand', '5 s hold without the wall'),
        S('Walking', 'First steps', '4 controlled hand steps'),
        S('Walking', 'Walk 5 m', '5 m (about 16 ft) unbroken'),
        S('Walking', 'Walk 15 m', '15 m (about 50 ft) unbroken'),
      ],
    }),
    pistol: () => ({
      key: 'pistol', name: 'Pistol squat', description: 'Single-leg strength, balance and ankle mobility.',
      movements: ['Alternating pistols', 'Pistol, left leg', 'Pistol, right leg', 'Box pistol'],
      stages: [
        S('Foundation', 'Single-leg squat to a high box', '5 each leg, box at about knee height'),
        S('Foundation', 'Single-leg squat to a low box', '5 each leg, 30–40 cm (12–16 in) box'),
        S('Full depth', 'Counterbalance pistol', '3 each leg, holding a light weight'),
        S('Full depth', 'First pistol — each leg', '1 bodyweight rep on each leg'),
        S('Volume', '10 alternating', '10 unbroken reps, switching legs'),
        S('Volume', '20 alternating', '20+ unbroken reps, switching legs'),
      ],
    }),
    rope: () => ({
      key: 'rope', name: 'Rope climb', description: 'Foot lock first, so the legs do most of the work.',
      movements: ['Rope climb', 'Legless rope climb', 'Rope pull-to-stand'],
      stages: [
        S('Foundation', 'Rope pull-to-stand', '5 reps, lying to standing and back'),
        S('Foundation', 'Foot lock hold', '10 s hanging with a secure lock'),
        S('Climbing', 'Half climb', 'Climb to about 2.5 m (8 ft) and back down'),
        S('Climbing', 'Full climb', '1 climb to 4.5 m (15 ft)'),
        S('Climbing', '3 climbs', '3 full climbs, up to 60 s rest between'),
        S('Advanced', 'Legless rope climb', '1 climb to 4.5 m (15 ft), arms only'),
      ],
    }),
    pushup: () => ({
      key: 'pushup', name: 'Push-up', description: 'A strict, full-range base for all pressing.',
      movements: ['Push-up', 'Hand-release push-up', 'Ring push-up', 'Elevated push-up'],
      stages: [
        S('Foundation', 'Elevated push-up', '10 reps, hands on a box'),
        S('Strict', 'First strict push-up', '1 rep, chest to the floor'),
        S('Strict', 'Push-up — 10 reps', '10 unbroken strict reps'),
        S('Strict', 'Push-up — 20+ reps', '20+ unbroken strict reps'),
        S('Rings', 'Ring push-up', '5 reps, rings close to the floor'),
      ],
    }),
    wallwalk: () => ({
      key: 'wallwalk', name: 'Wall walk', description: 'From the floor to a handstand against the wall, and back under control.',
      movements: ['Wall walk', 'Partial wall walk', 'Inchworm'],
      stages: [
        S('Foundation', 'Inchworm', '5 reps with a push-up'),
        S('Foundation', 'Plank shoulder taps', '20 taps with still hips'),
        S('Wall walk', 'Partial wall walk', '3 reps, body at about 45 degrees'),
        S('Wall walk', 'Chest-to-wall hold', '20 s with hands close to the wall'),
        S('Wall walk', 'First full wall walk', '1 rep, floor to wall and back'),
        S('Volume', 'Competition standard — 3 reps', '3 reps using tape lines'),
        S('Volume', 'Sets of 5', '5 wall walks in a row'),
      ],
    }),
  };
  const SEED_ORDER = ['bmu', 'pullup', 'c2b', 't2b', 'hspu', 'du', 'rmu', 'ringdip', 'hswalk', 'pistol', 'rope', 'pushup', 'wallwalk'];

  const blankSkill = (over) => Object.assign({
    id: uid(), key: '', name: 'New skill', description: '', movements: [], stages: [],
    bestReps: [], practiceLog: [], focus: { stageId: null, drills: [], weeklyVolume: '' },
  }, over || {});
  const seedSkill = (key) => {
    const sk = blankSkill(SEEDS[key]());
    sk.stages.forEach((st) => { st.howTo = defaultHowTo(key, st.name); });
    return sk;
  };

  /* ---------- Lift log: model + derived ---------- */
  const LIFT_SEEDS = [
    ['squat', 'Back squat'], ['fsquat', 'Front squat'], ['ohsquat', 'Overhead squat'], ['deadlift', 'Deadlift'],
    ['bench', 'Bench press'], ['dbbench', 'Dumbbell bench press'],
    ['ohp', 'Strict overhead press'], ['pushpress', 'Push press'], ['dbohp', 'Dumbbell overhead press'],
    ['clean', 'Squat clean'], ['pclean', 'Power clean'], ['hpclean', 'Hang power clean'], ['cj', 'Clean and jerk'],
    ['snatch', 'Snatch'], ['psnatch', 'Power snatch'], ['curl', 'Barbell curl'], ['dbcurl', 'Dumbbell curl'],
  ];
  const PER_HAND_KEYS = ['dbbench', 'dbohp', 'dbcurl'];
  // Names used before schema 7. Untouched ones are renamed once; old CSV files still match.
  const OLD_LIFT_NAMES = { ohp: 'Overhead press', clean: 'Clean' };
  const LIFT_ORDER = LIFT_SEEDS.map((x) => x[0]);
  // Starting-suggestion bodyweight multiples for the built-in lifts (editable per lift).
  const RATIO_DEFAULTS = { squat: 1.5, deadlift: 2, bench: 1.25, ohp: 0.75, clean: 1.25, snatch: 1 };
  const blankLift = (over) => Object.assign({ id: uid(), key: '', name: 'New lift', notes: '', sessions: [], ratioTarget: null, perHand: false, howTo: null, muscles: null }, over || {});
  const seedLift = (key) => blankLift({ key, name: LIFT_SEEDS.find((x) => x[0] === key)[1], ratioTarget: RATIO_DEFAULTS[key] ?? null, perHand: PER_HAND_KEYS.includes(key) });
  const GUIDE = window.NEXTREP_LIFTGUIDE || { MUSCLES: {}, get: () => null, muscles: () => ({ primary: [], secondary: [] }), about: () => '' };
  const cleanMuscles = (m) => {
    if (!m || typeof m !== 'object') return null;
    const known = (a) => [...new Set((Array.isArray(a) ? a : []).filter((x) => typeof x === 'string' && Object.prototype.hasOwnProperty.call(GUIDE.MUSCLES, x)))];
    const primary = known(m.primary); return { primary, secondary: known(m.secondary).filter((x) => !primary.includes(x)) };
  };
  const handTxt = (l) => (l.perHand ? ' per hand' : '');
  const EPS = 0.01;

  // Estimated 1RM (Epley). A single is its own 1RM.
  const e1rm = (kg, reps) => (reps <= 1 || reps > 12 ? kg : kg * (1 + reps / 30)); // long sets overstate a one-rep max
  const sessionE1 = (s) => Math.max(0, ...s.sets.map((x) => e1rm(x.kg, x.reps)));
  const sessionTop = (s) => Math.max(0, ...s.sets.map((x) => x.kg));

  function normalizeLifts(src, out) {
    out.seededLiftKeys = Array.isArray(src.seededLiftKeys) ? src.seededLiftKeys.slice() : [];
    out.lifts = (Array.isArray(src.lifts) ? src.lifts : []).map((l) => ({
      id: l.id || uid(),
      key: String(l.key || ''),
      name: String(l.name || 'Untitled lift'),
      notes: String(l.notes || ''),
      ...(l.tip ? { tip: String(l.tip) } : {}),
      perHand: !!l.perHand, // weights are for one dumbbell
      ...(l.machine ? { machine: true } : {}), // shown under Machines instead of Lifts; absent on ordinary lifts
      howTo: typeof l.howTo === 'string' ? l.howTo : null, // null = use the default from liftguide.js
      muscles: cleanMuscles(l.muscles), // { primary: [], secondary: [] }; null = use the default
      // Missing field (older data) gets the suggested default; a removed target (null) stays removed.
      ratioTarget: l.ratioTarget === undefined ? (RATIO_DEFAULTS[l.key] ?? null) : (Number(l.ratioTarget) > 0 ? Math.min(5, Number(l.ratioTarget)) : null),
      sessions: (Array.isArray(l.sessions) ? l.sessions : []).map((s) => ({
        id: s.id || uid(),
        date: String(s.date || todayISO()).slice(0, 10),
        note: String(s.note || ''),
        feel: feelOf(s.feel),
        ...(s.routine ? { routine: true } : {}), 
        sets: (Array.isArray(s.sets) ? s.sets : []).map((x) => ({
          reps: Math.max(0, Math.round(Number(x.reps) || 0)),
          kg: Math.max(0, Number(x.kg) || 0),
        })).filter((x) => x.reps > 0),
      })).filter((s) => s.sets.length),
    }));
    out.lifts.forEach((l) => { if (l.key && !out.seededLiftKeys.includes(l.key)) out.seededLiftKeys.push(l.key); });
    const named = (n) => out.lifts.find((l) => norm(l.name) === norm(n));
    if (!(Number(src.version) >= 7)) Object.entries(OLD_LIFT_NAMES).forEach(([key, old]) => {
      const l = out.lifts.find((x) => x.key === key && x.name === old); const now = seedLift(key).name;
      if (l && !named(now)) l.name = now;
    });
    LIFT_ORDER.forEach((key, i) => {
      if (out.seededLiftKeys.includes(key)) return;
      out.seededLiftKeys.push(key);
      const fresh = seedLift(key); const own = named(fresh.name);
      if (own) { if (!own.key) own.key = key; return; } // already added by hand: keep it, just give it the figure
      const before = LIFT_ORDER.slice(0, i).reverse().map((k) => out.lifts.findIndex((l) => l.key === k)).find((n) => n >= 0);
      out.lifts.splice(before === undefined ? out.lifts.length : before + 1, 0, fresh); // next to its relatives
    });
  }

  // Sessions in date order, each tagged with PR info:
  //  status 'first' | 'pr' (best estimated 1RM so far) | 'none'
  //  repPRs: rep counts where this session beat the heaviest earlier set at that exact rep count.
  function rankedSessions(lift) {
    const list = lift.sessions.map((s, i) => ({ s, i }))
      .sort((a, b) => a.s.date.localeCompare(b.s.date) || a.i - b.i);
    let bestE1 = 0; let any = false;
    const bestAt = {};
    return list.map(({ s }) => {
      const e1 = sessionE1(s);
      const status = !any ? 'first' : (e1 > bestE1 + EPS ? 'pr' : 'none');
      const topAt = {};
      s.sets.forEach((x) => { topAt[x.reps] = Math.max(topAt[x.reps] || 0, x.kg); });
      const repPRs = any ? Object.keys(topAt).map(Number)
        .filter((r) => bestAt[r] !== undefined && topAt[r] > bestAt[r] + EPS).sort((a, b) => a - b) : [];
      Object.keys(topAt).forEach((r) => { bestAt[r] = Math.max(bestAt[r] || 0, topAt[r]); });
      bestE1 = Math.max(bestE1, e1); any = true;
      return { ...s, e1, top: sessionTop(s), status, repPRs };
    });
  }
  // Heaviest actual weight at each rep count.
  function repMaxes(lift) {
    const m = {};
    lift.sessions.forEach((s) => s.sets.forEach((x) => {
      if (!m[x.reps] || x.kg > m[x.reps].kg) m[x.reps] = { kg: x.kg, date: s.date };
    }));
    return Object.keys(m).map(Number).sort((a, b) => a - b).map((r) => ({ reps: r, ...m[r] }));
  }
  const bestE1Of = (lift) => {
    let best = null;
    lift.sessions.forEach((s) => { const e = sessionE1(s); if (!best || e > best.e1) best = { e1: e, date: s.date }; });
    return best;
  };
  const lastSession = (lift) => lift.sessions.reduce((a, s) => (!a || s.date >= a.date ? s : a), null);
  const recentLiftPR = (lift) => {
    const prs = rankedSessions(lift).filter((e) => e.status === 'pr' || e.repPRs.length);
    const last = prs[prs.length - 1];
    return last && daysBetween(last.date, todayISO()) <= 14 ? last : null;
  };
  const fmtNum = (kg) => round1(kgToDisplay(kg)).toLocaleString('en', { maximumFractionDigits: 1 });
  // "3 × 5 @ 100 kg, 1 × 3 @ 110 kg" (sets × reps), grouping identical consecutive sets.
  function fmtSets(sets) {
    const groups = [];
    sets.forEach((x) => {
      const g = groups[groups.length - 1];
      if (g && g.reps === x.reps && Math.abs(g.kg - x.kg) < EPS) g.n++;
      else groups.push({ n: 1, reps: x.reps, kg: x.kg });
    });
    return groups.map((g) => `${g.n}\u00a0×\u00a0${g.reps} @\u00a0${fmtW(g.kg)}`).join(', ');
  }

  /* ---------- Benchmark WODs: model + derived ----------
   * wods: [{ id, key, name, type: 'time'|'rounds'|'reps'|'load', workout, notes,
   *   roundReps,                      // reps in one full round ('rounds' only), lets part-rounds count
   *   rxKg: [kg, ...], rxLabel,       // prescribed weights, stored in kg
   *   target,                         // seconds | rounds | reps | kg, or null
   *   results: [{ id, date, seconds, rounds, reps, kg, rx, note }] }]
   * kg on a result is the score for 'load', otherwise the weight used (optional). */
  const WOD_TYPES = [['time', 'Time (faster is better)'], ['rounds', 'Rounds + reps (AMRAP)'], ['reps', 'Total reps'], ['load', 'Heaviest weight']];
  const blankWod = (over) => Object.assign({ id: uid(), key: '', name: 'New workout', type: 'time', workout: '', notes: '', roundReps: null, rxKg: [], rxLabel: '', target: null, results: [] }, over || {});
  const WOD_SEEDS = {
    fran: () => blankWod({ key: 'fran', name: 'Fran', workout: '21-15-9 reps for time of:\nThrusters\nPull-ups', rxKg: [95 * KG_PER_LB, 65 * KG_PER_LB], rxLabel: 'Thrusters' }),
    cindy: () => blankWod({ key: 'cindy', name: 'Cindy', type: 'rounds', roundReps: 30, workout: 'As many rounds and reps as possible in 20 minutes of:\n5 pull-ups\n10 push-ups\n15 air squats' }),
    murph: () => blankWod({ key: 'murph', name: 'Murph', workout: 'For time:\n1-mile run\n100 pull-ups\n200 push-ups\n300 air squats\n1-mile run\nPartition the pull-ups, push-ups and squats as needed. If you have a vest, wear it.', rxKg: [20 * KG_PER_LB, 14 * KG_PER_LB], rxLabel: 'Vest' }),
    daniel: () => blankWod({ key: 'daniel', name: 'Daniel', workout: 'For time:\n50 pull-ups\n400-meter run\n21 thrusters\n800-meter run\n21 thrusters\n400-meter run\n50 pull-ups', rxKg: [95 * KG_PER_LB, 65 * KG_PER_LB], rxLabel: 'Thrusters' }),
  };
  const WOD_ORDER = Object.keys(WOD_SEEDS);
  const wholeNum = (v) => Math.max(0, Math.round(Number(v) || 0));
  // The one number a result is judged by. Lower is better for 'time', higher for the rest.
  const wodMetric = (w, x) => (w.type === 'time' ? x.seconds : w.type === 'rounds' ? x.rounds + x.reps / (w.roundReps || 10000) : w.type === 'reps' ? x.reps : x.kg);
  const wodBeats = (w, a, b) => (w.type === 'time' ? wodMetric(w, a) < wodMetric(w, b) : wodMetric(w, a) > wodMetric(w, b) + (w.type === 'load' ? 0.01 : 1e-9));
  const wodValid = (w, x) => (w.type === 'load' ? x.kg > 0 : wodMetric(w, x) > 0);

  function normalizeWods(src, out) {
    out.seededWodKeys = Array.isArray(src.seededWodKeys) ? src.seededWodKeys.slice() : [];
    out.wods = (Array.isArray(src.wods) ? src.wods : []).map((w) => {
      const o = blankWod({
        id: w.id || uid(), key: String(w.key || ''), name: String(w.name || 'Untitled workout'),
        type: WOD_TYPES.some(([k]) => k === w.type) ? w.type : 'time',
        workout: String(w.workout || ''), notes: String(w.notes || ''), roundReps: wholeNum(w.roundReps) || null,
        rxKg: (Array.isArray(w.rxKg) ? w.rxKg : []).map((k) => posNum(k, 1000)).filter((k) => k !== null).slice(0, 2),
        rxLabel: String(w.rxLabel || ''), target: posNum(w.target, 1e6),
      });
      if (w.tip) o.tip = String(w.tip);
      o.results = (Array.isArray(w.results) ? w.results : []).map((x) => ({
        id: x.id || uid(), date: String(x.date || todayISO()).slice(0, 10), seconds: wholeNum(x.seconds), rounds: wholeNum(x.rounds),
        reps: wholeNum(x.reps), kg: posNum(x.kg, 1000), rx: x.rx !== false, note: String(x.note || ''), feel: feelOf(x.feel), ...(x.routine ? { routine: true } : {}), ...(Number(x.secs) > 0 ? { secs: Math.min(900, Math.round(Number(x.secs))) } : {}),
      })).filter((x) => wodValid(o, x));
      return o;
    });
    out.wods.forEach((w) => { if (w.key && !out.seededWodKeys.includes(w.key)) out.seededWodKeys.push(w.key); });
    WOD_ORDER.forEach((key) => {
      if (out.seededWodKeys.includes(key)) return;
      out.seededWodKeys.push(key);
      const fresh = WOD_SEEDS[key](); const own = out.wods.find((w) => norm(w.name) === norm(fresh.name));
      if (own) { if (!own.key) own.key = key; } else out.wods.push(fresh);
    });
  }

  // Results in date order with PR status. Rx and scaled results are only compared with their own kind.
  function rankedResults(w) {
    const best = {};
    return w.results.map((x, i) => ({ x, i })).sort((a, b) => a.x.date.localeCompare(b.x.date) || a.i - b.i).map(({ x }) => {
      const k = x.rx ? 'rx' : 'sc';
      const status = !best[k] ? 'first' : wodBeats(w, x, best[k]) ? 'pr' : 'none';
      if (status !== 'none') best[k] = x;
      return { ...x, status };
    });
  }
  const bestResult = (w, rx) => w.results.filter((x) => x.rx === rx).reduce((b, x) => (!b || wodBeats(w, x, b) ? x : b), null);
  const mainBest = (w) => bestResult(w, true) || bestResult(w, false); // Rx best leads; scaled only until there is one
  const recentWodPR = (w) => {
    const b = mainBest(w); // flag PRs of the kind shown as the best (Rx or scaled)
    const prs = rankedResults(w).filter((e) => e.status === 'pr' && e.rx === b.rx); const last = prs[prs.length - 1];
    return last && daysBetween(last.date, todayISO()) <= 14 ? last : null;
  };
  const fmtTime = (sec) => {
    const t = Math.round(sec), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), x = pad(t % 60);
    return h ? `${h}:${pad(m)}:${x}` : `${m}:${x}`;
  };
  const fmtScore = (w, x, long) => (w.type === 'time' ? fmtTime(x.seconds)
    : w.type === 'rounds' ? (long ? `${x.rounds} round${x.rounds === 1 ? '' : 's'}${x.reps ? ` + ${x.reps} rep${x.reps === 1 ? '' : 's'}` : ''}` : `${x.rounds}${x.reps ? '+' + x.reps : ''}`)
      : w.type === 'reps' ? `${x.reps} rep${x.reps === 1 ? '' : 's'}` : fmtW(x.kg));
  const fmtTarget = (w) => (w.type === 'time' ? fmtTime(w.target) : w.type === 'load' ? fmtW(w.target) : `${w.target} ${w.type}`);
  function wodPct(w) {
    const b = mainBest(w); if (!b || !w.target) return null;
    const f = w.type === 'time' ? w.target / wodMetric(w, b) : wodMetric(w, b) / w.target;
    return f >= 1 - 1e-9 ? 100 : Math.floor(f * 100);
  }

  // Common gym machines, put on the Machines tab once. Removed or deleted ones stay gone.
  const machineList = () => (window.NEXTREP_LIBRARY || {}).MACHINES || [];
  const seedMachine = ([key, name]) => blankLift({ key, name, machine: true });
  function addMachines(src, out) {
    out.seededMachineKeys = Array.isArray(src.seededMachineKeys) ? src.seededMachineKeys.slice() : [];
    machineList().forEach((m) => {
      const [key, name] = m;
      if (out.seededMachineKeys.includes(key)) return;
      out.seededMachineKeys.push(key);
      // Already there under this key or name: leave it exactly where the user has it.
      if (!out.lifts.some((l) => l.key === key || norm(l.name) === norm(name))) out.lifts.push(seedMachine(m));
    });
  }

  // Exercises that log a box height, in inches. null = not recorded.
  // The settings checkboxes (sk.logBox, sk.lowerBox) override these lists.
  const BOX_KEYS = ['boxjump', 'boxjumpover', 'bbjo', 'stepup', 'declinepu', 'pikepu', 'pistol'];
  const LOWER_KEYS = ['pistol', 'airsquat', 'pushup']; // a lower box is harder: squatting to it, or hands on it
  const BOX_SIZES = [20, 24, 30];
  const usesBox = (sk) => (typeof sk.logBox === 'boolean' ? sk.logBox : BOX_KEYS.includes(sk.key));
  const lowerBox = (sk) => (typeof sk.lowerBox === 'boolean' ? sk.lowerBox : LOWER_KEYS.includes(sk.key));
  function boxNum(v) { const n = Math.round(Number(v) * 10) / 10; return n > 0 && n <= 80 ? n : null; }
  // Reps of every set. One set needs no list: null.
  const cleanSets = (v) => { const a = (Array.isArray(v) ? v : []).map((n) => Math.round(Number(n))).filter((n) => n > 0).slice(0, 20); return a.length > 1 ? a : null; };
  const setsOf = (r) => r.sets || [r.reps];
  // Movements named "Plank hold (seconds)" count seconds, not reps.
  const unitOf = (movement) => (/\(([a-z]+)\)\s*$/i.exec(movement || '') || [])[1] || '';
  // Cardio intervals: splits alternate interval, rest, interval… (seconds); dist is metres per interval.
  const cleanInts = (v) => {
    const splits = v && Array.isArray(v.splits) ? v.splits.map((n) => Math.max(0, Math.round(Number(n)) || 0)).slice(0, 199) : [];
    return splits.length > 1 ? { dist: Math.max(0, Math.round(Number(v.dist)) || 0), splits } : null;
  };
  const intCount = (x) => Math.ceil(x.splits.length / 2);
  const intAvg = (x) => Math.round(x.splits.filter((n, i) => i % 2 === 0).reduce((a, n) => a + n, 0) / intCount(x));
  const intLine = (x, dist) => `${x.dist ? `${intCount(x)} × ${dist(x.dist)}` : `${intCount(x)} interval${intCount(x) === 1 ? '' : 's'}`}, average ${clock(intAvg(x))}`;
  const splitName = (i) => `${i % 2 ? 'Rest' : 'Interval'} ${Math.floor(i / 2) + 1}`;
  // "1:32", "1.32" (number pad) or "45" seconds; NaN if it isn't a time.
  const parseSplit = (v) => { const m = /^\s*(?:(\d{0,3})[:.,](\d{1,2})|(\d{1,4}))\s*$/.exec(v); return !m ? NaN : m[3] !== undefined ? Number(m[3]) : Number(m[1] || 0) * 60 + Number(m[2]); };
  // "3 × 10 reps", "10, 8, 6 reps" or "12 reps", without the added weight.
  function fmtWork(r) {
    if (r.ints) return intLine(r.ints, fmtDist);
    if (r.secs) return r.metres ? `${fmtDist(r.metres)} in ${clock(r.secs)}` : clock(r.secs);
    const a = setsOf(r); const same = a.every((n) => n === a[0]); const unit = unitOf(r.movement) || (a.length === 1 && a[0] === 1 ? 'rep' : 'reps');
    return `${a.length === 1 ? a[0] : same ? `${a.length} × ${a[0]}` : a.join(', ')} ${unit}`;
  }
  const fmtExtra = (r) => fmtAdded(r.addedKg) + (r.boxIn ? ` · ${r.boxIn}\u00a0in box` : '');
  const repKey = (r) => `${norm(r.movement)}|${r.boxIn || ''}`; // bests are kept per movement and box height

  // Body Exercises: skills that live on their own tab. The library decides, unless the user has moved one.
  const bodyKeys = () => (window.NEXTREP_LIBRARY || {}).BODYWEIGHT || [];
  const cardioKeys = () => (window.NEXTREP_LIBRARY || {}).CARDIO || [];
  // Stretches are simple like body exercises, on a tab of their own.
  const stretchKeys = () => (window.NEXTREP_LIBRARY || {}).STRETCHES || [];
  const isStretch = (sk) => (typeof sk.stretch === 'boolean' ? sk.stretch : stretchKeys().includes(sk.key));
  const isPilates = (sk) => !isStretch(sk) && (typeof sk.pilates === 'boolean' ? sk.pilates : sk.bodyweight !== false && ((window.NEXTREP_LIBRARY || {}).PILATES || []).includes(sk.key));
  const isBodySkill = (sk) => isStretch(sk) || isPilates(sk) || (typeof sk.bodyweight === 'boolean' ? sk.bodyweight : bodyKeys().includes(sk.key) || cardioKeys().includes(sk.key));
  const tabOfSkill = (sk) => (isStretch(sk) ? 'stretches' : isPilates(sk) ? 'pilates' : isBodySkill(sk) ? 'bodyweight' : 'skills');
  const SKILL_TABS = { skills: 'Skills', bodyweight: 'Body Exercises', stretches: 'Stretches', pilates: 'Pilates Studio' };
  const inPilates = (x) => ((window.NEXTREP_LIBRARY || {}).PILATES || []).includes(x.key);
  const gearOk = (x, g) => g === 'all' || (g === 'pilates' ? inPilates(x) : g === 'needs' ? needsGear(x) : bodyKeys().includes(x.key) && !needsGear(x));
  const needsGear = (x) => ((window.NEXTREP_LIBRARY || {}).EQUIPMENT || []).includes(x.key);
  // The common ones are put on the tab once. Removed or deleted ones stay gone.
  function addBodyExercises(src, out) {
    out.seededBodyKeys = Array.isArray(src.seededBodyKeys) ? src.seededBodyKeys.slice() : [];
    ((window.NEXTREP_LIBRARY || {}).SKILLS || []).forEach(([key, name, , also, description, movements, stages, howTo]) => {
      if (!(bodyKeys().includes(key) || stretchKeys().includes(key)) || out.seededBodyKeys.includes(key)) return;
      out.seededBodyKeys.push(key);
      const names = [name, ...also].map(norm);
      const own = out.skills.find((x) => x.key === key || names.includes(norm(x.name)));
      if (own) { if (typeof own.bodyweight !== 'boolean' && !stretchKeys().includes(key)) own.bodyweight = true; return; } // keep the user's own version
      out.skills.push(blankSkill({ key, name, description, movements: movements.slice(), stages: stages.map(([g, n, c]) => Object.assign(S(g, n, c), { howTo })) }));
    });
  }

  function freshState() {
    const st = {
      version: SCHEMA_VERSION,
      createdAt: new Date().toISOString(),
      seededKeys: SEED_ORDER.slice(),
      seededLiftKeys: LIFT_ORDER.slice(),
      seededWodKeys: WOD_ORDER.slice(),
      settings: { lastExportAt: null, backupSnoozeUntil: null, unit: 'kg', view: 'home', accent: 'lime', lightAccent: 'matcha', colours: 2 },
      skills: SEED_ORDER.map(seedSkill),
      seededMachineKeys: machineList().map((m) => m[0]),
      lifts: LIFT_ORDER.map(seedLift).concat(machineList().map(seedMachine)),
      wods: WOD_ORDER.map((k) => WOD_SEEDS[k]()),
      body: { entries: [], strengthLift: 'total' },
      plan: { date: '', items: [] },
      week: {},
      routines: [],
      removed: { skills: [], lifts: [], wods: [] },
    };
    addBodyExercises({}, st);
    return st;
  }

  // Fill in missing fields, migrate older data, and add new built-in skills once.
  function normalize(st) {
    const src = Object.assign({}, st || {});
    // Items removed from the lists keep their history. Tidy them with the rest, then set them aside again.
    const gone = new Set();
    ['skills', 'lifts', 'wods'].forEach((k) => {
      const list = (src.removed && Array.isArray(src.removed[k]) ? src.removed[k] : []).filter(Boolean)
        .map((x) => Object.assign({}, x, { id: x.id || uid() }));
      list.forEach((x) => gone.add(x.id));
      if (list.length) src[k] = (Array.isArray(src[k]) ? src[k] : []).concat(list);
    });
    const out = {
      version: SCHEMA_VERSION,
      createdAt: src.createdAt || new Date().toISOString(),
      seededKeys: Array.isArray(src.seededKeys) ? src.seededKeys.slice() : [],
      settings: Object.assign({ lastExportAt: null, backupSnoozeUntil: null, unit: 'kg', view: 'home' }, src.settings || {}),
      skills: [],
    };
    if (out.settings.unit !== 'lb') out.settings.unit = 'kg';
    // The name became a slogan: a saying chosen as the background moves over, and a typed name becomes the Custom slogan.
    if (out.settings.slogan === undefined) {
      const said = ['noeasy', 'earnit', 'onemore', 'goforit'].includes(out.settings.banner) ? out.settings.banner : '';
      const name = String(out.settings.myName || '').trim();
      out.settings.sloganText = name;
      out.settings.slogan = said || (name ? 'custom' : '');
      if (said) out.settings.banner = '';
    }
    delete out.settings.myName; delete out.settings.nameFont;
    if (!knownAccent(out.settings.accent)) out.settings.accent = 'lime';
    if (out.settings.colours !== 2) {
      // Keep the Light colour looking the same as before (and before Light had its own, follow Dark's family).
      const l = out.settings.lightAccent || out.settings.accent;
      out.settings.lightAccent = DEEP_OF[l] || l;
      out.settings.colours = 2;
    }
    if (!knownAccent(out.settings.lightAccent)) out.settings.lightAccent = 'matcha';
    if (out.settings.ratioBasis !== 'single') out.settings.ratioBasis = 'e1';
    if (!['home', 'routines', 'skills', 'bodyweight', 'stretches', 'pilates', 'lifts', 'machines', 'body', 'ratios', 'wods', 'plan'].includes(out.settings.view)) out.settings.view = 'home';
    out.settings.tabOrder = tabOrder(out.settings.tabOrder);
    out.settings.dashOrder = dashOrder(out.settings.dashOrder);
    out.settings.recOrder = recOrder(out.settings.recOrder);
    out.settings.toolOrder = toolOrder(out.settings.toolOrder);
    delete out.settings.weightUnit;
    out.settings.favs = (Array.isArray(out.settings.favs) ? out.settings.favs : []).filter((f, i, a) => typeof f === 'string' && a.indexOf(f) === i);

    out.skills = (Array.isArray(src.skills) ? src.skills : []).map((sk) => {
      let key = sk.key || '';
      if (!key && norm(sk.name) === norm('Pull-up → Bar muscle-up')) key = 'bmu'; // v1 skill
      return {
        id: sk.id || uid(),
        key,
        name: String(sk.name || 'Untitled skill'),
        ...(typeof sk.bodyweight === 'boolean' ? { bodyweight: sk.bodyweight } : {}), // which tab the user chose; absent = the library decides
        ...(typeof sk.stretch === 'boolean' ? { stretch: sk.stretch } : {}),
        ...(typeof sk.pilates === 'boolean' ? { pilates: sk.pilates } : {}),
        ...(typeof sk.logBox === 'boolean' ? { logBox: sk.logBox } : {}),
        ...(typeof sk.lowerBox === 'boolean' ? { lowerBox: sk.lowerBox } : {}),
        description: String(sk.description || ''),
        ...(sk.tip ? { tip: String(sk.tip) } : {}),
        movements: Array.isArray(sk.movements) ? sk.movements.map(String)
          : (SEEDS[key] ? SEEDS[key]().movements : []),
        stages: (Array.isArray(sk.stages) ? sk.stages : []).map((s) => ({
          id: s.id || uid(),
          group: String(s.group || ''),
          name: String(s.name || 'Untitled stage'),
          criterion: String(s.criterion || ''),
          done: !!s.done,
          completedAt: s.done ? String(s.completedAt || todayISO()).slice(0, 10) : null,
          notes: String(s.notes || ''),
          // Missing field (older data) gets the default; an emptied field stays empty.
          howTo: typeof s.howTo === 'string' ? s.howTo : defaultHowTo(key, s.name),
          demo: typeof s.demo === 'string' ? s.demo : null,
        })),
        bestReps: (Array.isArray(sk.bestReps) ? sk.bestReps : []).map((r) => ({ r, sets: cleanSets(r.sets) })).map(({ r, sets }) => ({
          id: r.id || uid(),
          date: String(r.date || todayISO()).slice(0, 10),
          movement: String(r.movement || sk.name || ''),
          reps: sets ? Math.max(...sets) : Math.max(0, Math.round(Number(r.reps) || 0)),
          sets,
          addedKg: Math.max(0, Number(r.addedKg) || 0),
          boxIn: boxNum(r.boxIn),
          note: String(r.note || ''),
          feel: feelOf(r.feel),
          ...(r.routine ? { routine: true } : {}), 
          ...(Number(r.metres) > 0 ? { metres: Math.round(Number(r.metres)) } : {}), ...(Number(r.secs) > 0 ? { secs: Math.round(Number(r.secs)) } : {}), // cardio
          ...(cleanInts(r.ints) ? { ints: cleanInts(r.ints) } : {}),
        })),
        practiceLog: [...new Set((Array.isArray(sk.practiceLog) ? sk.practiceLog : []).map((d) => String(d).slice(0, 10)))].sort(),
        focus: Object.assign({ stageId: null, drills: [], weeklyVolume: '' }, sk.focus || {}),
      };
    });

    // Existing keys count as seeded so they are never re-added after deletion.
    out.skills.forEach((sk) => { if (sk.key && !out.seededKeys.includes(sk.key)) out.seededKeys.push(sk.key); });
    SEED_ORDER.forEach((key) => {
      if (out.seededKeys.includes(key)) return;
      out.seededKeys.push(key);
      const fresh = seedSkill(key); const own = out.skills.find((x) => norm(x.name) === norm(fresh.name));
      if (own) { if (!own.key) own.key = key; } else out.skills.push(fresh); // one already added by hand is kept
    });
    normalizeLifts(src, out); // v2 → v3: lift log added
    addMachines(src, out);
    addBodyExercises(src, out);
    normalizeBody(src, out); // v3 → v4: body metrics added
    normalizeWods(src, out); // v5 → v6: benchmark WODs added
    normalizePlan(src, out);
    normalizeWeek(src, out);
    normalizeRoutines(src, out);
    out.removed = {};
    ['skills', 'lifts', 'wods'].forEach((k) => {
      out.removed[k] = out[k].filter((x) => gone.has(x.id));
      out[k] = out[k].filter((x) => !gone.has(x.id));
    });
    return out;
  }

  // Safeguard: if saved data exists but can't be read, nothing is written over it.
  const UNREADABLE_KEY = 'nextrep.v1.unreadable';
  let locked = null; // { raw } while saved data can't be read
  function load() {
    let raw = null;
    try {
      raw = store.get(STORAGE_KEY) ?? store.get(LEGACY_STORAGE_KEY);
      if (raw === null) return freshState(); // nothing saved yet
      const data = JSON.parse(raw);
      if (!data || !Array.isArray(data.skills)) throw new Error('Saved data is not in the expected form');
      return normalize(data);
    } catch (e) { console.warn('Could not read saved data', e); locked = { raw }; }
    return freshState();
  }

  let state = load();
  state.settings.view = 'home'; // the app always opens on the dashboard
  const save = () => {
    if (locked) return;
    try { store.set(STORAGE_KEY, JSON.stringify(state)); }
    catch (e) { toast('Could not save — storage may be full'); }
  };
  save();

  /* ---------- UI state (not saved) ---------- */
  const ui = { listEdit: '', rtab: 'mine', recSwap: {}, tab: {}, liftEditing: false, gear: 'all', detail: { routines: null, skills: null, bodyweight: null, stretches: null, pilates: null, lifts: null, machines: null, wods: null }, gridY: 0, fromHome: false, homeY: 0, week: 0, day: '' }; // per skill/lift id; tab: 'stages' | 'reps'

  /* ---------- Derived ---------- */
  const progressOf = (sk) => {
    const total = sk.stages.length;
    const done = sk.stages.filter((s) => s.done).length;
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  };
  const nextStage = (sk) => sk.stages.find((s) => !s.done) || null;
  const lastPracticed = (sk) => sk.practiceLog.length ? sk.practiceLog[sk.practiceLog.length - 1] : null;
  const markPracticed = (sk, iso) => {
    if (!sk.practiceLog.includes(iso)) { sk.practiceLog.push(iso); sk.practiceLog.sort(); }
  };

  // Chronological entries with PR status. An entry is a PR when no earlier entry
  // for the same movement had at least as many reps at at least as much added weight
  // on a box at least as hard (height is ignored when either entry has none).
  function rankedReps(sk) {
    const list = sk.bestReps.map((r, i) => ({ r, i }))
      .sort((a, b) => a.r.date.localeCompare(b.r.date) || a.i - b.i);
    const seen = {}; const low = lowerBox(sk);
    return list.map(({ r }) => {
      const k = norm(r.movement);
      const prior = seen[k] || [];
      let status = 'none';
      if (cardioKeys().includes(sk.key)) { /* cardio bests are by time and distance, on the Cardio screen */ }
      else if (!prior.length) status = 'first';
      else if (!prior.some((p) => p.addedKg >= r.addedKg && p.reps >= r.reps && (!p.boxIn || !r.boxIn || (low ? p.boxIn <= r.boxIn : p.boxIn >= r.boxIn)))) status = 'pr';
      seen[k] = prior.concat([r]);
      return { ...r, status };
    });
  }
  // Best per movement and box height (most reps; ties broken by heavier added weight).
  function bestByMovement(sk) {
    const map = new Map();
    sk.bestReps.forEach((r) => {
      const k = repKey(r);
      const cur = map.get(k);
      if (!cur || r.reps > cur.reps || (r.reps === cur.reps && r.addedKg > cur.addedKg)) map.set(k, r);
    });
    return [...map.values()];
  }
  const recentPR = (sk) => {
    const prs = rankedReps(sk).filter((e) => e.status === 'pr');
    const last = prs[prs.length - 1];
    return last && daysBetween(last.date, todayISO()) <= 14 ? last : null;
  };

  /* ---------- Icons ---------- */
  const I = {
    whistle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 8h12v4l-6.2 1.3A6 6 0 1 1 9 8zM9 16.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4zM9 2.5V5M4.5 4.5L6 6.2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    logbook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-3M9 3h6v4H9zM8.5 12h7M8.5 16h7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v5.5M12 7.5h.01" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10 8.2v7.6L16 12z" fill="currentColor"/></svg>',
    dots: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="19" cy="12" r="1.8" fill="currentColor"/></svg>',
    up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5m0 0l-6 6m6-6l6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14m0 0l-6-6m6 6l6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m-8 0l1 13h8l1-13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    pencil: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    eyeOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM4 4l16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    timer: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15zM12 9.5v4l2.5 1.5M9.5 2.5h5M12 2.5V6M18.5 7l1.5-1.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    calc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8 7h8M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zM4 10h16M8 3v4M16 3v4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    note: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14v12l-4 4H5z M15 20v-4h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',
  };

  /* ---------- Render ---------- */
  function renderUnitToggle() {
    const u = unit();
    $('#unitToggle').innerHTML =
      `<button type="button" data-act="set-unit" data-unit="kg" aria-pressed="${u === 'kg'}" class="${u === 'kg' ? 'on' : ''}">kg</button>` +
      `<button type="button" data-act="set-unit" data-unit="lb" aria-pressed="${u === 'lb'}" class="${u === 'lb' ? 'on' : ''}">lbs</button>`;
  }

  // Shown instead of the app, so nothing new is entered that couldn't be saved.
  function renderLocked() {
    ['#nav', '#unitToggle', '#dataBtn', '#banner'].forEach((s) => { $(s).hidden = true; });
    $('#app').innerHTML = `<section class="card dash-card locked" aria-labelledby="lk-t"><h1 id="lk-t" class="page-title">Your saved data couldn’t be read</h1>
      <p>Nothing has been changed or deleted. Rep Life won’t save anything over it.</p>
      <div class="stack">
        <button type="button" class="btn primary block" data-lock="retry">Try again</button>
        ${locked.raw === null ? '' : '<button type="button" class="btn block" data-lock="copy">Save a copy of my data</button>'}
        <button type="button" class="btn block" data-lock="restore">Restore from a JSON backup</button>
      </div></section>`;
    $('#app').querySelector('[data-lock=retry]').onclick = () => location.reload();
    $('#app').querySelector('[data-lock=restore]').onclick = () => { $('#importFile').value = ''; $('#importFile').click(); };
    const copy = $('#app').querySelector('[data-lock=copy]');
    if (copy) copy.onclick = () => deliverFile(`rep-life-recovered-${todayISO()}.json`, 'application/json', locked.raw);
  }
  // Only for a restore the user has confirmed. The unreadable data is set aside first.
  function unlockForRestore() {
    if (!locked) return true;
    try { if (locked.raw !== null) store.set(UNREADABLE_KEY, locked.raw); }
    catch (e) { toast('Not restored — there isn’t room to keep your old data safe'); return false; }
    locked = null;
    ['#nav', '#unitToggle', '#dataBtn'].forEach((s) => { $(s).hidden = false; });
    return true;
  }

  const GEAR = [['all', 'All'], ['none', 'No equipment'], ['needs', 'Equipment']];
  // Search on Lifts and Machines: hides capsules in place, so the keyboard stays open while typing.
  function applyFind() {
    const box = $('#list-find'); if (!box) return;
    const plain = (t) => t.toLowerCase().replace(/[\s\-\u2011]+/g, '');
    const words = box.value.trim().split(/\s+/).map(plain);
    let any = false;
    document.querySelectorAll('#app .caps li').forEach((li) => {
      const name = plain(li.querySelector('.cap-name').textContent);
      li.hidden = !words.every((w) => name.includes(w)); if (!li.hidden) any = true;
    });
    $('#list-none').hidden = any;
  }
  $('#app').addEventListener('input', (e) => { if (e.target.id === 'list-find') { ui.find = e.target.value; applyFind(); } });
  $('#app').addEventListener('keydown', (e) => { if (e.target.id === 'list-find' && e.key === 'Enter') e.target.blur(); });

  // The ✕ in every search box. Keeping the pointer press from moving focus leaves the keyboard open.
  document.addEventListener('pointerdown', (e) => { if (e.target.closest('[data-find-x]')) e.preventDefault(); });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-find-x]'); if (!b) return;
    const input = b.parentNode.querySelector('input'); input.value = ''; input.focus();
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });

  function render() {
    applyTheme();
    if (locked) { renderLocked(); return; }
    syncDay();
    renderUnitToggle();
    renderNav();
    const app = $('#app');
    ui.day = todayISO();
    if (state.settings.view === 'home') { app.innerHTML = renderHome(); renderBanner(); fitNames(); return; }
    if (state.settings.view === 'routines') { app.innerHTML = renderRoutinesPage(); renderBanner(); return; }
    if (state.settings.view === 'plan') { app.innerHTML = renderPlanPage(); renderBanner(); return; }
    if (ui.findView !== state.settings.view) { ui.find = ''; ui.findView = state.settings.view; }
    if (state.settings.view === 'lifts' || state.settings.view === 'machines') { app.innerHTML = renderLiftsPage(); applyFind(); renderBanner(); return; }
    if (state.settings.view === 'body') { app.innerHTML = renderBodyPage(); renderBanner(); return; }
    if (state.settings.view === 'ratios') { app.innerHTML = renderRatiosPage(); renderBanner(); return; }
    if (state.settings.view === 'wods') { app.innerHTML = renderWodsPage(); renderBanner(); return; }
    const tab = ['bodyweight', 'stretches', 'pilates'].includes(state.settings.view) ? state.settings.view : 'skills';
    const bw = tab === 'bodyweight';
    const mine = state.skills.filter((x) => tabOfSkill(x) === tab);
    const shown = mine.find((x) => x.id === ui.detail[tab]);
    if (tab === 'pilates' && !shown) { app.innerHTML = renderAllPilates(mine); applyFind(); renderBanner(); return; }
    if (tab === 'stretches' && !shown) { app.innerHTML = renderStretchesPage(mine); renderBanner(); return; }
    if (shown) { app.innerHTML = backRow({ skills: 'All skills', bodyweight: 'All body exercises', stretches: 'All stretches', pilates: 'All Pilates movements' }[tab], 'skills', shown) + renderSkill(shown) + removedRow('skills', shown); renderBanner(); return; }
    // Your own exercises have no equipment information, so they show only under All.
    const list = bw && ui.gear !== 'all' ? mine.filter((x) => gearOk(x, ui.gear)) : mine;
    const quick = listEditing(mine.length);
    const all = list.map((sk) => progressOf(sk));
    const doneAll = all.reduce((n, p) => n + p.done, 0);
    const totalAll = all.reduce((n, p) => n + p.total, 0);
    app.innerHTML = `
      <div class="section-head">
        <div>
          <h1 class="page-title">${bw ? 'Body Exercises' : 'Skills Progressions'}</h1>
          <p class="page-sub">${list.length} ${bw ? 'exercise' : 'skill'}${list.length === 1 ? '' : 's'}${bw ? '' : ` · ${doneAll} of ${totalAll} stages complete`}</p>
        </div>
        <div class="head-actions"><button class="btn sm" data-act="add-skill">${I.plus} ${bw ? 'Exercise' : 'Skill'}</button>
          ${editBtn(mine.length, quick)}</div>
      </div>
      ${bw ? `<div class="seg page-gear" role="group" aria-label="Equipment">${GEAR.map(([k, l]) => `<button type="button" data-act="gear" data-gear="${k}" class="${ui.gear === k ? 'on' : ''}" aria-pressed="${ui.gear === k}">${l}</button>`).join('')}</div>` : ''}
      ${quick ? editHint : ''}
      ${capsuleGrid(list, quick ? minusCapsule('skills', skillCapsule) : skillCapsule) || `<div class="card empty">${!bw ? 'No skills yet. Add one to start.' : mine.length ? 'None of your exercises are in this group.' : 'No exercises yet. Add one to start.'}</div>`}
      <p class="footnote">Saved on this device${store.persistent ? '' : ' (temporarily)'} · weights shown in ${unitLabel()}, stored in kg</p>`;
    renderBanner();
  }

  function renderAllPilates(mine) {
    const quick = listEditing(mine.length);
    return `<button type="button" class="back-btn" data-act="nav" data-view="routines">${I.chev}<span>Pilates Studio</span></button><div class="section-head"><div><h1 class="page-title">All Pilates movements</h1><p class="page-sub">${mine.length} movement${mine.length === 1 ? '' : 's'}</p></div>
        <div class="head-actions"><button class="btn sm" data-act="add-skill">${I.plus} Movement</button>${editBtn(mine.length, quick)}</div></div>
      ${mine.length ? `<div class="find find-page"><label class="field page-find"><span class="sr">Search Pilates movements</span><input id="list-find" type="text" inputmode="search" role="searchbox" value="${esc(ui.find || '')}" placeholder="Search Pilates movements" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"></label><button type="button" class="find-x" data-find-x aria-label="Clear search"><span aria-hidden="true">✕</span></button></div>
      <p class="hint-line" id="list-none" role="status" hidden>No movements match your search.</p>` : ''}
      ${quick ? editHint : ''}${capsuleGrid(mine, quick ? minusCapsule('skills', skillCapsule) : skillCapsule) || '<div class="card empty">No Pilates movements yet. Add one to start.</div>'}
      <p class="footnote">Saved on this device${store.persistent ? '' : ' (temporarily)'}</p>`;
  }

  /* ---------- Stretches, grouped by part of the body ---------- */
  function renderStretchesPage(mine) {
    const quick = listEditing(mine.length);
    const lib = (window.NEXTREP_LIBRARY || {}).SKILLS || [];
    const groupOf = (x) => (((lib.find((s) => s[0] === x.key) || [])[2] || '').split('Stretches: ')[1]) || 'your own';
    const groups = ['neck and shoulders', 'chest and back', 'hips and glutes', 'legs', 'your own'].map((g) => {
      const list = mine.filter((x) => groupOf(x) === g); if (!list.length) return '';
      return `<h2 class="stretch-h">${g.charAt(0).toUpperCase() + g.slice(1)}</h2>${capsuleGrid(list, quick ? minusCapsule('skills', skillCapsule) : skillCapsule)}`;
    }).join('');
    return `<button type="button" class="back-btn" data-act="nav" data-view="routines">${I.chev}<span>Stretch routines</span></button><div class="section-head"><div><h1 class="page-title">All stretches</h1><p class="page-sub">${mine.length} stretch${mine.length === 1 ? '' : 'es'}</p></div>
        <div class="head-actions"><button class="btn sm" data-act="add-skill">${I.plus} Stretch</button>${editBtn(mine.length, quick)}</div></div>
      <p class="hint-line">Starting suggestion: hold 10 to 30 seconds, repeat to about 60 seconds, at least 2 to 3 days a week. Ease in without bouncing.</p>
      ${quick ? editHint : ''}${groups || '<div class="card empty">No stretches yet. Add one to start.</div>'}
      <p class="footnote">Saved on this device${store.persistent ? '' : ' (temporarily)'}</p>`;
  }

  /* ---------- Capsule overview (Skills, Lifts and WODs) ---------- */
  const FIGS = ['kbrlunge', 'kbsquat1', 'kbpushpress', 'kbfloorpress', 'kbhighpull', 'kbgorilla', 'kbaround', 'legswingf', 'legswings', 'hipcircle', 'anklecircle', 'buttkicks', 'pirgbridge', 'pirghundred', 'pirgrollup', 'pirgpress', 'pirgoverhead', 'pirgsidepress', 'pirgstretch', 'pirgteaser', 'piblcurl', 'piblbridge', 'piblchest', 'pibltoetap', 'pibltwist', 'piblswan', 'piblsidelift', 'piblhundred', 'pibnfootwork', 'pibncircle', 'pibnrollback', 'pibnhundred', 'pibnrow', 'pibnchest', 'pibnsidekick', 'pibnswan', 'pirollover','piopenrocker','picorkscrew','pisinglekick','pidoublekick','pineckpull','pihighscissors','pibicycle','pishoulderbridge','pispinetwist','pijackknife','pihiptwist','pilegpullfront','pilegpullback','pikneelkick','pisidebend','piboomerang','piseal','picrab','pirocking','pibalance','pipushup','kbdl','kbpress','kbrow','kbswing1','kbclean','kbhalo','kbdclean','kbdpress','kbfsquat','stneck','stcross','sttricep','stwrist','stneedle','stchest','stchild','stcatcow','stcobra','sttwist','stlat','sthipflex','stpigeon','stfigure4','stbutterfly','stworld','stquad','stham','stfold','stcalf','pihalfroll','pihundred','pirollup','pilegcircle','pirollball','pisinglestr','pidoublestr','piscissors','picriss','pispine','pisaw','piswan','piswim','pisidekick','piteaser','clamshell','firehydrant','donkeykick','pelvicfloor','pelvictilt','breathing','heelslide','pogohop','bdpull','bdrow','bdface','bdpress','bdohp','bdsquat','bddead','bdwalk','bdcurl','bdtri',
    'ctread', 'crower', 'cbike', 'cairbike', 'cski', 'celliptical', 'cstairs', 'deadhang', 'scappullup', 'pikepu', 'boxdip', 'ringpu', 'declinepu', 'shouldertap', 'mountainclimber', 'bicycle', 'russiantwist', 'vup', 'deadbug', 'legraise', 'cossack', 'wallsit', 'broadjump', 'tuckjump', 'bearcrawl', 'birddog', 'calfraise', 'glutebridge', 'highknees', 'inchworm', 'jumpingjack', 'nordic', 'sideplank', 'superman', 'mhack', 'mlegcurl', 'mlyingcurl', 'mcalf', 'mabduct', 'madduct', 'mkickback', 'mincline', 'mpecdeck', 'mcrossover', 'mrow', 'mmachinerow', 'mrevdeck', 'mbackext', 'mshoulder', 'mlateral', 'mcurl', 'mpreacher', 'mcablecurl', 'mpushdown', 'mabcrunch', 'mcablecrunch', 'msmithsq', 'msmithbench', 'mlegpress', 'mpulldown', 'mchest', 'mlegext', 'bmu', 'pullup', 'c2b', 't2b', 'hspu', 'du', 'squat', 'deadlift', 'bench', 'ohp', 'clean', 'snatch', 'fran', 'cindy', 'murph',
    'pushpress', 'curl', 'cj', 'dbcurl', 'dbbench', 'dbohp', 'fsquat', 'hpclean', 'ohsquat', 'pclean', 'psnatch', 'daniel',
    'rmu', 'ringdip', 'hswalk', 'pistol', 'rope', 'pushup', 'wallwalk',
    'ringrow', 'lpullup', 'skincat', 'bardip', 'hshold', 'kte', 'lsit', 'situp', 'ghdsu', 'backext', 'plank', 'hollow', 'airsquat', 'lunge', 'stepup', 'boxjump', 'burpee', 'bbjo', 'wallball', 'su', 'tu', 'zercher', 'boxsquat', 'goblet', 'dbfsquat', 'bulgarian', 'frlunge', 'dblunge', 'sumodl', 'rdl', 'trapdl', 'sdhp', 'goodmorning', 'hipthrust', 'pushjerk', 'splitjerk', 'incline', 'cgbench', 'dbpushpress', 'bbrow', 'dbrow', 'thruster', 'cluster', 'hclean', 'hpsnatch', 'hsnatch', 'snbalance', 'musclesn', 'dbsnatch', 'dbthruster', 'dbclean', 'kbswing', 'tgu', 'amanda', 'angie', 'annie', 'barbara', 'chelsea', 'diane', 'elizabeth', 'eva', 'grace', 'helen', 'isabel', 'jackie', 'karen', 'kelly', 'linda', 'mary', 'nancy', 'nastygirls', 'badger', 'dt', 'jt', 'michael', 'nate', 'randy', 'cftotal', 'fgb', 'filthy50', 'run400', 'run1mi', 'run5k', 'row500', 'row2k'];
  // Bodyweight variations without their own figure borrow the closest one.
  const FIG_LIKE = { xdu: 'du', pegboard: 'rope', deficithspu: 'hspu', pirouette: 'hswalk', chinup: 'pullup', deadhang: 'pullup', scappullup: 'pullup', burpeepu: 'burpee', handrelease: 'pushup', diamondpu: 'pushup', declinepu: 'pushup', ringpu: 'pushup', shouldertap: 'plank', mountainclimber: 'plank', vup: 'situp', bicycle: 'situp', russiantwist: 'situp', legraise: 'hollow', flutter: 'hollow', deadbug: 'hollow', hanginglsit: 'lpullup', windshield: 't2b', revlunge: 'lunge', splitsquat: 'lunge', jumplunge: 'lunge', cossack: 'airsquat', jumpsquat: 'airsquat', wallsit: 'airsquat', updown: 'burpee', broadjump: 'boxjump', boxjumpover: 'boxjump', tuckjump: 'boxjump', boxdip: 'bardip', pikepu: 'hspu' };
  const figOf = (x) => `./figs/${FIGS.includes(x.key) ? x.key : FIG_LIKE[x.key] || 'generic'}.webp`;
  // The large picture at the top of an Info screen (moving where there is a moving one). Nothing for your own exercises with no drawing.
  const bigFig = (x) => (figOf(x).endsWith('/generic.webp') ? '' : `<img class="kb-fig" src="${MOVING.includes(x.key) && !reducedMotion() ? `./figs/${x.key}_move.webp` : figOf(x)}" alt="">`);
  const infoHero = (x, text) => `${bigFig(x)}<div class="lib-hero">${bigFig(x) ? '' : `<img src="${figOf(x)}" alt="" width="84" height="84">`}<div>${text}</div></div>`;
  // "Pull-up → Bar muscle-up" shows and sorts as "Bar muscle-up".
  const shortName = (x) => x.name.split('→').pop().trim() || x.name;
  // Names with spaces wrap at the space, not at a hyphen.
  const capName = (x) => { const n = shortName(x); return n.includes(' ') ? n.replace(/-/g, '\u2011') : n; };
  const backRow = (label, kind, x) => `<div class="back-row"><button type="button" class="back-btn" data-act="overview">${I.chev}<span>${ui.fromHome ? 'Back' : label}</span></button>${favBtn(favId(kind, x), shortName(x), 'fav')}</div>`;
  const byName = (a, b) => shortName(a).localeCompare(shortName(b), undefined, { sensitivity: 'base', numeric: true });
  // Newest session first; lifts never logged go last. Same day falls back to the name.
  const lastDate = (l) => (lastSession(l) || {}).date || '';
  const byRecent = (a, b) => lastDate(b).localeCompare(lastDate(a)) || byName(a, b);
  const recentFirst = () => state.settings.view === 'lifts' || state.settings.view === 'machines';
  const capsuleGrid = (items, toCapsule, order = byName) => (items.length ? `<ul class="caps">${items.slice()
    .sort(order)
    .map((x) => `<li>${toCapsule(x)}</li>`).join('')}</ul>` : '');
  function capsule(x, kind, pct, value, spoken, pr) {
    return `<button type="button" class="cap ${pct === 100 ? 'full' : ''}" data-act="detail" data-kind="${kind}" data-id="${x.id}" aria-label="${esc(shortName(x))}, ${esc(spoken)}${pr ? ', recent PR' : ''}">
      <span class="cap-fill" style="width:${pct || 0}%"></span>
      <img class="cap-fig" src="${figOf(x)}" alt="" width="56" height="56">
      <span class="cap-text"><span class="cap-name">${esc(capName(x))}</span><span class="cap-val ${pct === null ? 'none' : ''}">${esc(value)}${pr ? '<span class="pr-badge">PR</span>' : ''}</span></span>
    </button>`;
  }
  // Editing a list: every capsule gets a minus button and stops opening. Used by Skills, Body Exercises, Lifts, Machines and WODs.
  const listEditing = (n) => { if (!n) ui.listEdit = ''; return ui.listEdit === state.settings.view; };
  const editBtn = (n, on) => (n ? `<button type="button" class="btn sm list-edit ${on ? 'primary' : ''}" data-act="list-edit" aria-pressed="${on}">${on ? 'Done' : 'Edit'}</button>` : '');
  const editHint = '<p class="hint-line">Tap − to take one off your list. Its history is saved, and you can add it back from the + button.</p>';
  const minusCapsule = (kind, toCapsule) => (x) => `<div inert>${toCapsule(x)}</div><button type="button" class="cap-minus" data-act="quick-remove" data-kind="${kind}" data-id="${x.id}" aria-label="Remove ${esc(shortName(x))}"><span aria-hidden="true"></span></button>`;
  // Body exercises are simple: no stages. They show the best set, like a lift shows its weight.
  const topRep = (sk) => bestByMovement(sk).sort((a, b) => b.reps - a.reps)[0] || null;
  function skillCapsule(sk) {
    if (isBodySkill(sk)) {
      const b = topRep(sk); const v = b ? fmtWork({ ...b, sets: null }) : 'No data';
      return capsule(sk, 'skills', null, v, b ? `best ${v}` : 'nothing logged yet', recentPR(sk));
    }
    const p = progressOf(sk);
    return p.total ? capsule(sk, 'skills', p.pct, `${p.pct}%`, `${p.pct} percent, ${p.done} of ${p.total} stages`, recentPR(sk))
      : capsule(sk, 'skills', null, 'No stages', 'no stages yet', recentPR(sk));
  }
  // Lifts fill toward their strength-ratio target (× bodyweight). Without a target or bodyweight, show the lift value.
  function liftPct(l) {
    const s = liftStrength(l), bw = currentBodyweight();
    if (!s || !bw || !l.ratioTarget) return null;
    const f = s.kg / bw.avg / l.ratioTarget;
    return f >= 1 - 1e-9 ? 100 : Math.floor(f * 100);
  }
  function liftCapsule(l) {
    const pct = liftPct(l), st = liftStrength(l), pr = recentLiftPR(l);
    const html = pct !== null ? capsule(l, 'lifts', pct, `${pct}%`, `${pct} percent of target`, pr)
      : capsule(l, 'lifts', null, st ? fmtW(st.kg) : 'No data', st ? fmtW(st.kg) + handTxt(l) : 'no sessions yet', pr);
    if (!recentFirst() || !lastDate(l)) return html;
    // Say when it was last logged, so the order makes sense.
    const when = relDays(lastDate(l)); const label = when.charAt(0).toUpperCase() + when.slice(1);
    return html.replace('">\n      <span class="cap-fill"', `, last logged ${esc(when)}">\n      <span class="cap-fill"`)
      .replace(/<\/span>\s*<\/button>$/, `<span class="cap-when">${esc(label)}</span></span>\n    </button>`);
  }

  // The how-to shared by the exercise; the push-up has one per stage, so take the plain strict one.
  const exerciseHowTo = (sk) => ((sk.key === 'pushup' && sk.stages.find((s) => s.howTo && /10 reps/.test(s.name))) || sk.stages.find((s) => s.howTo) || {}).howTo || '';
  function renderExercise(sk) {
    const pr = recentPR(sk); const b = topRep(sk); const last = rankedReps(sk).pop();
    const lp = lastPracticed(sk);
    const tab = ui.tab[sk.id] === 'guide' ? 'guide' : 'log';
    const tabs = `<div class="tabs lift-tabs" role="group" aria-label="Exercise page section">${[['log', 'Log'], ['guide', 'Info']].map(([k, t]) => `<button class="tab ${tab === k ? 'on' : ''}" aria-pressed="${tab === k}" data-act="tab" data-skill="${sk.id}" data-tab="${k}">${k === 'log' ? I.logbook : I.info}${t}</button>`).join('')}</div>`;
    const m = GUIDE.muscles(sk.key);
    const body = tab === 'guide' ? `<div class="lift-guide">${guideHTML({ primary: m.primary, secondary: m.secondary, howTo: exerciseHowTo(sk) }, '')}</div>`
      : `<div class="card-toolbar lift-toolbar">
          <button class="btn sm primary" data-act="log-reps" data-skill="${sk.id}">${I.plus} Log today</button>
          <button class="btn sm ghost push" data-act="edit-skill" data-skill="${sk.id}">Exercise settings</button>
        </div>${renderReps(sk)}`;
    return `<section class="card open" aria-labelledby="t-${sk.id}">
      <div class="card-head static">
        ${tab === 'guide' ? `<button type="button" data-act="tab" data-skill="${sk.id}" data-tab="log" class="icon-btn info-x" aria-label="Close info">✕</button>${bigFig(sk)}` : ''}<span class="card-title-row">
          ${tab === 'guide' && bigFig(sk) ? '' : `<img class="head-fig" src="${figOf(sk)}" alt="" width="60" height="60">`}
          <span class="card-title-wrap">
            <span class="card-title" role="heading" aria-level="1" id="t-${sk.id}">${esc(sk.name)}${pr ? ' <span class="pr-badge">PR</span>' : ''}</span>
            <span class="card-sub">${last ? `Last: ${esc(fmtWork(last) + fmtExtra(last))}` : esc(sk.description || 'Nothing logged yet')}</span>
          </span>
          ${b ? `<span class="pct lift-e1"><span class="e1-label">Best</span>${b.reps}<small>${esc(unitOf(b.movement) || (b.reps === 1 ? 'rep' : 'reps'))}</small></span>` : ''}
        </span>
        <span class="card-foot">
          <span>${lp ? `Last trained ${esc(relDays(lp))} · ${esc(fmtDate(lp))}` : 'Log your first set below'}</span>
        </span>
      </div>
      ${coachBar('skills', sk)}
      <div class="card-body">${tabs}${body}</div>
    </section>`;
  }

  function renderSkill(sk) {
    if (isBodySkill(sk)) return renderExercise(sk);
    const p = progressOf(sk);
    const nx = nextStage(sk);
    const tab = ui.tab[sk.id] || 'stages';
    const pr = recentPR(sk);
    const lp = lastPracticed(sk);
    const best = bestByMovement(sk).sort((a, b) => b.reps - a.reps).slice(0, 2);

    return `<section class="card open" aria-labelledby="t-${sk.id}">
      <div class="card-head static">
        <span class="card-title-row">
          <img class="head-fig" src="${figOf(sk)}" alt="" width="60" height="60">
          <span class="card-title-wrap">
            <span class="card-title" role="heading" aria-level="1" id="t-${sk.id}">${esc(sk.name)}${pr ? ' <span class="pr-badge">PR</span>' : ''}</span>
            ${sk.description ? `<span class="card-sub">${esc(sk.description)}</span>` : ''}
          </span>
          <span class="pct" aria-label="${p.pct} percent complete">${p.pct}<small>%</small></span>
        </span>
        <span class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p.pct}"><span style="width:${p.pct}%"></span></span>
        <span class="progress-meta">
          <span><b>${p.done}</b> of ${p.total} stages</span>
          <span class="next">${nx ? 'Next: <b>' + esc(nx.name) + '</b>' : (p.total ? '<b>All stages complete</b>' : 'No stages yet')}</span>
        </span>
        <span class="card-foot">
          <span>${best.length ? 'Best: ' + best.map((b) => `<b>${b.reps}</b> ${esc(b.movement)}${esc(fmtExtra(b))}`).join(' · ') : 'No reps logged yet'}</span>
        </span>
      </div>
      ${coachBar('skills', sk)}
      ${renderBody(sk, tab, lp)}
    </section>`;
  }

  // Nothing else that day: it no longer counts as trained.
  function unmarkIfEmpty(sk, day) {
    if (!sk.bestReps.some((e) => e.date === day) && !sk.stages.some((x) => x.done && String(x.completedAt || '').slice(0, 10) === day)) sk.practiceLog = sk.practiceLog.filter((x) => x !== day);
  }
  const todaysReps = (sk) => sk.bestReps.filter((e) => e.date === todayISO());
  function renderBody(sk, tab, lp) {
    return `<div class="card-body">
      <div class="tabs" role="tablist">
        <button role="tab" aria-selected="${tab === 'stages'}" class="${tab === 'stages' ? 'on' : ''}" data-act="tab" data-tab="stages" data-skill="${sk.id}">Stages</button>
        <button role="tab" aria-selected="${tab === 'reps'}" class="${tab === 'reps' ? 'on' : ''}" data-act="tab" data-tab="reps" data-skill="${sk.id}">Log${sk.bestReps.length ? ` <span class="count">${sk.bestReps.length}</span>` : ''}</button>
      </div>
      <div class="card-toolbar">
        ${tab === 'stages' && !sk.key ? `<button class="btn sm" data-act="edit-skill" data-skill="${sk.id}">${isBodySkill(sk) ? 'Exercise' : 'Skill'} settings</button>` : ''}
        <button class="btn sm primary push" data-act="log-reps" data-skill="${sk.id}">${I.plus} Log today</button>
      </div>
      ${lp ? `<p class="practiced">${lp === todayISO() ? `✓ Trained today${todaysReps(sk).length ? ` · ${esc(todaysReps(sk).map((e) => fmtWork(e) + fmtAdded(e.addedKg)).join(' · '))}` : ''}` : `Last practiced ${esc(relDays(lp))} · ${esc(fmtDate(lp))}`}</p>` : ''}
      ${tab === 'stages' ? renderStages(sk) : renderReps(sk)}
    </div>`;
  }

  function renderStages(sk) {
    const nx = nextStage(sk);
    const current = nx ? nx.id : null;
    let prevGroup = null;
    const items = sk.stages.map((s, i) => {
      let label = '';
      if (s.group && s.group !== prevGroup) label = `<li class="group-label">${esc(s.group)}</li>`;
      prevGroup = s.group;
      const cls = ['stage', s.done ? 'done' : '', s.id === current ? 'current' : '',
        i === 0 ? 'first' : '', i === sk.stages.length - 1 ? 'last' : ''].filter(Boolean).join(' ');
      const meta = s.done
        ? `<div class="stage-date">✓ ${esc(fmtDate(s.completedAt))}</div>`
        : (s.id === current ? '<span class="stage-next-tag">Next up</span>' : '');
      const note = s.notes ? `<div class="stage-note">${I.note}<span>${esc(s.notes)}</span></div>` : '';
      const right = `<button type="button" class="btn sm stage-info" data-act="edit-stage" data-skill="${sk.id}" data-stage="${s.id}" aria-label="Info: ${esc(s.name)}">Info</button>`;
      return `${label}<li class="${cls}" data-stage-row="${s.id}">
          <button class="stage-tap" data-act="toggle" data-skill="${sk.id}" data-stage="${s.id}"
            aria-pressed="${s.done}" aria-label="${esc(s.name)}${s.done ? ', completed ' + esc(fmtDate(s.completedAt)) : ''}">
            <span class="node">${I.check}</span>
            <span class="stage-text">
              <div class="stage-name">${esc(s.name)}</div>
              ${s.criterion ? `<div class="stage-crit">${esc(s.criterion)}</div>` : ''}
              ${meta}${note}
            </span>
          </button>
          ${right}
        </li>`;
    }).join('');
    return `<ul class="stages">${items || '<li class="group-label" style="padding-left:16px">No stages. Add one below.</li>'}</ul>
      ${!sk.key ? `<div class="add-row"><button class="btn block" data-act="add-stage" data-skill="${sk.id}">${I.plus} Add stage</button></div>` : ''}`;
  }

  /* ---------- Best reps: chart + history ---------- */
  const SERIES_COLORS = ['var(--accent)', 'var(--series-2)', 'var(--series-3)', 'var(--series-4)', 'var(--series-5)', 'var(--series-6)'];

  // A logged note in a history list: tap it to read or edit it large.
  const noteTap = (kind, x, e) => (e.note ? `<span class="rep-note tap" data-act="note-view" data-kind="${kind}" data-id="${x.id}" data-entry="${e.id}">${esc(e.note)}</span>` : '');
  function noteSheet(kind, id, entryId) {
    const x = state[kind].find((y) => y.id === id); if (!x) return;
    const e = (x.sessions || x.bestReps || x.results).find((y) => y.id === entryId); if (!e) return;
    openSheet(`<h2 id="sheetTitle">${esc(shortName(x))}</h2>
      <p class="muted">Note · ${esc(fmtDate(e.date))}</p>
      <textarea id="n-note" class="note note-big" rows="3" aria-label="Note" autocomplete="off">${esc(e.note)}</textarea>
      <button type="button" class="btn primary block" data-x="save" data-edit>Save changes</button>
      <button type="button" class="btn ghost block" data-x="cancel">Cancel</button>`, (root) => {
      root.querySelector('[data-x=cancel]').onclick = closeSheet;
      root.querySelector('[data-x=save]').onclick = () => {
        const was = e.note; e.note = root.querySelector('#n-note').value.trim();
        save(); closeSheet(); render();
        toast('Note saved', () => { e.note = was; save(); render(); });
      };
    });
  }

  // Date of a logged entry, large at the left of its History row.
  const histDate = (iso) => `<span class="hist-date"><b>${esc(fmtShort(iso))}</b><small>${esc(iso.slice(0, 4))}</small></span>`;

  function renderReps(sk) {
    const ranked = rankedReps(sk);
    if (!ranked.length) {
      return `<div class="empty-reps"><p><b>No reps logged yet.</b></p><p>Tap “Log today” to enter your sets and reps. New bests get a PR badge and appear on the chart.</p></div>`;
    }
    const best = bestByMovement(sk).sort((a, b) => b.reps - a.reps);
    const hist = ranked.slice().reverse();
    return `<div class="reps-wrap">
      <div class="best-chips">${best.map((b) => `<div class="best-chip"><span class="n">${b.reps}</span><span class="m">${esc(b.movement)}${esc(fmtExtra(b))}</span></div>`).join('')}</div>
      ${renderChart(ranked)}
      <h3 class="sub-h">History</h3>
      <ul class="rep-list prog-list" data-hold="reps" data-owner="${sk.id}">${hist.map((e) => `<li class="prog-item" data-prog="${e.id}"><button type="button" class="prog-del" data-act="swipe-del" data-id="${e.id}" tabindex="-1" aria-hidden="true"><span>Delete</span></button>
          <button class="prog-row rep-row" data-act="edit-reps" data-skill="${sk.id}" data-rep="${e.id}">
            <span class="hist-left">${histDate(e.date)}<span class="rep-n">${e.reps}</span></span>
            <span class="rep-text">
              <span class="rep-m">${esc(e.movement)}${esc(fmtExtra(e))}
                ${e.status === 'pr' ? '<span class="pr-badge">PR</span>' : e.status === 'first' ? '<span class="first-badge">First log</span>' : ''}</span>
              ${e.sets ? `<span class="rep-d">${esc(fmtWork(e))}</span>` : ''}${noteTap('skills', sk, e)}
            </span><span class="row-edit">${I.pencil}<span class="sr">Edit</span></span>
          </button></li>`).join('')}</ul><p class="hint-line prog-hint">Swipe left to delete.</p>
    </div>`;
  }

  // Line chart of running best reps per movement over time (inline SVG, works offline).
  function renderChart(ranked) {
    const W = 600, H = 220, L = 34, R = 14, T = 14, B = 28;
    const groups = new Map();
    ranked.forEach((e) => {
      const k = repKey(e);
      if (!groups.has(k)) groups.set(k, { name: e.movement + (e.boxIn ? ` · ${e.boxIn} in` : ''), pts: [] });
      groups.get(k).pts.push(e);
    });
    const series = [...groups.values()].map((g, gi) => {
      let run = 0;
      const pts = g.pts.map((e) => { run = Math.max(run, e.reps); return { date: e.date, y: run, e }; });
      // keep the last value per date
      const byDate = new Map(); pts.forEach((p) => byDate.set(p.date, p));
      return { name: g.name, color: SERIES_COLORS[gi % SERIES_COLORS.length], pts: [...byDate.values()] };
    });
    const dates = ranked.map((e) => e.date).sort();
    const t0 = new Date(dates[0] + 'T00:00:00').getTime();
    const t1 = new Date(dates[dates.length - 1] + 'T00:00:00').getTime();
    const span = Math.max(t1 - t0, 1);
    const maxY = Math.max(1, ...series.flatMap((s) => s.pts.map((p) => p.y)));
    const niceMax = maxY <= 5 ? maxY + 1 : Math.ceil((maxY * 1.1) / 5) * 5;
    const x = (iso) => (t1 === t0 ? (L + (W - R)) / 2 : L + ((new Date(iso + 'T00:00:00').getTime() - t0) / span) * (W - L - R));
    const y = (v) => T + (1 - v / niceMax) * (H - T - B);
    const ticks = [0, Math.round(niceMax / 2), niceMax];

    const grid = ticks.map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 6}" y="${y(v) + 4}" class="axis" text-anchor="end">${v}</text>`).join('');
    const xl = `<text x="${L}" y="${H - 8}" class="axis">${esc(fmtShort(dates[0]))}</text>` +
      (t1 !== t0 ? `<text x="${W - R}" y="${H - 8}" class="axis" text-anchor="end">${esc(fmtShort(dates[dates.length - 1]))}</text>` : '');
    const lines = series.map((s) => {
      const d = s.pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.date).toFixed(1)},${y(p.y).toFixed(1)}`).join(' ');
      const dots = s.pts.map((p) => `<circle cx="${x(p.date).toFixed(1)}" cy="${y(p.y).toFixed(1)}" r="${p.e.status === 'pr' ? 5 : 3.5}" fill="${p.e.status === 'pr' ? s.color : 'var(--surface)'}" stroke="${s.color}" stroke-width="2"><title>${esc(s.name)}: ${p.y} reps · ${esc(fmtDate(p.date))}</title></circle>`).join('');
      return `<path d="${d}" fill="none" stroke="${s.color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${dots}`;
    }).join('');
    const legend = series.map((s) => `<span class="lg"><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join('');
    return `<figure class="chart" aria-label="Best reps over time">
      <svg viewBox="0 0 ${W} ${H}" role="img">${grid}${xl}${lines}</svg>
      <figcaption class="legend">${legend}<span class="lg muted">Filled dot = PR</span></figcaption>
    </figure>`;
  }

  /* ---------- Lift log: render ---------- */
  function renderLiftsPage() {
    const mach = onMachines();
    const shown = findLift(ui.detail[mach ? 'machines' : 'lifts']);
    if (shown && !!shown.machine === mach) return backRow(mach ? 'All machines' : 'All lifts', 'lifts', shown) + renderLift(shown) + removedRow('lifts', shown);
    const editing = !!ui.liftEditing;
    const list = pageLifts(); const quick = listEditing(list.length);
    const sessions = list.reduce((n, l) => n + l.sessions.length, 0);
    const one = mach ? 'machine' : 'lift';
    return `
      <div class="section-head">
        <div>
          <h1 class="page-title">${mach ? 'Machines Log' : 'Lifts Log'}</h1>
          <p class="page-sub">${list.length} ${one}${list.length === 1 ? '' : 's'} · ${sessions} session${sessions === 1 ? '' : 's'} logged</p>
        </div>
        <div class="head-actions">
          ${editing ? '<button type="button" class="btn sm primary" data-act="lift-edit-mode">Done</button>' : `<button class="btn sm" data-act="add-lift">${I.plus} ${mach ? 'Machine' : 'Lift'}</button>${editBtn(list.length, quick)}`}
        </div>
      </div>
      ${editing || !list.length ? '' : `<div class="find find-page"><label class="field page-find"><span class="sr">${mach ? 'Search My Machines Log' : 'Search My Lifts Log'}</span><input id="list-find" type="text" inputmode="search" role="searchbox" value="${esc(ui.find || '')}" placeholder="${mach ? 'Search My Machines Log' : 'Search My Lifts Log'}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"></label><button type="button" class="find-x" data-find-x aria-label="Clear search"><span aria-hidden="true">✕</span></button></div>
      <p class="hint-line" id="list-none" role="status" hidden>No ${one}s match your search.</p>`}
      ${quick && !editing ? editHint : ''}
      ${editing ? renderLiftEditList() : (capsuleGrid(list, quick ? minusCapsule('lifts', liftCapsule) : liftCapsule, recentFirst() ? byRecent : byName) || `<div class="card empty">${mach ? 'No machines yet. Tap “+ Machine” and add the ones your gym has.' : 'No lifts yet. Add one to start.'}</div>`)}
      ${quick && !editing ? '<button type="button" class="btn block lift-more" data-act="lift-edit-mode">Rename, reorder or delete</button>' : ''}
      <p class="footnote">${mach ? 'Machine' : 'Lift'} percentages show progress to your target in the Ratios tab · estimated 1RM uses the Epley formula (most reliable at 10 reps or fewer) · weights shown in ${unitLabel()}, stored in kg</p>`;
  }

  function renderLiftEditList() {
    const list = pageLifts(); const n = list.length; const one = onMachines() ? 'machine' : 'lift';
    return `<div class="card"><ul class="stages lift-edit prog-list" data-hold="lifts">${list.map((l) => `<li class="prog-item" data-prog="${l.id}"><button type="button" class="prog-del" data-act="swipe-del" data-id="${l.id}" tabindex="-1" aria-hidden="true"><span>Delete</span></button><div class="prog-row stage editing">
        <button class="stage-tap" data-act="edit-lift" data-lift="${l.id}">
          <span class="stage-text"><div class="stage-name">${esc(l.name)}</div>
          <div class="stage-crit">${l.sessions.length} session${l.sessions.length === 1 ? '' : 's'} · tap to rename</div></span>
        </button>
        </div></li>`).join('') || `<li class="group-label" style="padding-left:16px">No ${one}s.</li>`}</ul>
      ${n ? '<p class="hint-line prog-hint in-card">Hold to move. Swipe left to delete.</p>' : ''}
      <div class="add-row"><button class="btn block" data-act="add-lift">${I.plus} Add ${one}</button></div></div>`;
  }

  function renderLift(l) {
    const best = bestE1Of(l);
    const last = lastSession(l);
    const pr = recentLiftPR(l);
    return `<section class="card open" aria-labelledby="lt-${l.id}">
      <div class="card-head static">
        ${ui.tab[l.id] === 'guide' ? `<button type="button" data-act="lift-tab" data-lift="${l.id}" data-tab="log" class="icon-btn info-x" aria-label="Close info">✕</button>${bigFig(l)}` : ''}<span class="card-title-row">
          ${ui.tab[l.id] === 'guide' && bigFig(l) ? '' : `<img class="head-fig" src="${figOf(l)}" alt="" width="60" height="60">`}
          <span class="card-title-wrap">
            <span class="card-title" role="heading" aria-level="1" id="lt-${l.id}">${esc(l.name)}${pr ? ' <span class="pr-badge">PR</span>' : ''}</span>
            <span class="card-sub">${last ? `Last: ${esc(fmtSets(last.sets) + handTxt(l))}` : 'No sessions yet'}</span>
          </span>
          ${best ? `<span class="pct lift-e1 ind-rm-n" aria-label="Estimated 1RM ${esc(fmtW(best.e1) + handTxt(l))}"><span class="e1-label ind-rm">Est. 1RM${l.perHand ? ' / hand' : ''}</span>${fmtNum(best.e1)}<small>${unitLabel()}</small></span>` : ''}
        </span>
        <span class="card-foot">
          <span>${last ? `Last logged ${esc(relDays(last.date))} · ${esc(fmtDate(last.date))}` : 'Log your first session below'}</span>
        </span>
      </div>
      ${coachBar('lifts', l)}
      ${renderLiftBody(l)}
    </section>`;
  }

  function renderLiftBody(l) {
    const ranked = rankedSessions(l);
    const tools = `<div class="card-toolbar lift-toolbar">
        <button class="btn sm primary" data-act="log-lift" data-lift="${l.id}">${I.plus} Log session</button>
        <button class="btn sm ghost push" data-act="edit-lift" data-lift="${l.id}">${l.machine ? 'Machine' : 'Lift'} settings</button>
      </div>`;
    const tab = ui.tab[l.id] === 'guide' ? 'guide' : 'log';
    const tabs = `<div class="tabs lift-tabs" role="group" aria-label="Lift page section">${[['log', 'Log'], ['guide', 'Info']].map(([k, t]) => `<button class="tab ${tab === k ? 'on' : ''}" aria-pressed="${tab === k}" data-act="lift-tab" data-lift="${l.id}" data-tab="${k}">${k === 'log' ? I.logbook : I.info}${t}</button>`).join('')}</div>`;
    if (tab === 'guide') {
      return `<div class="card-body">${tabs}<div class="lift-guide">${guideHTML(liftGuide(l), '')}</div></div>`;
    }
    if (!ranked.length) {
      return `<div class="card-body">${tabs}${tools}<div class="empty-reps"><p><b>No sessions yet.</b></p><p>Log your working sets (reps and weight). The app estimates your 1RM and flags new bests with a PR badge.</p></div></div>`;
    }
    const rms = repMaxes(l);
    const hist = ranked.slice().reverse();
    return `<div class="card-body">${tabs}${tools}
      ${l.notes ? `<p class="lift-notes">${I.note}<span>${esc(l.notes)}</span></p>` : ''}
      <div class="reps-wrap">
        <div class="best-chips">${rms.map((m) => `<div class="best-chip rm"><span class="n">${fmtNum(m.kg)}<small>${unitLabel()}</small></span><span class="m"><b class="ind-rm">${m.reps}RM</b> · ${esc(fmtShort(m.date))}</span></div>`).join('')}</div>
        ${renderLiftChart(ranked)}
        <h3 class="sub-h">History</h3>
        <ul class="rep-list prog-list" data-hold="sessions" data-owner="${l.id}">${hist.map((e) => `<li class="prog-item" data-prog="${e.id}"><button type="button" class="prog-del" data-act="swipe-del" data-id="${e.id}" tabindex="-1" aria-hidden="true"><span>Delete</span></button>
          <button class="prog-row rep-row" data-act="edit-session" data-lift="${l.id}" data-session="${e.id}">
            <span class="hist-left">${histDate(e.date)}<span class="rep-n lift-n">${fmtNum(e.e1)}<small class="ind-rm">e1RM</small></span></span>
            <span class="rep-text">
              <span class="rep-m">${esc(fmtSets(e.sets) + handTxt(l))}</span>
              <span class="rep-badges">${e.status === 'pr' ? '<span class="pr-badge">1RM PR</span>' : e.status === 'first' ? '<span class="first-badge">First log</span>' : ''}${e.repPRs.map((r) => `<span class="pr-badge alt">${r}RM PR</span>`).join('')}</span>
              ${noteTap('lifts', l, e)}
            </span><span class="row-edit">${I.pencil}<span class="sr">Edit</span></span>
          </button></li>`).join('')}</ul><p class="hint-line prog-hint">Swipe left to delete.</p>
      </div></div>`;
  }

  // Estimated 1RM and top set per session over time (inline SVG, display units).
  function renderLiftChart(ranked) {
    const W = 600, H = 220, L = 46, R = 14, T = 14, B = 28;
    const byDate = new Map();
    ranked.forEach((e) => {
      const cur = byDate.get(e.date);
      if (!cur) byDate.set(e.date, { date: e.date, e1: e.e1, top: e.top, pr: e.status === 'pr' });
      else { cur.e1 = Math.max(cur.e1, e.e1); cur.top = Math.max(cur.top, e.top); cur.pr = cur.pr || e.status === 'pr'; }
    });
    const pts = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date));
    const dv = (kg) => kgToDisplay(kg);
    const vals = pts.flatMap((p) => [dv(p.e1), dv(p.top)]);
    const lo0 = Math.min(...vals), hi0 = Math.max(...vals);
    const pad = Math.max((hi0 - lo0) * 0.15, hi0 * 0.05, 2.5);
    const step = unit() === 'lb' ? 10 : 5;
    const lo = Math.max(0, Math.floor((lo0 - pad) / step) * step);
    let hi = Math.ceil((hi0 + pad) / step) * step;
    if (((hi - lo) / step) % 2) hi += step; // keeps the middle gridline on a round number
    const t0 = new Date(pts[0].date + 'T00:00:00').getTime();
    const t1 = new Date(pts[pts.length - 1].date + 'T00:00:00').getTime();
    const span = Math.max(t1 - t0, 1);
    const x = (iso) => (t1 === t0 ? (L + (W - R)) / 2 : L + ((new Date(iso + 'T00:00:00').getTime() - t0) / span) * (W - L - R));
    const y = (v) => T + (1 - (v - lo) / (hi - lo || 1)) * (H - T - B);
    const ticks = [lo, Math.round((lo + hi) / 2), hi];
    const grid = ticks.map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 6}" y="${y(v) + 4}" class="axis" text-anchor="end">${v}</text>`).join('');
    const xl = `<text x="${L}" y="${H - 8}" class="axis">${esc(fmtShort(pts[0].date))}</text>` +
      (t1 !== t0 ? `<text x="${W - R}" y="${H - 8}" class="axis" text-anchor="end">${esc(fmtShort(pts[pts.length - 1].date))}</text>` : '');
    const path = (k) => pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.date).toFixed(1)},${y(dv(p[k])).toFixed(1)}`).join(' ');
    const c1 = SERIES_COLORS[0], c2 = SERIES_COLORS[1];
    const topDots = pts.map((p) => `<circle cx="${x(p.date).toFixed(1)}" cy="${y(dv(p.top)).toFixed(1)}" r="3" fill="${c2}"><title>Top set ${esc(fmtW(p.top))} · ${esc(fmtDate(p.date))}</title></circle>`).join('');
    const e1Dots = pts.map((p) => `<circle cx="${x(p.date).toFixed(1)}" cy="${y(dv(p.e1)).toFixed(1)}" r="${p.pr ? 5 : 3.5}" fill="${p.pr ? c1 : 'var(--surface)'}" stroke="${c1}" stroke-width="2"><title>Est. 1RM ${esc(fmtW(p.e1))} · ${esc(fmtDate(p.date))}</title></circle>`).join('');
    return `<figure class="chart" aria-label="Estimated 1RM over time">
      <svg viewBox="0 0 ${W} ${H}" role="img">${grid}${xl}
        <path d="${path('top')}" fill="none" stroke="${c2}" stroke-width="2" stroke-dasharray="5 5" stroke-linejoin="round"/>${topDots}
        <path d="${path('e1')}" fill="none" stroke="${c1}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${e1Dots}
      </svg>
      <figcaption class="legend"><span class="lg"><i style="background:${c1}"></i>Est. 1RM</span><span class="lg"><i style="background:${c2}"></i>Top set</span><span class="lg muted">Filled dot = 1RM PR · ${unitLabel()}</span></figcaption>
    </figure>`;
  }

  /* ---------- Lift guide: technique and muscle map ---------- */
  const ANATOMY = window.NEXTREP_ANATOMY || { front: {}, back: {} };
  // Default guide for a lift: by its built-in key, or by name when it was added by hand.
  const defaultGuide = (l) => {
    const g = GUIDE.get(l.key); if (g || l.key) return g;
    const c = canon(l.name); const it = libItems.lifts.find((x) => [x.name, ...x.also].some((n) => canon(n) === c));
    return it ? GUIDE.get(it.key) : null;
  };
  const liftGuide = (l) => {
    const d = defaultGuide(l) || { howTo: '', primary: [], secondary: [] }; const m = l.muscles || d;
    return { howTo: l.howTo === null || l.howTo === undefined ? d.howTo : l.howTo, primary: m.primary, secondary: m.secondary };
  };
  const muscleNames = (a) => a.map((m) => GUIDE.MUSCLES[m]).join(', ');
  function muscleMapSVG(g) {
    const cls = (m) => (g.primary.includes(m) ? ' class="m1"' : g.secondary.includes(m) ? ' class="m2"' : '');
    const side = (k, box, label) => `<div class="mm-side"><svg viewBox="${box}" aria-hidden="true" focusable="false">${Object.entries(ANATOMY[k]).map(([m, d]) => `<path${cls(m)}${m ? ` data-m="${m}"` : ''} d="${d}"/>`).join('')}</svg><span>${label}</span></div>`;
    return `<div class="mm-body" role="img" aria-label="Muscle map. Primary: ${esc(muscleNames(g.primary) || 'none')}. Secondary: ${esc(muscleNames(g.secondary) || 'none')}.">${side('front', '40 80 644 1290', 'Front')}${side('back', '764 80 644 1290', 'Back')}</div>`;
  }
  function guideHTML(g, editBtn = '') {
    const has = g.primary.length || g.secondary.length;
    return `<section class="howto mm" aria-label="Muscles used"><div class="howto-head"><h3>Muscles used</h3>${editBtn}</div>
        ${muscleMapSVG(g)}
        ${has ? `<dl class="mm-key"><div><dt><i class="k1"></i>Primary</dt><dd>${esc(muscleNames(g.primary) || 'None')}</dd></div><div><dt><i class="k2"></i>Secondary</dt><dd>${esc(muscleNames(g.secondary) || 'None')}</dd></div></dl>` : `<p class="howto-empty">No muscles marked yet.${editBtn ? ' Tap Edit to choose them.' : ''}</p>`}</section>
      <section class="howto" aria-label="How to do it"><div class="howto-head"><h3>How to do it</h3></div>
        <div class="howto-body">${g.howTo ? formatHowTo(g.howTo) : `<p class="howto-empty">No technique notes yet.${editBtn ? ' Tap Edit to add your own.' : ''}</p>`}</div></section>`;
  }

  /* ---------- Lift log: actions ---------- */
  const liftByName = (n) => state.lifts.find((l) => norm(l.name) === norm(n))
    || state.lifts.find((l) => OLD_LIFT_NAMES[l.key] && norm(OLD_LIFT_NAMES[l.key]) === norm(n));
  const findLift = (id) => state.lifts.find((l) => l.id === id);
  const onMachines = () => state.settings.view === 'machines';
  const pageLifts = () => state.lifts.filter((l) => !!l.machine === onMachines());
  // Which tab an item lives under: machines are stored with the lifts, body exercises with the skills.
  const viewOf = (kind, id) => (kind === 'lifts' && (findLift(id) || {}).machine ? 'machines' : kind === 'skills' ? tabOfSkill(findSkill(id) || {}) : kind);

  function deleteLift(id) {
    const l = findLift(id); if (!l) return;
    const doIt = () => {
      const idx = state.lifts.indexOf(l);
      state.lifts.splice(idx, 1); save(); closeSheet(); render();
      toast(`Deleted ${esc(l.name)}`, () => { state.lifts.splice(idx, 0, l); save(); render(); });
    };
    if (!l.sessions.length) { doIt(); return; }
    confirmSheet({ title: `Delete ${l.name}?`, body: `This removes the lift and its ${l.sessions.length} logged session${l.sessions.length === 1 ? '' : 's'}. You can undo right after.`,
      confirmLabel: 'Delete lift', danger: true, onConfirm: doIt });
  }

  function liftSheet(id, newName = '', asMachine = false) {
    const isNew = !id;
    const l = isNew ? null : findLift(id);
    if (!isNew && !l) return;
    openSheet(`
      <h2 id="sheetTitle">${isNew ? (asMachine ? 'Add machine' : 'Add lift') : l.machine ? 'Machine settings' : 'Lift settings'}</h2>
      <p class="muted">${isNew ? asMachine ? 'Any gym machine you want to track.' : 'Any barbell or dumbbell lift you want to track.' : esc(l.name)}</p>
      <label class="field"><span>Name</span><input id="l-name" value="${esc(l ? l.name : newName)}" placeholder="${asMachine ? 'e.g. Leg press' : 'e.g. Front squat'}" autocomplete="off"></label>
      <label class="field"><span>Notes (optional)</span><textarea id="l-notes" placeholder="e.g. Belt from 80% · high-bar · hook grip">${esc(l ? l.notes : '')}</textarea></label>
      <label class="check-row"><input id="l-hand" type="checkbox" ${l && l.perHand ? 'checked' : ''}><span>Log weight per hand (dumbbells)</span></label>
      ${isNew ? '' : `<label class="check-row"><input id="l-machine" type="checkbox" ${l.machine ? 'checked' : ''}><span>This is a machine (shows under Machines)</span></label>`}
      <div class="sheet-actions"><button class="btn" data-x="cancel">Cancel</button><button class="btn primary" data-x="save" ${isNew ? '' : 'data-edit'}>${isNew ? (asMachine ? 'Add machine' : 'Add lift') : 'Save'}</button></div>
      ${isNew ? '' : `<div class="divider"></div><button class="btn danger block" data-x="delete">${I.trash} Delete ${l.machine ? 'machine' : 'lift'}</button>`}
    `, (root) => {
      root.querySelector('[data-x=cancel]').onclick = closeSheet;
      root.querySelector('[data-x=save]').onclick = () => {
        const name = root.querySelector('#l-name').value.trim();
        if (!name) { root.querySelector('#l-name').focus(); return; }
        if (nameTaken('lifts', root.querySelector('#l-name'), l)) return;
        const notes = root.querySelector('#l-notes').value.trim(); const perHand = root.querySelector('#l-hand').checked;
        const machine = isNew ? asMachine : root.querySelector('#l-machine').checked; // new items follow the tab they were added from
        const tab = machine ? 'machines' : 'lifts';
        if (isNew) {
          const nl = blankLift({ name, notes, perHand, machine }); state.lifts.push(nl); ui.detail[tab] = nl.id; state.settings.view = tab; ui.liftEditing = false;
          save(); closeSheet(); render(); toast(`Added ${esc(name)}`);
        } else {
          if (!!l.machine !== machine && ui.detail[state.settings.view] === l.id) { ui.detail[state.settings.view] = null; ui.detail[tab] = l.id; state.settings.view = tab; }
          if (machine) l.machine = true; else delete l.machine; l.name = name; l.notes = notes; l.perHand = perHand; save(); closeSheet(); render(); toast('Lift updated'); }
      };
      if (!isNew) root.querySelector('[data-x=delete]').onclick = () => { closeSheet(); deleteLift(l.id); };
      setTimeout(() => root.querySelector('#l-name')?.focus(), 50);
    });
  }

  function setRowHTML(i, reps, disp, origKg) {
    return `<div class="set-row" data-orig-kg="${origKg ?? ''}" data-orig-disp="${esc(disp)}">
      <span class="set-n">${i + 1}</span>
      <input class="s-reps" type="number" inputmode="numeric" min="1" step="1" value="${esc(reps)}" placeholder="Reps" aria-label="Reps, set ${i + 1}">
      <input class="s-kg" type="number" inputmode="decimal" min="0" step="0.5" value="${esc(disp)}" placeholder="${unitLabel()}" aria-label="Weight in ${unitLabel()}, set ${i + 1}">
      <button type="button" class="mini danger" data-x="rm-set" aria-label="Remove set ${i + 1}">${I.trash}</button>
    </div>`;
  }

  function sessionSheet(liftId, sessionId, preset) {
    const l = findLift(liftId); if (!l) return;
    const isNew = !sessionId;
    const existing = isNew ? null : l.sessions.find((s) => s.id === sessionId);
    if (!isNew && !existing) return;
    const prev = lastSession(l);
    const sets = existing ? existing.sets : preset ? preset.sets : [{ reps: '', kg: null }];
    const rows = sets.map((x, i) => setRowHTML(i, x.reps, x.kg === null ? '' : round1(kgToDisplay(x.kg)), x.kg === null ? '' : x.kg)).join('');
    openSheet(`
      <h2 id="sheetTitle">${isNew ? 'Log session' : 'Edit session'}</h2>
      <p class="muted">${esc(l.name)}${isNew && prev ? ` · last time: ${esc(fmtSets(prev.sets) + handTxt(l))}` : ''}</p>${l.perHand ? '\n      <p class="hint-line">Enter the weight of one dumbbell, not the pair.</p>' : ''}
      <label class="field"><span>Date</span><input id="s-date" type="date" value="${esc(existing ? existing.date : todayISO())}" max="${todayISO()}"></label>
      <div class="field"><span>Sets — reps and weight (${unitLabel()}${handTxt(l)})</span>
        <div class="set-head"><span>#</span><span>Reps</span><span>Weight${handTxt(l)}</span><span></span></div>
        <div id="setRows">${rows}</div>
        <button type="button" class="btn sm block" data-x="add-set">${I.plus} Add set <span class="muted-inline">(copies the last one)</span></button>
      </div>
      <div class="e1-preview" id="e1Prev"></div>
      ${feelField()}
      <label class="field"><span>Add Note (optional)</span><textarea id="s-note" class="note" rows="1" placeholder="e.g. go deeper, heels flat, go heavier" autocomplete="off">${esc(existing ? existing.note : '')}</textarea></label>
      <div class="sheet-actions"><button class="btn" data-x="cancel">Cancel</button><button class="btn primary" data-x="save" ${isNew ? '' : 'data-edit'}>${isNew ? 'Save' : 'Save changes'}</button></div>
      ${isNew ? '' : `<div class="divider"></div><button class="btn danger block" data-x="delete">${I.trash} Delete session</button>`}
    `, (root) => {
      const feel = mountFeel(root, existing && existing.feel);
      const box = root.querySelector('#setRows');
      const renumber = () => box.querySelectorAll('.set-row').forEach((r, i) => { r.querySelector('.set-n').textContent = i + 1; });
      const readSets = () => [...box.querySelectorAll('.set-row')].map((r) => {
        const reps = Math.round(Number(r.querySelector('.s-reps').value));
        const raw = r.querySelector('.s-kg').value.trim();
        if (!(reps > 0)) return null;
        // Keep the exact stored kg when the shown number wasn't changed.
        const kg = r.dataset.origKg !== '' && raw === String(r.dataset.origDisp) ? Number(r.dataset.origKg) : Math.max(0, displayToKg(Number(raw) || 0));
        return { reps, kg };
      }).filter(Boolean);
      const preview = () => {
        const s = readSets();
        root.querySelector('#e1Prev').innerHTML = s.length ? `<span class="ind-rm">Est. 1RM</span> from these sets: <b class="ind-rm">${esc(fmtW(Math.max(...s.map((x) => e1rm(x.kg, x.reps)))) + handTxt(l))}</b>` : '';
      };
      box.addEventListener('input', preview);
      box.addEventListener('click', (ev) => {
        const b = ev.target.closest('[data-x=rm-set]'); if (!b) return;
        if (box.children.length > 1) b.closest('.set-row').remove(); else { b.closest('.set-row').querySelectorAll('input').forEach((i) => { i.value = ''; }); }
        renumber(); preview();
      });
      root.querySelector('[data-x=add-set]').onclick = () => {
        const rowsEl = box.querySelectorAll('.set-row');
        const last = rowsEl[rowsEl.length - 1];
        const reps = last ? last.querySelector('.s-reps').value : '';
        const disp = last ? last.querySelector('.s-kg').value : '';
        const origKg = last && disp === String(last.dataset.origDisp) ? last.dataset.origKg : '';
        box.insertAdjacentHTML('beforeend', setRowHTML(rowsEl.length, reps, disp, origKg));
        renumber(); preview();
        const nr = box.lastElementChild.querySelector('.s-reps'); if (!reps) nr.focus();
      };
      root.querySelector('[data-x=cancel]').onclick = closeSheet;
      root.querySelector('[data-x=save]').onclick = () => {
        const s = readSets();
        if (!s.length) { box.querySelector('.s-reps').focus(); toast('Add at least one set with reps'); return; }
        const entry = existing || { id: uid() };
        Object.assign(entry, { date: root.querySelector('#s-date').value || todayISO(), note: root.querySelector('#s-note').value.trim(), sets: s, feel: feel() });
        if (isNew) l.sessions.push(entry);
        if (preset) preset.onSaved(entry);
        save(); closeSheet(); render();
        const r = rankedSessions(l).find((e) => e.id === entry.id) || {};
        if (isNew) {
          const undo = () => { l.sessions = l.sessions.filter((x) => x !== entry); save(); render(); };
          if (r.status === 'pr') toast(`<span class="pr-badge big">PR</span> New est. 1RM · ${esc(fmtW(r.e1) + handTxt(l))}`, undo, 'pr');
          else if (r.repPRs && r.repPRs.length) toast(`<span class="pr-badge big">PR</span> New ${r.repPRs.map((n) => n + 'RM').join(', ')}`, undo, 'pr');
          else toast(r.status === 'first' ? 'First session logged' : 'Session logged', undo);
        } else toast('Session updated');
      };
      if (!isNew) root.querySelector('[data-x=delete]').onclick = () => {
        deleteSession(l, existing);
      };
      preview();
      if (isNew && !preset) setTimeout(() => box.querySelector('.s-reps')?.focus(), 50);
    });
  }

  /* ---------- Body metrics: model + derived ---------- */
  // state.body.entries: one per date { id, date, kg|null, waistCm|null, bodyFat|null, note }
  const CM_PER_IN = 2.54;
  const lenUnit = () => (unit() === 'lb' ? 'in' : 'cm'); // waist follows the kg/lbs toggle: kg → cm, lbs → in
  const cmToDisplay = (cm) => (unit() === 'lb' ? cm / CM_PER_IN : cm);
  const displayToCm = (v) => (unit() === 'lb' ? v * CM_PER_IN : v);
  const fmtLen = (cm) => `${round1(cmToDisplay(cm)).toLocaleString('en', { maximumFractionDigits: 1 })}\u00a0${lenUnit()}`;
  const fmtPct = (p) => `${round1(p).toLocaleString('en', { maximumFractionDigits: 1 })}%`;
  const fmtX = (r) => `${r.toFixed(2)}×`;
  // Function declaration (hoisted): used by normalize() when saved data loads at startup.
  function posNum(v, max) { const n = Number(v); return v !== null && v !== undefined && v !== '' && Number.isFinite(n) && n > 0 && n <= max ? n : null; }

  function normalizeBody(src, out) {
    const b = src.body || {};
    const byDate = new Map();
    (Array.isArray(b.entries) ? b.entries : []).forEach((e) => {
      const x = { id: e.id || uid(), date: String(e.date || todayISO()).slice(0, 10),
        kg: posNum(e.kg, 700), waistCm: posNum(e.waistCm, 400), bodyFat: posNum(e.bodyFat, 80), note: String(e.note || '') };
      if (x.kg === null && x.waistCm === null && x.bodyFat === null) return;
      const cur = byDate.get(x.date);
      if (!cur) byDate.set(x.date, x);
      else ['kg', 'waistCm', 'bodyFat'].forEach((k) => { if (x[k] !== null) cur[k] = x[k]; }); // merge same-day duplicates
    });
    out.body = {
      entries: [...byDate.values()].sort((a, b2) => a.date.localeCompare(b2.date)),
      strengthLift: typeof b.strengthLift === 'string' ? b.strengthLift : 'total',
    };
  }

  const bmSorted = () => state.body.entries.slice().sort((a, b) => a.date.localeCompare(b.date));
  const weighIns = () => bmSorted().filter((e) => e.kg !== null);
  // 7-day moving average: mean of weigh-ins in the 7 calendar days ending on each weigh-in date.
  function movingAvg(list) {
    return list.map((e, i) => {
      let sum = 0, n = 0;
      for (let j = i; j >= 0 && daysBetween(list[j].date, e.date) <= 6; j--) { sum += list[j].kg; n++; }
      return { date: e.date, kg: e.kg, avg: sum / n, n };
    });
  }
  const latestWeighIn = () => { const w = weighIns(); return w.length ? w[w.length - 1] : null; };
  // Bodyweight to use on a given date: latest 7-day average on or before it.
  function bodyweightAt(iso, ma) {
    let v = null;
    for (const p of ma) { if (p.date <= iso) v = p.avg; else break; }
    return v;
  }
  const latestOf = (k) => { const l = bmSorted().filter((e) => e[k] !== null); return l.length ? l[l.length - 1] : null; };

  // Strength-to-bodyweight: best estimated 1RM to date ÷ 7-day average bodyweight.
  const TOTAL_KEYS = ['squat', 'ohp', 'deadlift'];
  const totalLifts = () => TOTAL_KEYS.map((k) => state.lifts.find((l) => l.key === k)).filter(Boolean);
  function strengthOptions() {
    const opts = [];
    const tl = totalLifts();
    if (tl.length === TOTAL_KEYS.length) opts.push({ id: 'total', label: `Total: ${tl.map((l) => l.name).join(' + ')}`, lifts: tl });
    ratioLifts().forEach((l) => opts.push({ id: l.id, label: l.name + (l.perHand ? ' (per hand)' : ''), lifts: [l] }));
    return opts;
  }
  function strengthChoice() {
    const opts = strengthOptions();
    const has = (o) => o.lifts.every((l) => l.sessions.length);
    let o = opts.find((x) => x.id === state.body.strengthLift);
    if (!o || (!has(o) && opts.some(has))) o = opts.find(has) || o || opts[0];
    return { opts, o };
  }
  function strengthSeries(o, ma) {
    if (!o || !ma.length || !o.lifts.every((l) => l.sessions.length)) return [];
    const sess = o.lifts.map((l) => l.sessions.map((s) => ({ date: s.date, e1: sessionE1(s) })));
    const dates = [...new Set([...ma.map((p) => p.date), ...sess.flat().map((s) => s.date)])].sort();
    const out = [];
    dates.forEach((d) => {
      const bw = bodyweightAt(d, ma); if (!bw) return;
      let total = 0;
      for (const list of sess) {
        const best = Math.max(0, ...list.filter((s) => s.date <= d).map((s) => s.e1));
        if (!best) return; // not all lifts logged yet at this date
        total += best;
      }
      out.push({ date: d, v: total / bw, total, bw });
    });
    return out;
  }

  /* ---------- Generic line chart (inline SVG) ---------- */
  function niceStep(span) {
    const raw = Math.max(span, 1e-6) / 2;
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    return [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw);
  }
  // series: [{ pts:[{date, v, title, hi}], color, width, dash, dot:'ring'|'dim'|'none', line:true }]
  function lineChart({ series, fmtTick, label, minStep, steps }) {
    const W = 600, H = 220, L = 52, R = 14, T = 14, B = 28;
    const all = series.flatMap((s) => s.pts);
    const vals = all.map((p) => p.v);
    const lo0 = Math.min(...vals), hi0 = Math.max(...vals);
    const padV = Math.max((hi0 - lo0) * 0.15, minStep || Math.abs(hi0) * 0.01);
    const need = hi0 - lo0 + 2 * padV;
    const step = (steps && steps.find((x) => x >= need / 2)) || Math.max(niceStep(need), minStep || 0);
    const lo0r = Math.floor((lo0 - padV) / step) * step;
    const lo = steps ? Math.max(0, lo0r) : lo0r;
    let hi = Math.ceil((hi0 + padV) / step) * step;
    if (Math.round((hi - lo) / step) % 2) hi += step;
    const dates = all.map((p) => p.date).sort();
    const ts = (iso) => new Date(iso + 'T00:00:00').getTime();
    const t0 = ts(dates[0]), t1 = ts(dates[dates.length - 1]);
    const x = (iso) => (t1 === t0 ? (L + W - R) / 2 : L + ((ts(iso) - t0) / (t1 - t0)) * (W - L - R));
    const y = (v) => T + (1 - (v - lo) / (hi - lo || 1)) * (H - T - B);
    const ticks = [lo, (lo + hi) / 2, hi].map((v) => Number(v.toFixed(4)));
    const grid = ticks.map((v) => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="grid"/><text x="${L - 6}" y="${y(v) + 4}" class="axis" text-anchor="end">${esc(fmtTick(v))}</text>`).join('');
    const xl = `<text x="${L}" y="${H - 8}" class="axis">${esc(fmtShort(dates[0]))}</text>` +
      (t1 !== t0 ? `<text x="${W - R}" y="${H - 8}" class="axis" text-anchor="end">${esc(fmtShort(dates[dates.length - 1]))}</text>` : '');
    const body = series.map((s) => {
      const line = s.line !== false && s.pts.length > 1
        ? `<path d="${s.pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.date).toFixed(1)},${y(p.v).toFixed(1)}`).join(' ')}" fill="none" stroke="${s.color}" stroke-width="${s.width || 2.5}" ${s.dash ? `stroke-dasharray="${s.dash}"` : ''} stroke-linejoin="round" stroke-linecap="round"/>` : '';
      const dots = s.dot === 'none' && s.pts.length > 1 ? '' : s.pts.map((p) => {
        const cx = x(p.date).toFixed(1), cy = y(p.v).toFixed(1);
        const t = p.title ? `<title>${esc(p.title)}</title>` : '';
        if (s.dot === 'dim') return `<circle cx="${cx}" cy="${cy}" r="3" fill="${s.color}" opacity=".55">${t}</circle>`;
        return `<circle cx="${cx}" cy="${cy}" r="${p.hi ? 5 : 3.5}" fill="${p.hi ? s.color : 'var(--surface)'}" stroke="${s.color}" stroke-width="2">${t}</circle>`;
      }).join('');
      return line + dots;
    }).join('');
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">${grid}${xl}${body}</svg>`;
  }

  /* ---------- Body metrics: render ---------- */
  const BM_RANGES = [['30', '30 days'], ['90', '90 days'], ['365', '1 year'], ['all', 'All']];
  const rangeStart = () => {
    const r = ui.bmRange || '90';
    if (r === 'all') return '';
    const d = new Date(); d.setDate(d.getDate() - Number(r) + 1); return isoOf(d);
  };
  const inRange = (pts) => { const s = rangeStart(); return pts.filter((p) => p.date >= s); };
  const signed = (n, f) => `${n > 0 ? '+' : n < 0 ? '−' : '±'}${f(Math.abs(n))}`;

  const bmRangeSel = () => `<div class="seg" role="group" aria-label="Chart range">${BM_RANGES.map(([k, l]) =>
      `<button type="button" data-act="bm-range" data-range="${k}" class="${(ui.bmRange || '90') === k ? 'on' : ''}" aria-pressed="${(ui.bmRange || '90') === k}">${l}</button>`).join('')}</div>`;
  function renderBodyPage() {
    const ents = bmSorted();
    const ma = movingAvg(weighIns());
    const todayEntry = ents.find((e) => e.date === todayISO());
    const head = `
      <div class="section-head">
        <div>
          <h1 class="page-title">Body metrics</h1>
          <p class="page-sub">${ents.length} entr${ents.length === 1 ? 'y' : 'ies'}${ma.length ? ` · ${ma.length} weigh-in${ma.length === 1 ? '' : 's'}` : ''}</p>
        </div>
        <button class="btn sm primary" data-act="bm-log">${todayEntry ? I.pencil + ' Today' : I.plus + ' Log today'}</button>
      </div>`;
    if (!ents.length) {
      return `${head}<div class="card"><div class="empty-reps" style="border-top:0">
        <p><b>No entries yet.</b></p>
        <p>Log your bodyweight each morning. The chart smooths daily ups and downs with a 7-day average. Waist and body fat are optional.</p>
        <p>Once you have weigh-ins and lift sessions, the strength-to-bodyweight trend appears on the Ratios page.</p></div></div>
        <p class="footnote">Weights shown in ${unitLabel()}, waist in ${lenUnit()} · stored in kg and cm</p>`;
    }
    return `${head}${renderBmSummary(ma)}
      <div class="range-row">${bmRangeSel()}</div>
      ${renderBmWeight(ma)}
      ${renderBmAux()}
      ${renderBmHistory(ents)}
      <p class="footnote">7-day average = mean of your weigh-ins in the past 7 days · weights in ${unitLabel()}, waist in ${lenUnit()} · stored in kg and cm</p>`;
  }

  function renderBmSummary(ma) {
    const last = ma[ma.length - 1];
    let trend = '';
    if (last) {
      const ref = new Date(last.date + 'T00:00:00'); ref.setDate(ref.getDate() - 30);
      const prev = bodyweightAt(isoOf(ref), ma);
      if (prev) { const d = kgToDisplay(last.avg) - kgToDisplay(prev); trend = `${signed(round1(d), (n) => n.toLocaleString('en', { maximumFractionDigits: 1 }))} ${unitLabel()} vs 30 days ago`; }
    }
    const w = latestOf('waistCm'), bf = latestOf('bodyFat');
    const tile = (lbl, val, sub) => `<div class="stat"><span class="stat-l">${lbl}</span><span class="stat-v">${val}</span><span class="stat-s">${sub || '&nbsp;'}</span></div>`;
    return `<section class="card stat-card" aria-label="Latest body metrics"><div class="stat-grid">
      ${last ? tile('Latest weight', `${fmtNum(last.kg)}<small>${unitLabel()}</small>`, esc(relDays(last.date))) : tile('Latest weight', '—', 'No weigh-ins yet')}
      ${last ? tile('7-day average', `${fmtNum(last.avg)}<small>${unitLabel()}</small>`, esc(trend || `${last.n} weigh-in${last.n === 1 ? '' : 's'} this week`)) : ''}
      ${w ? tile('Waist', `${round1(cmToDisplay(w.waistCm)).toLocaleString('en', { maximumFractionDigits: 1 })}<small>${lenUnit()}</small>`, esc(fmtShort(w.date))) : ''}
      ${bf ? tile('Body fat', `${round1(bf.bodyFat)}<small>%</small>`, esc(fmtShort(bf.date))) : ''}
    </div></section>`;
  }

  function renderBmWeight(ma) {
    const pts = inRange(ma);
    let inner;
    if (!ma.length) inner = '<p class="chart-empty">Log a bodyweight to start the chart.</p>';
    else if (!pts.length) inner = '<p class="chart-empty">No weigh-ins in this range.</p>';
    else {
      const c1 = SERIES_COLORS[0], c2 = SERIES_COLORS[1];
      inner = `<figure class="chart">${lineChart({
        label: 'Bodyweight and 7-day average', minStep: unit() === 'lb' ? 1 : 0.5,
        fmtTick: (v) => v.toLocaleString('en', { maximumFractionDigits: 1 }),
        series: [
          { pts: pts.map((p) => ({ date: p.date, v: kgToDisplay(p.kg), title: `${fmtW(p.kg)} · ${fmtDate(p.date)}` })), color: c2, dot: 'dim', line: false },
          { pts: pts.map((p) => ({ date: p.date, v: kgToDisplay(p.avg), title: `7-day avg ${fmtW(p.avg)} · ${fmtDate(p.date)}` })), color: c1, dot: 'none', width: 3 },
        ] })}
        <figcaption class="legend"><span class="lg"><i style="background:${c1}"></i>7-day average</span><span class="lg"><i style="background:${c2};opacity:.6"></i>Daily weigh-in</span><span class="lg muted">${unitLabel()}</span></figcaption></figure>`;
    }
    return `<section class="card chart-card" aria-labelledby="bmW"><div class="chart-head"><h2 class="card-title" id="bmW">Bodyweight</h2></div>${inner}</section>`;
  }

  function renderBmStrength(ma) {
    const { opts, o } = strengthChoice();
    const sel = opts.length ? `<label class="mini-select"><span class="sr">Lift</span><select data-change="bm-strength">${opts.map((x) =>
      `<option value="${x.id}" ${o && x.id === o.id ? 'selected' : ''}>${esc(x.label)}${x.lifts.every((l) => l.sessions.length) ? '' : ' (no sessions)'}</option>`).join('')}</select></label>` : '';
    const full = strengthSeries(o, ma);
    const pts = inRange(full);
    let inner, stat = '';
    if (!opts.length) inner = '<p class="chart-empty">Add a lift in the Lifts tab to see this trend.</p>';
    else if (!ma.length) inner = '<p class="chart-empty">Log a bodyweight to see strength relative to bodyweight.</p>';
    else if (!o.lifts.every((l) => l.sessions.length)) inner = `<p class="chart-empty">Log ${o.lifts.filter((l) => !l.sessions.length).map((l) => esc(l.name)).join(', ')} in the Lifts tab to see this trend.</p>`;
    else if (!full.length) inner = '<p class="chart-empty">Log a bodyweight on or before your lift sessions to see this trend.</p>';
    else if (!pts.length) inner = '<p class="chart-empty">No data in this range.</p>';
    else {
      const last = pts[pts.length - 1], first = pts[0];
      stat = `<p class="chart-stat"><b>${fmtX(last.v)}</b> bodyweight <span class="muted-inline">· ${esc(fmtW(last.total))} ÷ ${esc(fmtW(last.bw))}${pts.length > 1 ? ` · ${signed(last.v - first.v, (n) => n.toFixed(2))} in range` : ''}</span></p>`;
      const c = SERIES_COLORS[2];
      inner = `<figure class="chart">${lineChart({
        label: 'Strength to bodyweight ratio over time', minStep: 0.05,
        fmtTick: (v) => `${v.toFixed(2)}×`,
        series: [{ pts: pts.map((p) => ({ date: p.date, v: p.v, title: `${fmtX(p.v)} · ${fmtW(p.total)} ÷ ${fmtW(p.bw)} · ${fmtDate(p.date)}` })), color: c, dot: pts.length > 40 ? 'none' : 'ring' }] })}
        <figcaption class="legend"><span class="lg"><i style="background:${c}"></i>Best est. 1RM to date ÷ 7-day avg bodyweight</span></figcaption></figure>`;
    }
    return `<section class="card chart-card" aria-labelledby="bmS"><div class="chart-head"><h2 class="card-title" id="bmS">Strength to bodyweight</h2>${sel}</div>${stat}${inner}</section>`;
  }

  function renderBmAux() {
    const ents = bmSorted();
    const hasW = ents.some((e) => e.waistCm !== null), hasB = ents.some((e) => e.bodyFat !== null);
    if (!hasW && !hasB) {
      return `<section class="card chart-card"><div class="chart-head"><h2 class="card-title">Waist and body fat</h2></div>
        <p class="chart-empty">Optional. Add a waist measurement or body-fat % when you log an entry and the trend shows here.</p></section>`;
    }
    let k = ui.bmAux || 'waist';
    if (k === 'waist' && !hasW) k = 'bf';
    if (k === 'bf' && !hasB) k = 'waist';
    const field = k === 'waist' ? 'waistCm' : 'bodyFat';
    const pts = inRange(ents.filter((e) => e[field] !== null));
    const tabs = `<div class="seg sm" role="group" aria-label="Measurement">
      <button type="button" data-act="bm-aux" data-aux="waist" class="${k === 'waist' ? 'on' : ''}" ${hasW ? '' : 'disabled'}>Waist</button>
      <button type="button" data-act="bm-aux" data-aux="bf" class="${k === 'bf' ? 'on' : ''}" ${hasB ? '' : 'disabled'}>Body fat</button></div>`;
    const c = k === 'waist' ? SERIES_COLORS[4] : SERIES_COLORS[3];
    const inner = !pts.length ? '<p class="chart-empty">No entries in this range.</p>' : `<figure class="chart">${lineChart({
      label: k === 'waist' ? 'Waist over time' : 'Body fat over time', minStep: k === 'waist' ? 0.5 : 0.5,
      fmtTick: (v) => (k === 'waist' ? v.toLocaleString('en', { maximumFractionDigits: 1 }) : `${v.toLocaleString('en', { maximumFractionDigits: 1 })}%`),
      series: [{ pts: pts.map((e) => ({ date: e.date, v: k === 'waist' ? cmToDisplay(e.waistCm) : e.bodyFat,
        title: `${k === 'waist' ? fmtLen(e.waistCm) : fmtPct(e.bodyFat)} · ${fmtDate(e.date)}` })), color: c, dot: 'ring' }] })}
      <figcaption class="legend"><span class="lg"><i style="background:${c}"></i>${k === 'waist' ? `Waist (${lenUnit()})` : 'Body fat (%)'}</span></figcaption></figure>`;
    return `<section class="card chart-card" aria-labelledby="bmA"><div class="chart-head"><h2 class="card-title" id="bmA">Waist and body fat</h2>${tabs}</div>${inner}</section>`;
  }

  function renderBmHistory(ents) {
    const list = ents.slice().reverse();
    const shown = ui.bmAll ? list : list.slice(0, 14);
    const prevKg = (e) => { const i = ents.indexOf(e); for (let j = i - 1; j >= 0; j--) if (ents[j].kg !== null) return ents[j].kg; return null; };
    return `<section class="card" aria-labelledby="bmH"><div class="chart-head"><h2 class="card-title" id="bmH">History</h2></div>
      <ul class="rep-list bm-list prog-list" data-hold="body">${shown.map((e) => {
        const p = e.kg !== null ? prevKg(e) : null;
        const d = p !== null ? round1(kgToDisplay(e.kg) - kgToDisplay(p)) : null;
        const extras = [e.waistCm !== null ? `Waist ${fmtLen(e.waistCm)}` : '', e.bodyFat !== null ? `${fmtPct(e.bodyFat)} body fat` : '', e.note].filter(Boolean);
        return `<li class="prog-item" data-prog="${e.id}"><button type="button" class="prog-del" data-act="swipe-del" data-id="${e.id}" tabindex="-1" aria-hidden="true"><span>Delete</span></button><button class="prog-row rep-row" data-act="bm-edit" data-entry="${e.id}">
          <span class="rep-n lift-n">${e.kg !== null ? `${fmtNum(e.kg)}<small>${unitLabel()}</small>` : '<span class="muted-inline">—</span>'}</span>
          <span class="rep-text"><span class="rep-m">${esc(fmtDate(e.date))}${d !== null && d !== 0 ? ` <span class="delta ${d < 0 ? 'down' : 'up'}">${signed(d, (n) => n.toLocaleString('en', { maximumFractionDigits: 1 }))}</span>` : ''}</span>
          ${extras.length ? `<span class="rep-note">${esc(extras.join(' · '))}</span>` : ''}</span></button></li>`;
      }).join('')}</ul><p class="hint-line prog-hint in-card">Swipe left to delete.</p>
      ${list.length > shown.length ? `<div class="add-row"><button class="btn block sm" data-act="bm-all">Show all ${list.length} entries</button></div>` : ''}
    </section>`;
  }

  /* ---------- Body metrics: entry sheet ---------- */
  function bmSheet(entryId) {
    const today = todayISO();
    const existing = entryId ? state.body.entries.find((e) => e.id === entryId) : state.body.entries.find((e) => e.date === today);
    const isNew = !existing;
    const last = latestWeighIn();
    const dispKg = existing && existing.kg !== null ? round1(kgToDisplay(existing.kg)) : '';
    const dispW = existing && existing.waistCm !== null ? round1(cmToDisplay(existing.waistCm)) : '';
    openSheet(`
      <h2 id="sheetTitle">${isNew ? 'Log body metrics' : 'Edit entry'}</h2>
      <p class="muted">${isNew && last ? `Last weigh-in: ${esc(fmtW(last.kg))} · ${esc(fmtDate(last.date))}` : 'One entry per day. Fill in what you measured.'}</p>
      <label class="field"><span>Date</span><input id="b-date" type="date" value="${esc(existing ? existing.date : today)}" max="${today}"></label>
      <label class="field"><span>Bodyweight (${unitLabel()})</span><input id="b-kg" type="number" inputmode="decimal" min="0" step="0.1" value="${esc(dispKg)}" placeholder="e.g. ${unit() === 'lb' ? '180.4' : '81.8'}"></label>
      <div class="row">
        <label class="field"><span>Waist (${lenUnit()}) · optional</span><input id="b-waist" type="number" inputmode="decimal" min="0" step="0.1" value="${esc(dispW)}" placeholder="${lenUnit()}"></label>
        <label class="field"><span>Body fat (%) · optional</span><input id="b-bf" type="number" inputmode="decimal" min="0" max="80" step="0.1" value="${esc(existing && existing.bodyFat !== null ? existing.bodyFat : '')}" placeholder="%"></label>
      </div>
      <label class="field"><span>Note (optional)</span><input id="b-note" value="${esc(existing ? existing.note : '')}" placeholder="e.g. after travel, morning, fasted" autocomplete="off"></label>
      <div class="sheet-actions"><button class="btn" data-x="cancel">Cancel</button><button class="btn primary" data-x="save" ${isNew ? '' : 'data-edit'}>${isNew ? 'Save' : 'Save changes'}</button></div>
      ${isNew ? '' : `<div class="divider"></div><button class="btn danger block" data-x="delete">${I.trash} Delete entry</button>`}
    `, (root) => {
      const q = (s) => root.querySelector(s);
      root.querySelector('[data-x=cancel]').onclick = closeSheet;
      q('[data-x=save]').onclick = () => {
        const rawKg = q('#b-kg').value.trim(), rawW = q('#b-waist').value.trim(), rawB = q('#b-bf').value.trim();
        // Keep the exact stored value when the shown number wasn't changed (avoids kg↔lb rounding drift).
        const kg = rawKg === '' ? null : (existing && existing.kg !== null && rawKg === String(dispKg) ? existing.kg : posNum(displayToKg(Number(rawKg)), 700));
        const waistCm = rawW === '' ? null : (existing && existing.waistCm !== null && rawW === String(dispW) ? existing.waistCm : posNum(displayToCm(Number(rawW)), 400));
        const bodyFat = rawB === '' ? null : posNum(Number(rawB), 80);
        if ((rawKg && kg === null) || (rawW && waistCm === null) || (rawB && bodyFat === null)) { toast('Check the numbers: they must be above zero (body fat up to 80%)'); return; }
        if (kg === null && waistCm === null && bodyFat === null) { q('#b-kg').focus(); toast('Enter at least one measurement'); return; }
        const date = q('#b-date').value || today;
        const before = JSON.parse(JSON.stringify(state.body.entries));
        const clash = state.body.entries.find((e) => e.date === date && e !== existing);
        if (clash) state.body.entries = state.body.entries.filter((e) => e !== clash);
        const entry = existing || { id: uid() };
        Object.assign(entry, { date, kg, waistCm, bodyFat, note: q('#b-note').value.trim() });
        if (isNew) state.body.entries.push(entry);
        state.body.entries.sort((a, b) => a.date.localeCompare(b.date));
        save(); closeSheet(); render();
        const undo = () => { state.body.entries = before; save(); render(); };
        toast(clash ? `Replaced the entry for ${esc(fmtDate(date))}` : (isNew ? 'Entry saved' : 'Entry updated'), undo);
      };
      if (!isNew) q('[data-x=delete]').onclick = () => {
        deleteBodyEntry(existing);
      };
      if (isNew) setTimeout(() => q('#b-kg')?.focus(), 50);
    });
  }

  /* ---------- Body metrics: CSV ---------- */
  const BODY_HEADERS = ['date', 'bodyweight_kg', 'waist_cm', 'body_fat_pct', 'note'];
  async function exportBodyCSV() {
    const r2 = (n) => (n === null ? '' : Math.round(n * 100) / 100);
    const rows = [BODY_HEADERS.join(',')];
    bmSorted().forEach((e) => rows.push([e.date, r2(e.kg), r2(e.waistCm), r2(e.bodyFat), e.note].map(csvCell).join(',')));
    await deliverFile(`rep-life-body-metrics-${todayISO()}.csv`, 'text/csv', rows.join('\r\n'));
  }

  /* ---------- Strength ratios ---------- */
  // lift.ratioTarget: number (× bodyweight) or null (no target). Defaults below are starting suggestions only.
  const RATIO_BASES = [['e1', 'Est. 1RM'], ['single', 'Best single']];
  const bestSingleOf = (lift) => {
    let best = null;
    lift.sessions.forEach((s) => s.sets.forEach((x) => { if (x.reps === 1 && (!best || x.kg > best.kg)) best = { kg: x.kg, date: s.date }; }));
    return best;
  };
  const ratioBasis = () => (state.settings.ratioBasis === 'single' ? 'single' : 'e1');
  function liftStrength(l) {
    if (ratioBasis() === 'single') { const b = bestSingleOf(l); return b ? { kg: b.kg, date: b.date } : null; }
    const b = bestE1Of(l); return b ? { kg: b.e1, date: b.date } : null;
  }
  const currentBodyweight = () => { const ma = movingAvg(weighIns()); return ma.length ? ma[ma.length - 1] : null; };
  const fmtR = (r) => `${(Math.round(r * 100) / 100).toFixed(2)}×`;

  // Every lift has a ratio row. A machine gets one once it has a session or a target, so unused machines don't fill the page.
  const ratioLifts = () => state.lifts.filter((l) => !l.machine || l.sessions.length || l.ratioTarget);

  function renderRatiosPage() {
    const bw = currentBodyweight();
    const basis = ratioBasis();
    const head = `
      <div class="section-head">
        <div>
          <h1 class="page-title">Strength ratios</h1>
          <p class="page-sub">${bw ? `Bodyweight ${esc(fmtW(bw.avg))} · 7-day average, ${esc(relDays(bw.date))}` : 'Each lift as a multiple of your bodyweight'}</p>
        </div>
      </div>`;
    if (!bw) {
      return `${head}<div class="card"><div class="empty-reps" style="border-top:0">
        <p><b>Log your bodyweight first.</b></p>
        <p>Ratios divide each lift by your 7-day average bodyweight from the Metrics tab.</p>
        <p style="margin-top:12px"><button class="btn sm primary" data-act="bm-log">${I.plus} Log bodyweight</button></p></div></div>`;
    }
    const seg = `<div class="seg" role="group" aria-label="Lift value used">${RATIO_BASES.map(([k, l]) =>
      `<button type="button" data-act="ratio-basis" data-basis="${k}" class="${basis === k ? 'on' : ''}" aria-pressed="${basis === k}">${l}</button>`).join('')}</div>`;
    const shown = ratioLifts();
    const rowsFor = (mach) => shown.filter((l) => !!l.machine === mach).map((l) => renderRatioRow(l, bw.avg)).join('');
    const rows = rowsFor(false); const machineRows = rowsFor(true);
    const met = shown.filter((l) => { const s = liftStrength(l); return l.ratioTarget && s && s.kg / bw.avg >= l.ratioTarget - 1e-9; }).length;
    const withT = shown.filter((l) => l.ratioTarget).length;
    return `${head}
      <div class="range-row ratio-bar"><span class="muted-inline">${withT ? `${met} of ${withT} targets met` : 'No targets set'}</span>${seg}</div>
      <section class="card" aria-label="Strength ratios"><ul class="ratio-list">${rows || '<li class="chart-empty" style="padding:16px">No lifts. Add lifts in the Lifts tab.</li>'}</ul></section>
      ${machineRows ? `<h2 class="group-label">Machines</h2><section class="card" aria-label="Machine strength ratios"><ul class="ratio-list">${machineRows}</ul></section>` : ''}
      <h2 class="group-label">Over time</h2>
      <div class="range-row">${bmRangeSel()}</div>
      ${renderBmStrength(movingAvg(weighIns()))}
      <p class="footnote">${basis === 'e1' ? 'Uses each lift’s best estimated 1RM (Epley)' : 'Uses each lift’s heaviest logged single (1 rep)'} ÷ 7-day average bodyweight · targets are starting suggestions, tap a lift to change · order and names follow the Lifts and Machines tabs · machines appear once logged</p>`;
  }

  function renderRatioRow(l, bwKg) {
    const s = liftStrength(l);
    const t = l.ratioTarget;
    const r = s ? s.kg / bwKg : null;
    const pct = r !== null && t ? Math.min(100, Math.round((r / t) * 100)) : 0;
    const isMet = r !== null && t && r >= t - 1e-9;
    let detail;
    if (!s) detail = ratioBasis() === 'single' ? 'No single (1-rep set) logged yet' : `No sessions yet. Log one in the ${l.machine ? 'Machines' : 'Lifts'} tab.`;
    else if (!t) detail = `${esc(fmtW(s.kg) + handTxt(l))} ${ratioBasis() === 'e1' ? 'est. 1RM' : 'single'} · no target set`;
    else {
      const goal = t * bwKg;
      detail = isMet
        ? `${esc(fmtW(s.kg) + handTxt(l))} · target ${esc(fmtW(goal))} at today’s bodyweight`
        : `${esc(fmtW(s.kg) + handTxt(l))} · ${esc(fmtW(goal - s.kg))} to go (target ${esc(fmtW(goal))})`;
    }
    return `<li><button class="ratio-row" data-act="ratio-edit" data-lift="${l.id}" aria-label="${esc(l.name)}: ${r !== null ? fmtR(r) + ' bodyweight' : 'no data'}${t ? ', target ' + fmtR(t) : ''}. Tap to edit target.">
      <span class="ratio-top">
        <span class="ratio-name">${esc(l.name)}${isMet ? ' <span class="pr-badge">Target met</span>' : ''}</span>
        <span class="ratio-val">${r !== null ? `<b>${fmtR(r)}</b>` : '<span class="muted-inline">—</span>'}${t ? `<span class="ratio-t"> / ${fmtR(t)}</span>` : '<span class="ratio-t set">Set target</span>'}</span>
      </span>
      ${t ? `<span class="progress ratio-prog ${isMet ? 'met' : ''}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="width:${pct}%"></span></span>` : ''}
      <span class="ratio-d">${detail}${t && s && !isMet ? ` · ${pct}%` : ''}</span>
    </button></li>`;
  }

  function ratioSheet(liftId) {
    const l = findLift(liftId); if (!l) return;
    const bw = currentBodyweight();
    const s = liftStrength(l);
    const sug = RATIO_DEFAULTS[l.key];
    openSheet(`
      <h2 id="sheetTitle">${esc(l.name)} target</h2>
      <p class="muted">${s && bw ? `Now ${esc(fmtR(s.kg / bw.avg))} bodyweight (${esc(fmtW(s.kg) + handTxt(l))} ÷ ${esc(fmtW(bw.avg))})` : 'Set a target as a multiple of bodyweight.'}</p>
      <label class="field"><span>Target (× bodyweight)</span><input id="r-t" type="number" inputmode="decimal" min="0.05" max="5" step="0.05" value="${l.ratioTarget ?? ''}" placeholder="e.g. 1.5"></label>
      <div class="e1-preview" id="rPrev"></div>
      ${sug ? `<p class="hint-line">Suggested starting target: ${fmtR(sug)} <button type="button" class="btn sm ghost" data-x="sug">Use ${fmtR(sug)}</button></p>` : ''}
      <div class="sheet-actions"><button class="btn" data-x="cancel">Cancel</button><button class="btn primary" data-x="save" data-edit>Save</button></div>
      ${l.ratioTarget ? `<div class="divider"></div><button class="btn danger block" data-x="clear">${I.trash} Remove target</button>` : ''}
    `, (root) => {
      const q = (x) => root.querySelector(x);
      const prev = () => {
        const t = Number(q('#r-t').value);
        q('#rPrev').innerHTML = t > 0 && bw ? `At today’s bodyweight that’s <b>${esc(fmtW(t * bw.avg))}</b>${s ? ` · you’re at ${Math.min(999, Math.round((s.kg / bw.avg / t) * 100))}%` : ''}` : '';
      };
      q('#r-t').addEventListener('input', prev); prev();
      q('[data-x=cancel]').onclick = closeSheet;
      if (sug) q('[data-x=sug]').onclick = () => { q('#r-t').value = sug; prev(); };
      q('[data-x=save]').onclick = () => {
        const raw = q('#r-t').value.trim();
        const t = raw === '' ? null : posNum(raw, 5);
        if (raw !== '' && t === null) { toast('Enter a target between 0 and 5× bodyweight'); return; }
        const old = l.ratioTarget; l.ratioTarget = t === null ? null : Math.round(t * 100) / 100;
        save(); closeSheet(); render();
        toast(t === null ? 'Target removed' : `Target set to ${fmtR(l.ratioTarget)}`, () => { l.ratioTarget = old; save(); render(); });
      };
      const c = q('[data-x=clear]');
      if (c) c.onclick = () => { const old = l.ratioTarget; l.ratioTarget = null; save(); closeSheet(); render(); toast('Target removed', () => { l.ratioTarget = old; save(); render(); }); };
      setTimeout(() => q('#r-t')?.focus(), 50);
    });
  }

  const RATIO_HEADERS = ['lift', 'target_ratio', 'basis', 'lift_kg', 'bodyweight_kg', 'ratio'];
  async function exportRatiosCSV() {
    const bw = currentBodyweight();
    const r2 = (n) => Math.round(n * 100) / 100;
    const rows = [RATIO_HEADERS.join(',')];
    ratioLifts().forEach((l) => {
      const s = liftStrength(l);
      rows.push([l.name, l.ratioTarget ?? '', ratioBasis() === 'e1' ? 'est_1rm' : 'best_single', s ? r2(s.kg) : '', bw ? r2(bw.avg) : '', s && bw ? r2(s.kg / bw.avg) : ''].map(csvCell).join(','));
    });
    await deliverFile(`rep-life-strength-ratios-${todayISO()}.csv`, 'text/csv', rows.join('\r\n'));
  }

  /* ---------- Benchmark WODs: render ---------- */
  const findWod = (id) => state.wods.find((w) => w.id === id);
  // Conventional training terms keep their own fixed colours, whatever the highlight colour is.
  const TERMS = /\b(AMRAP|EMOM|Tabata|For time|rounds for time|reps for time|As many rounds as possible|Every minute on the minute)\b/gi;
  const terms = (html) => html.replace(TERMS, '<span class="ind-fmt">$1</span>');
  const rxTag = (rx) => `<span class="${rx ? 'ind-rx' : 'ind-sc'}">${rx ? 'Rx' : 'Scaled'}</span>`;
  const rxText = (w) => (w.rxKg.length ? `${w.rxLabel ? esc(w.rxLabel) + ' ' : ''}${w.rxKg.map(fmtNum).join(' / ')}\u00a0${unitLabel()}` : '');

  function wodCapsule(w) {
    const b = mainBest(w); const pct = wodPct(w); const pr = recentWodPR(w);
    if (!b) return capsule(w, 'wods', null, 'No results', 'no results yet', null);
    const score = fmtScore(w, b);
    const html = capsule(w, 'wods', pct, score, `best ${fmtScore(w, b, true)}${b.rx ? '' : ' scaled'}${pct === null ? '' : `, ${pct} percent of target`}`, pr);
    const out = html.replace('cap-val none', 'cap-val'); // a score without a target still reads as a result
    return b.rx ? out : out.replace('</span></span>\n    </button>', '</span><span class="cap-tag ind-sc">Scaled</span></span>\n    </button>');
  }

  /* ---------- Cardio: time and distance, kept with each machine's history ---------- */
  // key, name, distance unit, pace style, usual distances (metres), matching WOD benchmarks
  const CARDIO_TYPES = [
    { key: 'ctread', name: 'Run or treadmill', unit: 'km', pace: 'km', std: [400, 1609, 5000, 10000], wods: { run400: 400, run1mi: 1609, run5k: 5000 } },
    { key: 'crower', name: 'Row', unit: 'm', pace: '500', std: [500, 2000, 5000], wods: { row500: 500, row2k: 2000 } },
    { key: 'cbike', name: 'Bike', unit: 'km', pace: 'speed', std: [5000, 10000, 20000] },
    { key: 'cairbike', name: 'Air bike', unit: 'km', pace: 'speed', std: [2000, 5000] },
    { key: 'cski', name: 'Ski machine', unit: 'm', pace: '500', std: [500, 2000, 5000] },
    { key: 'celliptical', name: 'Elliptical', unit: 'km', pace: 'speed', std: [] },
    { key: 'cstairs', name: 'Stair climber', unit: '', pace: '', std: [] },
  ];
  const fmtDist = (m) => (m === 1609 ? '1 mile' : m < 1000 || (m % 500 === 0 && m % 1000 !== 0 && m < 3000) ? `${m.toLocaleString('en')} m` : `${Number((m / 1000).toFixed(2))} km`);
  const typeDist = (t, m) => (t.unit === 'm' ? `${m.toLocaleString('en')} m` : fmtDist(m));
  const paceText = (t, m, s) => (!m || !s || !t.pace ? '' : t.pace === 'speed' ? `${(m / s * 3.6).toFixed(1)} km/h` : `${clock(Math.round(s / (m / (t.pace === 'km' ? 1000 : 500))))} /${t.pace === 'km' ? 'km' : '500 m'}`);
  const cardioSkill = (key) => state.skills.find((x) => x.key === key);
  // Newest first: sessions logged here or from a plan, plus results of the running and rowing benchmarks.
  function cardioLog(t) {
    const sk = cardioSkill(t.key);
    const own = (sk ? sk.bestReps.slice().reverse() : []).map((r) => ({ id: r.id, date: r.date, metres: r.metres || 0, secs: r.secs || r.reps * 60, note: r.note, ints: r.ints }));
    Object.entries(t.wods || {}).forEach(([key, metres]) => state.wods.filter((w) => w.key === key).forEach((w) => w.results.forEach((r) => {
      if (r.seconds > 0) own.push({ id: r.id, wod: w.id, date: r.date, metres, secs: r.seconds, note: r.note });
    })));
    return own.sort((a, b) => b.date.localeCompare(a.date));
  }
  function cardioBests(t, all) {
    const log = all.filter((e) => !e.ints); // interval sessions are kept apart from bests
    const out = t.std.map((m) => { const hit = log.filter((e) => Math.abs(e.metres - m) <= m * 0.01).sort((a, b) => a.secs - b.secs)[0]; return hit ? [typeDist(t, m), clock(hit.secs)] : null; }).filter(Boolean);
    const far = Math.max(0, ...log.map((e) => e.metres)); const long = Math.max(0, ...log.map((e) => e.secs));
    if (far) out.push(['Longest distance', typeDist(t, far)]);
    if (long) out.push(['Longest time', clock(long)]);
    return out;
  }
  const cardioLine = (t, e) => (e.ints ? intLine(e.ints, (m) => typeDist(t, m)) : [e.metres ? `${typeDist(t, e.metres)} in ${clock(e.secs)}` : clock(e.secs), paceText(t, e.metres, e.secs)].filter(Boolean).join(' · '));
  // A cardio PR is a faster time at a usual distance, or a new longest distance. The first effort is the baseline.
  // Benchmark results count as efforts to beat, but their own PRs are already listed under the workout.
  function cardioPRs(t) {
    const best = {}; let far = 0; const out = [];
    cardioLog(t).reverse().forEach((e, i) => {
      if (e.ints) return;
      const said = [];
      t.std.filter((m) => Math.abs(e.metres - m) <= m * 0.01).forEach((m) => {
        if (best[m] && e.secs < best[m]) said.push(`Fastest ${typeDist(t, m)} · ${clock(e.secs)}`);
        if (!best[m] || e.secs < best[m]) best[m] = e.secs;
      });
      if (far && e.metres > far * 1.01) said.push(`Longest · ${typeDist(t, e.metres)}`);
      far = Math.max(far, e.metres);
      if (said.length && !e.wod) out.push({ i, id: e.id, date: e.date, val: said.join(' · ') });
    });
    return out;
  }
  const wodSwitch = () => `<div class="seg wp-switch" role="group" aria-label="Workouts">${[['wods', 'WODs'], ['cardio', 'Cardio']].map(([k, l]) => `<button type="button" data-act="wod-tab" data-tab="${k}" class="${(ui.wtab || 'wods') === k ? 'on' : ''}" aria-pressed="${(ui.wtab || 'wods') === k}">${l}</button>`).join('')}</div>`;
  // What each activity does, in plain terms. The muscle map beside it comes from the movement guide.
  const CARDIO_ABOUT = {
    ctread: ['Running benefits', 'Running is a weight-bearing aerobic exercise that trains the heart and lungs while working the legs, hips and trunk.', ['Builds aerobic endurance', 'Strengthens the quads, hamstrings, glutes and calves', 'The impact helps maintain bone strength'], 'Impact adds up, so increase distance gradually.'],
    crower: ['Rowing benefits', 'Rowing is low-impact aerobic exercise that uses the legs, back, arms and trunk in every stroke.', ['Builds heart and lung fitness', 'Trains the whole body, with the legs driving the stroke', 'Develops muscular endurance with little joint impact'], 'Learn the order (legs, body, arms), and take care if you have back trouble.'],
    cbike: ['Cycling benefits', 'Cycling is a low-impact aerobic exercise. Your weight rests on the seat, so it is easy on the joints.', ['Strengthens the heart and lungs', 'Builds leg strength and endurance, mainly quads and glutes', 'Suits easy recovery rides as well as hard intervals'], 'Set the seat so the knee stays slightly bent at the bottom.'],
    cairbike: ['Air bike benefits', 'An air bike works the arms and legs together against a fan, so the resistance rises as you push harder.', ['Raises the heart rate quickly, ideal for intervals', 'Works the legs, shoulders, back and arms', 'Seated and low-impact'], 'Start slower than feels necessary; hard efforts catch up fast.'],
    cski: ['Ski machine benefits', 'The ski machine follows the double-pole action of cross-country skiing, with a strong pull from the upper body and trunk.', ['Builds aerobic fitness and muscular endurance', 'Works the lats, triceps and abs, helped by the hips and legs', 'Easy on the knees and ankles'], 'Hinge at the hips and brace, rather than pulling with the arms alone.'],
    celliptical: ['Elliptical benefits', 'The elliptical is a low-impact aerobic exercise: your feet stay on the pedals while the moving handles bring in the upper body.', ['Builds heart and lung fitness', 'Works the legs and glutes, plus the arms and back with the handles', 'Gentler on the joints than running'], 'Push and pull the handles to get the upper-body work.'],
    cstairs: ['Stair climbing benefits', 'Stair climbing is a weight-bearing aerobic exercise done against gravity, so the heart rate rises quickly.', ['Builds aerobic fitness', 'Strengthens the glutes, quads and calves', 'Easier on the joints than running, and helps maintain bone strength'], 'Stand upright and rest your hands lightly on the rails.'],
  };
  const cardioImg = (t) => figOf(cardioSkill(t.key) || libItems.skills.find((i) => i.key === t.key));
  function renderCardio() {
    const going = (cardioRunGet() || {}).key;
    const open = CARDIO_TYPES.find((t) => t.key === ui.cardioOpen);
    if (open) return renderCardioPage(open, going);
    const rows = CARDIO_TYPES.map((t) => {
      const last = cardioLog(t)[0];
      return `<li class="card wp-day cd-row">
        <div class="cd-top"><button type="button" class="wp-head" data-act="cd-open" data-key="${t.key}">
          <img src="${cardioImg(t)}" alt="" width="44" height="44">
          <span class="wp-what"><b>${t.name}</b><small>${last ? `${esc(cardioLine(t, last))} · ${esc(relDays(last.date))}` : 'Nothing logged yet'}</small></span></button>
          <button type="button" class="btn sm primary" data-act="cd-start" data-key="${t.key}" aria-label="${going === t.key ? 'Resume' : 'Quick start'} ${t.name}">${going === t.key ? 'Resume' : 'Quick Start'}</button></div>
      </li>`;
    }).join('');
    return `<div class="section-head"><div><h1 class="page-title">Cardio</h1><p class="page-sub">Time, distance and your best efforts</p></div></div>
      ${wodSwitch()}<ul class="wp-list">${rows}</ul>`;
  }
  // Heart, lungs and brain: the same drawing on every cardio page, animated in styles.css.
  const cardioMapSVG = () => `<section class="howto cmap" aria-label="Cardio Map"><div class="howto-head"><h3>Cardio Map</h3></div>
    <svg viewBox="0 0 200 210" role="img" aria-label="A figure showing the brain, lungs and heart">
      <path class="cm-body" d="M100 8c-22 0-36 16-36 38 0 17 8 30 20 36v12c-30 5-54 16-58 44l-6 66h160l-6-66c-4-28-28-39-58-44V82c12-6 20-19 20-36 0-22-14-38-36-38z"/>
      <g class="cm-rays"><circle cx="100" cy="39" r="22"/><circle cx="100" cy="39" r="22"/></g>
      <g class="cm-brain"><path class="cm-fill" d="M99 22c-6-4-14-2-16 4-7 0-11 6-9 12-5 4-4 13 2 15 1 7 9 10 14 7 3 3 7 3 9 0zM101 22c6-4 14-2 16 4 7 0 11 6 9 12 5 4 4 13-2 15-1 7-9 10-14 7-3 3-7 3-9 0z"/>
        <path class="cm-fold" d="M83 27c5 1 7 4 6 8M76 40c5-2 10 0 11 4M79 53c2-5 7-6 11-4M117 27c-5 1-7 4-6 8M124 40c-5-2-10 0-11 4M121 53c-2-5-7-6-11-4"/></g>
      <path class="cm-pipe" d="M100 84v38l-12 12M100 122l12 12"/>
      <g class="cm-lungs"><path class="cm-fill" d="M88 112c-14-2-30 20-36 46-4 18-5 33 3 35 10 2 20-8 33-10 7-1 8-6 8-14v-44c0-8-3-13-8-13z"/><path class="cm-fill" d="M112 112c14-2 30 20 36 46 4 18 5 33-3 35-10 2-20-8-33-10-7-1-8-6-8-14v-44c0-8 3-13 8-13z"/></g>
      <g class="cm-heart"><path class="cm-fill" d="M106 190c-13-8-26-19-26-32 0-9 7-15 14-15 5 0 10 3 12 8 2-5 7-8 12-8 7 0 14 6 14 15 0 13-13 24-26 32z"/></g>
    </svg>
    <ul class="cm-key"><li><i class="cm-h"></i><span><b>Heart</b>Lower risk of heart disease and stroke.</span></li>
      <li><i class="cm-l"></i><span><b>Lungs</b>Breathing and stamina: less puffed at the same effort.</span></li>
      <li><i class="cm-b"></i><span><b>Brain</b>Lower risk of dementia and depression.</span></li></ul></section>`;
  // Your history stays open or closed as last left, on every cardio page.
  const HIST_KEY = 'nextrep.cardioHistOpen';
  const histOpen = () => { try { return localStorage.getItem(HIST_KEY) === '1'; } catch (e) { return false; } };
  document.addEventListener('toggle', (e) => { if (e.target.classList && e.target.classList.contains('cd-hist')) { try { localStorage.setItem(HIST_KEY, e.target.open ? '1' : '0'); } catch (x) { /* private mode */ } } }, true);
  function renderCardioPage(t, going) {
    const log = cardioLog(t); const bests = cardioBests(t, log); const prs = new Set(cardioPRs(t).map((p) => p.id));
    const [title, intro, points, tip] = CARDIO_ABOUT[t.key]; const m = GUIDE.muscles(t.key);
    return `<div class="back-row"><button type="button" class="back-btn" data-act="overview">${I.chev}<span>${ui.fromHome ? 'Back' : 'All cardio'}</span></button></div>
      <section class="card cd-page">
        <div class="cd-hero"><img src="${cardioImg(t)}" alt="" width="120" height="120"><h1 class="page-title">${t.name}</h1></div>
        <div class="cd-actions"><button type="button" class="btn primary" data-act="cd-start" data-key="${t.key}">${going === t.key ? 'Resume' : 'Start'}</button>
          <button type="button" class="btn" data-act="cd-log" data-key="${t.key}">Log</button></div>
        <details class="howto cd-row cd-hist" aria-label="Your history"${histOpen() ? ' open' : ''}><summary class="howto-head"><h3>Your history</h3><small>${log.length ? `${esc(cardioLine(t, log[0]))} · ${esc(fmtDate(log[0].date))}` : 'Nothing logged yet'}</small>${I.chev}</summary>
          ${log.length ? `${bests.length ? `<dl class="cd-bests">${bests.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}
          <ul class="wp-parts">${log.slice(0, 20).map((e) => `<li><span>${esc(cardioLine(t, e))}${prs.has(e.id) ? ' <span class="pr-badge">PR</span>' : ''}<small>${esc(fmtDate(e.date))}${e.note ? ` · ${esc(e.note)}` : ''}</small>${e.ints ? `<details class="cd-splits"><summary>Splits</summary><ol>${e.ints.splits.map((n, i) => `<li><span>${splitName(i)}</span><span>${clock(n)}</span></li>`).join('')}</ol></details>` : ''}</span><button type="button" class="btn sm ghost" data-act="${e.wod ? 'edit-result' : 'cd-edit'}" ${e.wod ? `data-wod="${e.wod}" data-result="${e.id}"` : `data-key="${t.key}" data-id="${e.id}"`} aria-label="Edit ${esc(fmtDate(e.date))}">${I.pencil}</button></li>`).join('')}</ul>` : '<p class="howto-empty">Nothing logged yet.</p>'}</details>
        <section class="howto" aria-label="${title}"><div class="howto-head"><h3>${title}</h3></div>
          <div class="howto-body"><p>${intro}</p><ul>${points.map((x) => `<li>${x}</li>`).join('')}</ul><p>${tip}</p></div></section>
        ${cardioMapSVG()}
        <section class="howto mm" aria-label="Muscles used"><div class="howto-head"><h3>Muscles used</h3></div>${muscleMapSVG(m)}
          <dl class="mm-key"><div><dt><i class="k1"></i>Primary</dt><dd>${esc(muscleNames(m.primary))}</dd></div><div><dt><i class="k2"></i>Secondary</dt><dd>${esc(muscleNames(m.secondary))}</dd></div></dl></section>
      </section>`;
  }
  function cardioSheet(key, entryId, preset) {
    const t = CARDIO_TYPES.find((x) => x.key === key); let sk = cardioSkill(key);
    const old = entryId && sk ? sk.bestReps.find((r) => r.id === entryId) : null; if (entryId && !old) return;
    const secs = old ? old.secs || old.reps * 60 : preset && preset.secs ? preset.secs : preset && preset.reps ? preset.reps * 60 : 0;
    const per = t.unit === 'km' ? 1000 : 1;
    const ints = cleanInts(old ? old.ints : preset && preset.splits ? { splits: preset.splits } : null);
    let rows = ints ? ints.splits.slice() : null; let many = !!rows;
    const dist = ints ? ints.dist : old ? old.metres : 0;
    const splitField = (id, label) => `<label class="field"><span>${label}</span><input id="${id}" type="text" inputmode="decimal" autocomplete="off" placeholder="0:00"></label>`;
    openSheet(`<h2 id="sheetTitle">${old ? 'Edit' : 'Log'} ${t.name.toLowerCase()}</h2>
      ${!old && !rows ? '<div class="seg cd-mode" role="group" aria-label="Session type"><button type="button" data-many="0">Single</button><button type="button" data-many="1">Intervals</button></div>' : ''}
      ${t.unit ? `<label class="field"><span id="cd-dlabel"></span><input id="cd-dist" type="number" inputmode="decimal" min="0" step="any" value="${dist ? dist / per : ''}"></label>
        ${t.std.length ? `<div class="cd-chips">${t.std.map((m) => `<button type="button" class="btn sm" data-m="${m}">${typeDist(t, m)}</button>`).join('')}</div>` : ''}` : ''}
      <div class="cd-time" id="cd-one"><label class="field"><span>Minutes</span><input id="cd-min" type="number" inputmode="numeric" min="0" max="999" value="${secs ? Math.floor(secs / 60) : ''}"></label>
        <label class="field"><span>Seconds</span><input id="cd-sec" type="number" inputmode="numeric" min="0" max="59" value="${secs % 60 || ''}" placeholder="0"></label></div>
      <div id="cd-manual"><label class="field"><span>Number of intervals</span><input id="cd-n" type="number" inputmode="numeric" min="1" max="100"></label>
        <div class="cd-time">${splitField('cd-avg', 'Average time')}${splitField('cd-rest', 'Rest between')}</div></div>
      <div id="cd-rows"></div>
      <p class="hint-line" id="cd-typing">Type 1.32 for 1 minute 32 seconds.</p>
      <p class="cd-pace" aria-live="polite"></p>
      <label class="field"><span>Date</span><input id="cd-date" type="date" value="${esc(old ? old.date : (preset && preset.date) || todayISO())}" max="${todayISO()}"></label>
      ${feelField()}
      <label class="field"><span>Add Note (optional)</span><textarea id="cd-note" class="note" rows="1" autocomplete="off">${esc(old ? old.note : '')}</textarea></label>
      <div class="sheet-actions"><button class="btn" data-x="cancel">Cancel</button><button class="btn primary" data-x="save">${old ? 'Save changes' : 'Save'}</button></div>
      ${old ? `<div class="divider"></div><button class="btn danger block" data-x="delete">${I.trash} Delete entry</button>` : ''}`, (root) => {
      const feel = mountFeel(root, old && old.feel); const $f = (id) => root.querySelector(id);
      const metres = () => (t.unit ? Math.round((Number($f('#cd-dist').value) || 0) * per) : 0);
      const time = () => Math.max(0, Math.round(Number($f('#cd-min').value) || 0)) * 60 + Math.max(0, Math.min(59, Math.round(Number($f('#cd-sec').value) || 0)));
      // The splits to be saved: the listed ones, or built from the three manual boxes.
      const splits = () => {
        if (rows) return rows;
        const n = Math.min(100, Math.round(Number($f('#cd-n').value) || 0)); const avg = parseSplit($f('#cd-avg').value); const rest = parseSplit($f('#cd-rest').value) || 0;
        return n > 0 && avg > 0 ? Array.from({ length: n * 2 - 1 }, (x, i) => (i % 2 ? rest : avg)) : [];
      };
      const paint = () => {
        if (!many) { $f('.cd-pace').textContent = paceText(t, metres(), time()); return; }
        const sp = splits(); if (!sp.length) { $f('.cd-pace').textContent = ''; return; }
        const x = { splits: sp }; const pace = paceText(t, metres(), intAvg(x));
        $f('.cd-pace').textContent = `Average ${clock(intAvg(x))}${pace ? ` · ${pace}` : ''} · total ${clock(sp.reduce((a, n) => a + n, 0))}`;
      };
      const show = () => {
        root.querySelectorAll('[data-many]').forEach((b) => { const on = (b.dataset.many === '1') === many; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
        if (t.unit) $f('#cd-dlabel').textContent = `${many ? 'Distance of each interval' : 'Distance'} (${t.unit === 'km' ? 'km' : 'metres'}, optional)`;
        $f('#cd-one').hidden = many; $f('#cd-manual').hidden = !many || !!rows; $f('#cd-typing').hidden = !many;
        $f('#cd-rows').innerHTML = rows ? `<ol class="cd-edit">${rows.map((n, i) => `<li><span>${splitName(i)}</span><input type="text" inputmode="decimal" autocomplete="off" data-split="${i}" value="${clock(n)}" aria-label="${splitName(i)} time">${i ? `<button type="button" class="btn sm ghost" data-drop="${i}" aria-label="Remove ${splitName(i)} and join its time to the one before">✕</button>` : '<span></span>'}</li>`).join('')}</ol>
          <p class="hint-line">✕ removes an accidental tap and joins that time to the split above.</p>` : '';
        paint();
      };
      root.addEventListener('input', (e) => { const i = e.target.dataset.split; if (i !== undefined) { const v = parseSplit(e.target.value); if (!Number.isNaN(v)) rows[i] = v; } paint(); });
      root.addEventListener('change', (e) => { const i = e.target.dataset.split; if (i !== undefined) e.target.value = clock(rows[i]); });
      root.addEventListener('click', (e) => {
        const mode = e.target.closest('[data-many]'); if (mode) { many = mode.dataset.many === '1'; show(); return; }
        const drop = e.target.closest('[data-drop]'); if (!drop) return;
        const i = Number(drop.dataset.drop); rows[i - 1] += rows[i]; rows.splice(i, 1);
        // Down to one stretch: it was never an interval session.
        if (rows.length === 1) { $f('#cd-min').value = Math.floor(rows[0] / 60); $f('#cd-sec').value = rows[0] % 60; rows = null; many = false; }
        show();
      });
      show();
      root.querySelectorAll('button[data-m]').forEach((b) => { b.onclick = () => { $f('#cd-dist').value = Number(b.dataset.m) / per; paint(); }; });
      $f('[data-x=cancel]').onclick = closeSheet;
      $f('[data-x=save]').onclick = () => {
        const x = many ? cleanInts({ dist: metres(), splits: splits() }) || (splits().length === 1 ? { dist: metres(), splits: splits() } : null) : null;
        const s = many ? (x ? x.splits.reduce((a, n) => a + n, 0) : 0) : time();
        if (!s) { if (!many) $f('#cd-min').focus(); else if (!rows) $f(Number($f('#cd-n').value) > 0 ? '#cd-avg' : '#cd-n').focus(); toast(many ? 'Enter the intervals and a time' : 'Enter a time'); return; }
        if (!sk) sk = ownItem('skills', null, key);
        const entry = old || { id: uid() }; const oldDate = old ? old.date : ''; const prevLog = sk.practiceLog.slice();
        const m = metres() * (x ? intCount(x) : 1); const before = cardioBests(t, cardioLog(t));
        Object.assign(entry, { movement: (old && old.movement) || (preset && preset.movement) || sk.movements[0] || `${sk.name} (minutes)`, reps: Math.max(1, Math.round(s / 60)), sets: null, addedKg: 0, boxIn: null,
          secs: s, date: $f('#cd-date').value || todayISO(), note: $f('#cd-note').value.trim(), feel: feel() });
        if (m > 0) entry.metres = m; else delete entry.metres;
        if (x) entry.ints = x; else delete entry.ints;
        if (!old) sk.bestReps.push(entry);
        markPracticed(sk, entry.date); if (oldDate && oldDate !== entry.date) unmarkIfEmpty(sk, oldDate);
        if (preset) preset.onSaved(entry);
        save(); closeSheet(); render();
        // A new best at one of the usual distances.
        const std = !x && m && t.std.find((d) => Math.abs(m - d) <= d * 0.01);
        const beat = std && before.some(([k]) => k === typeDist(t, std)) && cardioLog(t).filter((e) => !e.ints && e.id !== entry.id && Math.abs(e.metres - std) <= std * 0.01).every((e) => e.secs > s);
        if (old) toast('Entry updated');
        else toast(beat ? `<span class="pr-badge big">PR</span> Fastest ${typeDist(t, std)} · ${clock(s)}` : `Logged ${esc(cardioLine(t, entry))}`,
          () => { sk.bestReps = sk.bestReps.filter((x) => x !== entry); sk.practiceLog = prevLog; save(); render(); }, beat ? 'pr' : undefined);
      };
      if (old) $f('[data-x=delete]').onclick = () => deleteRep(sk, old);
    });
  }

  /* ---------- Cardio stopwatch ---------- */
  // Kept outside the training data, and timed from the clock, so a locked phone or a reload loses nothing.
  const RUN_KEY = 'nextrep.cardioRun';
  let cardio = null;
  function cardioRunGet() {
    try { const r = JSON.parse(localStorage.getItem(RUN_KEY)); return r && r.start && CARDIO_TYPES.some((t) => t.key === r.key) ? Object.assign(r, { marks: Array.isArray(r.marks) ? r.marks : [] }) : null; } catch (e) { return null; }
  }
  const cardioRunSet = (r) => { try { if (r) localStorage.setItem(RUN_KEY, JSON.stringify(r)); else localStorage.removeItem(RUN_KEY); } catch (e) { /* storage full or blocked */ } };
  const cardioElapsed = (r) => (r.pausedAt || Date.now()) - r.start;
  async function cardioAwake() {
    try { if (cardio && navigator.wakeLock) cardio.lock = await navigator.wakeLock.request('screen'); } catch (e) { /* not supported */ }
  }
  function cardioSound() {
    if (!cardio) return;
    try { if (!cardio.audio) { const AC = window.AudioContext || window.webkitAudioContext; cardio.audio = new AC(); } cardio.audio.resume(); } catch (e) { /* silent */ }
  }
  // A new run starts after a 3-second count-in; a run already going is reopened.
  function startCardio(key, tapped) {
    if (cardio || wod || timer) return;
    let run = cardioRunGet();
    if (!run) { run = { key, start: Date.now() + 3000, pausedAt: 0, marks: [] }; cardioRunSet(run); }
    else if (key && run.key !== key) toast('Finish or discard this one first');
    const t = CARDIO_TYPES.find((x) => x.key === run.key);
    const el = document.createElement('div');
    el.className = 'timer wod cardio-run'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', `${t.name} timer`);
    el.innerHTML = `<p class="timer-name">${t.name}</p><p class="timer-set" aria-live="polite"></p><p class="timer-clock"></p><p class="timer-sub"></p>
      <button type="button" class="btn primary block wod-round" data-c="split">Rest</button>
      <button type="button" class="btn block wod-round" data-c="finish">Finish</button>
      <button type="button" class="btn sm ghost" data-c="undo" hidden>Undo last tap</button>
      <div class="timer-actions"><button type="button" class="btn" data-c="pause">Pause</button><button type="button" class="btn" data-c="discard">Discard</button><button type="button" class="btn" data-c="close">Close</button></div>`;
    document.body.appendChild(el); document.body.style.overflow = 'hidden';
    cardio = { el, run, audio: null, lock: null, seen: '', sureT: 0 };
    if (tapped) cardioSound();
    cardio.tick = setInterval(cardioTick, 100);
    el.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-c]'); if (!b || !cardio) return;
      const act = b.dataset.c; const r = cardio.run;
      cardioSound(); cardioAwake();
      // Throwing a time away takes a second tap.
      if (act === 'discard' && !cardio.sureT) {
        b.textContent = 'Tap again';
        cardio.sureT = setTimeout(() => { if (cardio) { cardio.sureT = 0; b.textContent = 'Discard'; } }, 3000); return;
      }
      if (act === 'discard') { cardioRunSet(null); stopCardio(); return; }
      if (act === 'close') { stopCardio(); return; } // keeps running; the card shows Resume
      // Each tap ends the current interval or rest. Undo joins the time back on.
      if (act === 'split') {
        const at = cardioElapsed(r); if (at - (r.marks[r.marks.length - 1] || 0) < 1000) return;
        r.marks.push(at); cardioRunSet(r); beep(1175, 0.25, cardio.audio); cardioTick(); return;
      }
      if (act === 'undo') { r.marks.pop(); cardioRunSet(r); cardioTick(); return; }
      if (act === 'pause') {
        if (r.pausedAt) { r.start += Date.now() - r.pausedAt; r.pausedAt = 0; } else r.pausedAt = Date.now();
        cardioRunSet(r); cardioTick(); return;
      }
      // Finish: stop the clock and open the log with the time filled in. It is only cleared once saved.
      if (cardioElapsed(r) < 1000) return;
      if (!r.pausedAt) r.pausedAt = Date.now();
      cardioRunSet(r); const secs = Math.round(cardioElapsed(r) / 1000); const date = isoOf(new Date(r.start));
      stopCardio();
      const ends = [0, ...r.marks.map((m) => Math.round(m / 1000)), secs];
      const splits = r.marks.length ? ends.slice(1).map((v, i) => v - ends[i]) : null;
      cardioSheet(r.key, null, { secs, splits, date, onSaved: () => { cardioRunSet(null); render(); } });
    });
    cardioAwake(); cardioTick(); el.querySelector('[data-c=pause]').focus({ preventScroll: true });
  }
  function cardioTick() {
    if (!cardio) return;
    const { el, run } = cardio; const ms = cardioElapsed(run); const lead = ms < 0;
    const set = (x, v) => { const n = el.querySelector(x); if (n.textContent !== v) n.textContent = v; };
    const left = Math.ceil(-ms / 1000);
    if (!run.pausedAt) {
      const mark = lead ? String(left) : 'go';
      if (mark !== cardio.seen) {
        if (lead) beep(880, 0.12, cardio.audio); else if (cardio.seen) beep(1175, 0.5, cardio.audio);
        cardio.seen = mark;
      }
    }
    el.classList.toggle('go', !lead && !run.pausedAt);
    const n = run.marks.length; const resting = n % 2 === 1;
    if (resting) el.classList.remove('go');
    set('.timer-set', lead ? 'Get ready' : `${n ? splitName(n) : 'Go'}${run.pausedAt ? ' · paused' : ''}`);
    set('.timer-clock', lead ? String(left) : clock(Math.floor((ms - (n ? run.marks[n - 1] : 0)) / 1000)));
    set('.timer-sub', lead ? '' : n ? `Total ${clock(Math.floor(ms / 1000))}` : 'Doing intervals? Tap Rest after each one.');
    el.querySelector('[data-c=split]').hidden = lead || !!run.pausedAt;
    set('[data-c=split]', resting ? 'Interval' : 'Rest');
    el.querySelector('[data-c=undo]').hidden = lead || !n;
    el.querySelector('[data-c=finish]').hidden = lead;
    el.querySelector('[data-c=pause]').hidden = lead;
    set('[data-c=pause]', run.pausedAt ? 'Resume' : 'Pause');
  }
  function stopCardio() {
    if (!cardio) return;
    clearInterval(cardio.tick); clearTimeout(cardio.sureT);
    if (cardio.lock) cardio.lock.release().catch(() => {});
    if (cardio.audio) cardio.audio.close().catch(() => {});
    cardio.el.remove(); cardio = null; document.body.style.overflow = ''; render();
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && cardio) { if (cardio.audio) cardio.audio.resume(); cardioAwake(); cardioTick(); } });

  function renderWodsPage() {
    const shown = findWod(ui.detail.wods);
    if (shown) return backRow('All WODs', 'wods', shown) + renderWod(shown) + removedRow('wods', shown);
    if (ui.wtab === 'cardio') return renderCardio();
    const n = state.wods.reduce((a, w) => a + w.results.length, 0); const quick = listEditing(state.wods.length);
    return `<div class="section-head">
        <div><h1 class="page-title">Benchmark WODs</h1>
          <p class="page-sub">${state.wods.length} workout${state.wods.length === 1 ? '' : 's'} · ${n} result${n === 1 ? '' : 's'} logged</p></div>
        <div class="head-actions"><button class="btn sm" data-act="add-wod">${I.plus} Workout</button>
          ${editBtn(state.wods.length, quick)}</div>
      </div>
      ${wodSwitch()}
      ${quick ? editHint : ''}
      ${capsuleGrid(state.wods, quick ? minusCapsule('wods', wodCapsule) : wodCapsule) || '<div class="card empty">No workouts yet. Add one to start.</div>'}
      <p class="footnote">Capsules show your best score and fill toward your target once you set one · weights shown in ${unitLabel()}, stored in kg</p>`;
  }

  function renderWod(w) {
    const ranked = rankedResults(w); const b = mainBest(w); const pct = wodPct(w); const last = ranked[ranked.length - 1];
    const sc = bestResult(w, false), rx = bestResult(w, true);
    const chip = (x, label) => (x ? `<div class="best-chip"><span class="n">${esc(fmtScore(w, x))}</span><span class="m">${label} · ${esc(fmtShort(x.date))}</span></div>` : '');
    return `<section class="card open" aria-labelledby="wt-${w.id}">
      <div class="card-head static">
        <span class="card-title-row">
          <img class="head-fig" src="${figOf(w)}" alt="" width="60" height="60">
          <span class="card-title-wrap">
            <span class="card-title" role="heading" aria-level="1" id="wt-${w.id}">${esc(w.name)}${recentWodPR(w) ? ' <span class="pr-badge">PR</span>' : ''}</span>
            <span class="card-sub">${last ? `Last done ${esc(relDays(last.date))}` : 'No results yet'}</span>
          </span>
          ${b ? `<span class="pct lift-e1 wod-best"><span class="e1-label">Best ${rxTag(b.rx)}</span>${esc(fmtScore(w, b))}</span>` : ''}
        </span>
        ${w.target ? `<span class="progress" role="progressbar" aria-label="Progress to target" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct || 0}"><span style="width:${pct || 0}%"></span></span>
        <span class="progress-meta"><span>Target <b>${esc(fmtTarget(w))}</b></span><span class="next">${pct === null ? 'Log a result to see progress' : pct === 100 ? '<b>Target met</b>' : `<b>${pct}%</b>`}</span></span>` : ''}
      </div>
      ${coachBar('wods', w)}
      <div class="card-body">
        <div class="wod-desc">${w.workout ? `<p>${terms(esc(w.workout))}</p>` : '<p class="muted-inline">No description yet. Add one in Workout settings.</p>'}
          ${w.rxKg.length ? `<p class="wod-rx"><span>Rx</span> ${rxText(w)}</p>` : ''}
          ${w.notes ? `<p class="lift-notes">${I.note}<span>${esc(w.notes)}</span></p>` : ''}</div>
        <div class="card-toolbar lift-toolbar">
          <button class="btn sm primary" data-act="log-wod" data-wod="${w.id}">${I.plus} Log result</button>
          <button type="button" class="btn sm" data-act="wod-timer" data-wod="${w.id}">${I.timer} Timer</button>
          <button class="btn sm ghost push" data-act="edit-wod" data-wod="${w.id}">Workout settings</button>
        </div>
        ${!ranked.length ? '<div class="empty-reps"><p><b>No results yet.</b></p><p>Log your score after the workout. The first one sets your baseline, and later bests get a PR badge.</p></div>' : `<div class="reps-wrap">
          <div class="best-chips">${chip(rx, `Best ${rxTag(true)}`)}${chip(sc, `Best ${rxTag(false)}`)}</div>
          ${renderWodChart(w, ranked)}
          <h3 class="sub-h">History</h3>
          <ul class="rep-list prog-list" data-hold="results" data-owner="${w.id}">${ranked.slice().reverse().map((e) => `<li class="prog-item" data-prog="${e.id}"><button type="button" class="prog-del" data-act="swipe-del" data-id="${e.id}" tabindex="-1" aria-hidden="true"><span>Delete</span></button><button class="prog-row rep-row" data-act="edit-result" data-wod="${w.id}" data-result="${e.id}">
            <span class="hist-left">${histDate(e.date)}</span>
            <span class="rep-text">
              <span class="rep-m">${esc(fmtScore(w, e, true))} <span class="muted-inline">· ${rxTag(e.rx)}${w.type !== 'load' && e.kg ? ` · ${esc(fmtW(e.kg))}` : ''}</span></span>
              <span class="rep-badges">${e.status === 'pr' ? `<span class="pr-badge">${e.rx ? 'PR' : 'Scaled PR'}</span>` : e.status === 'first' ? `<span class="first-badge">First&nbsp;${rxTag(e.rx)}</span>` : ''}</span>
              ${noteTap('wods', w, e)}
            </span><span class="row-edit">${I.pencil}<span class="sr">Edit</span></span></button></li>`).join('')}</ul><p class="hint-line prog-hint">Swipe left to delete.</p>
        </div>`}
      </div>
    </section>`;
  }

  function renderWodChart(w, ranked) {
    if (ranked.length < 2) return '';
    const val = (e) => (w.type === 'load' ? kgToDisplay(e.kg) : w.type === 'rounds' && !w.roundReps ? e.rounds : wodMetric(w, e));
    const mk = (rx, color) => ({ color, dot: 'ring', pts: ranked.filter((e) => e.rx === rx).map((e) => ({ date: e.date, v: val(e), hi: e.status === 'pr', title: `${fmtScore(w, e, true)} · ${fmtDate(e.date)}` })) });
    const series = [mk(true, SERIES_COLORS[0]), mk(false, SERIES_COLORS[1])];
    const names = ['Rx', 'Scaled'];
    return `<figure class="chart">${lineChart({
      series: series.filter((x) => x.pts.length), label: `${w.name} results over time`,
      fmtTick: w.type === 'time' ? fmtTime : (v) => String(round1(v)),
      minStep: w.type === 'time' ? 5 : 1, steps: w.type === 'time' ? [5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200] : [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000],
    })}<figcaption class="legend">${series.map((x, i) => (x.pts.length ? `<span class="lg"><i style="background:${x.color}"></i>${names[i]}</span>` : '')).join('')}<span class="lg muted">Filled dot = PR · ${w.type === 'time' ? 'lower is faster' : w.type === 'load' ? unitLabel() : w.type}</span></figcaption></figure>`;
  }

  /* ---------- Benchmark WODs: actions ---------- */
  // Weight inputs keep the exact stored kg when the shown number wasn't changed.
  const kgInput = (id, label, kg, ph) => { const d = kg ? round1(kgToDisplay(kg)) : ''; return `<label class="field"><span>${label}</span><input id="${id}" type="number" inputmode="decimal" min="0" step="any" value="${d}" data-kg="${kg || ''}" data-disp="${d}" placeholder="${ph || unitLabel()}"></label>`; };
  const readKg = (el) => { const v = el.value.trim(); return v !== '' && v === el.dataset.disp && el.dataset.kg ? Number(el.dataset.kg) : posNum(displayToKg(Number(v) || 0), 1000); };
  const timeInputs = (id, label, sec) => `<div class="field"><span>${label}</span><div class="row time-row">
      <input id="${id}-m" type="number" inputmode="numeric" min="0" step="1" value="${sec ? Math.floor(sec / 60) : ''}" placeholder="Min" aria-label="Minutes"><b>:</b>
      <input id="${id}-s" type="number" inputmode="numeric" min="0" max="59" step="1" value="${sec ? pad(sec % 60) : ''}" placeholder="Sec" aria-label="Seconds"></div></div>`;

  function deleteWod(w) {
    const doIt = () => {
      const idx = state.wods.indexOf(w); state.wods.splice(idx, 1); save(); closeSheet(); render();
      toast(`Deleted ${esc(w.name)}`, () => { state.wods.splice(idx, 0, w); save(); render(); });
    };
    if (!w.results.length) { doIt(); return; }
    confirmSheet({ title: `Delete ${w.name}?`, body: `This removes the workout and its ${w.results.length} logged result${w.results.length === 1 ? '' : 's'}. You can undo right after.`, confirmLabel: 'Delete workout', danger: true, onConfirm: doIt });
  }

  function wodSheet(id, newName = '') {
    const isNew = !id; const w = isNew ? blankWod({ name: newName }) : findWod(id); if (!w) return;
    const locked = w.results.length > 0;
    openSheet(`
      <h2 id="sheetTitle">${isNew ? 'Add workout' : 'Workout settings'}</h2>
      <p class="muted">${isNew ? 'Any benchmark or workout you want to repeat and compare.' : esc(w.name)}</p>
      <label class="field"><span>Name</span><input id="w-name" value="${esc(w.name)}" placeholder="e.g. Helen" autocomplete="off"></label>
      <label class="field"><span>Scored by${locked ? ' (fixed once results are logged)' : ''}</span><select id="w-type" ${locked ? 'disabled' : ''}>${WOD_TYPES.map(([k, l]) => `<option value="${k}" ${w.type === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      <label class="field"><span>Workout</span><textarea id="w-desc" placeholder="e.g. 3 rounds for time of: …">${esc(w.workout)}</textarea></label>
      <label class="field" id="w-rrf"><span>Reps in one full round (optional)</span><input id="w-rr" type="number" inputmode="numeric" min="1" step="1" value="${w.roundReps || ''}" placeholder="e.g. 30"></label>
      <label class="field"><span>Rx weight is for (optional)</span><input id="w-rxl" value="${esc(w.rxLabel)}" placeholder="e.g. Thrusters, vest" autocomplete="off"></label>
      <div class="row">${kgInput('w-rx1', `Rx weight (${unitLabel()})`, w.rxKg[0])}${kgInput('w-rx2', `Second Rx weight`, w.rxKg[1], 'Optional')}</div>
      <div id="w-target"></div>
      <label class="field"><span>Notes (optional)</span><textarea id="w-notes" placeholder="e.g. Pacing plan, how you scale it">${esc(w.notes)}</textarea></label>
      <div class="sheet-actions"><button class="btn" data-x="cancel">Cancel</button><button class="btn primary" data-x="save" ${isNew ? '' : 'data-edit'}>${isNew ? 'Add workout' : 'Save'}</button></div>
      ${isNew ? '' : `<div class="divider"></div><button class="btn danger block" data-x="delete">${I.trash} Delete workout</button>`}
    `, (root) => {
      const q = (x) => root.querySelector(x);
      const sync = () => {
        const t = q('#w-type').value; const cur = t === w.type ? w.target : null;
        q('#w-rrf').hidden = t !== 'rounds';
        q('#w-target').innerHTML = t === 'time' ? timeInputs('w-t', 'Target time (optional)', cur)
          : t === 'load' ? kgInput('w-t', `Target weight in ${unitLabel()} (optional)`, cur)
            : `<label class="field"><span>Target ${t} (optional)</span><input id="w-t" type="number" inputmode="numeric" min="1" step="1" value="${cur || ''}" placeholder="e.g. ${t === 'rounds' ? 15 : 150}"></label>`;
      };
      sync(); q('#w-type').onchange = sync;
      q('[data-x=cancel]').onclick = closeSheet;
      q('[data-x=save]').onclick = () => {
        const name = q('#w-name').value.trim(); if (!name) { q('#w-name').focus(); toast('Give the workout a name'); return; }
        if (nameTaken('wods', q('#w-name'), isNew ? null : w)) return;
        const type = q('#w-type').value; let target;
        if (type === 'time') {
          const sec = wholeNum(q('#w-t-s').value); if (sec > 59) { q('#w-t-s').focus(); toast('Seconds must be 0 to 59'); return; }
          target = wholeNum(q('#w-t-m').value) * 60 + sec || null;
        } else target = type === 'load' ? readKg(q('#w-t')) : wholeNum(q('#w-t').value) || null;
        const roundReps = type === 'rounds' ? wholeNum(q('#w-rr').value) || null : null;
        const most = Math.max(0, ...w.results.map((x) => x.reps));
        if (roundReps && type === 'rounds' && most >= roundReps) { q('#w-rr').focus(); toast(`A logged result has ${most} extra reps, so a round needs more than that`); return; }
        Object.assign(w, { name, type, target, roundReps, workout: q('#w-desc').value.trim(), notes: q('#w-notes').value.trim(), rxLabel: q('#w-rxl').value.trim(), rxKg: [readKg(q('#w-rx1')), readKg(q('#w-rx2'))].filter((k) => k !== null) });
        if (isNew) { state.wods.push(w); ui.detail.wods = w.id; }
        save(); closeSheet(); render(); toast(isNew ? `Added ${esc(name)}` : 'Workout updated');
      };
      if (!isNew) q('[data-x=delete]').onclick = () => { closeSheet(); deleteWod(w); };
      if (isNew) setTimeout(() => q('#w-name')?.focus(), 50);
    });
  }

  function resultSheet(wodId, resultId, preset) {
    const w = findWod(wodId); if (!w) return;
    const isNew = !resultId; const ex = isNew ? null : w.results.find((x) => x.id === resultId); if (!isNew && !ex) return;
    const ranked = rankedResults(w); const last = ranked[ranked.length - 1]; const b = mainBest(w);
    let rx = ex ? ex.rx : last ? last.rx : true;
    const score = w.type === 'time' ? timeInputs('x-t', 'Time', ex ? ex.seconds : 0)
      : w.type === 'rounds' ? `<div class="row"><label class="field"><span>Full rounds</span><input id="x-rounds" type="number" inputmode="numeric" min="0" step="1" value="${ex ? ex.rounds : ''}"></label>
          <label class="field"><span>Extra reps</span><input id="x-reps" type="number" inputmode="numeric" min="0" step="1" value="${ex ? ex.reps : ''}" placeholder="0"></label></div>`
        : w.type === 'reps' ? `<label class="field"><span>Total reps</span><input id="x-reps" type="number" inputmode="numeric" min="1" step="1" value="${ex ? ex.reps : ''}"></label>`
          : kgInput('x-kg', `Weight (${unitLabel()})`, ex ? ex.kg : null);
    openSheet(`
      <h2 id="sheetTitle">${isNew ? 'Log result' : 'Edit result'}</h2>
      <p class="muted">${esc(w.name)}${isNew && b ? ` · best ${b.rx ? 'Rx' : 'scaled'}: ${esc(fmtScore(w, b, true))}` : ''}</p>
      <label class="field"><span>Date</span><input id="x-date" type="date" value="${esc(ex ? ex.date : todayISO())}" max="${todayISO()}"></label>
      ${score}
      <div class="field"><span>How you did it</span><div class="seg wod-rxseg" role="group" aria-label="Rx or scaled"><button type="button" data-rx="1">Rx (as written)</button><button type="button" data-rx="">Scaled</button></div></div>
      ${w.type === 'load' ? '' : kgInput('x-kg', `Weight used in ${unitLabel()} (optional)`, ex ? ex.kg : null)}
      ${feelField()}
      <label class="field"><span>Add Note (optional)</span><textarea id="x-note" class="note" rows="1" placeholder="e.g. go deeper, heels flat, go heavier" autocomplete="off">${esc(ex ? ex.note : '')}</textarea></label>
      <div class="sheet-actions"><button class="btn" data-x="cancel">Cancel</button><button class="btn primary" data-x="save" ${isNew ? '' : 'data-edit'}>${isNew ? 'Save' : 'Save changes'}</button></div>
      ${isNew ? '' : `<div class="divider"></div><button class="btn danger block" data-x="delete">${I.trash} Delete result</button>`}
    `, (root) => {
      const q = (x) => root.querySelector(x);
      const feel = mountFeel(root, ex && ex.feel);
      const seg = () => root.querySelectorAll('[data-rx]').forEach((x) => { const on = !!x.dataset.rx === rx; x.className = on ? 'on' : ''; x.setAttribute('aria-pressed', on); });
      seg(); root.querySelectorAll('[data-rx]').forEach((x) => { x.onclick = () => { rx = !!x.dataset.rx; seg(); }; });
      const first = q('#x-t-m') || q('#x-rounds') || q('#x-reps') || q('#x-kg');
      q('[data-x=cancel]').onclick = closeSheet;
      q('[data-x=save]').onclick = () => {
        const n = { date: q('#x-date').value || todayISO(), seconds: 0, rounds: 0, reps: 0, kg: readKg(q('#x-kg')), rx, note: q('#x-note').value.trim(), feel: feel() };
        if (w.type === 'time') {
          const sec = wholeNum(q('#x-t-s').value); if (sec > 59) { q('#x-t-s').focus(); toast('Seconds must be 0 to 59'); return; }
          n.seconds = wholeNum(q('#x-t-m').value) * 60 + sec;
        }
        if (w.type === 'rounds') n.rounds = wholeNum(q('#x-rounds').value);
        if (w.type === 'rounds' || w.type === 'reps') n.reps = wholeNum(q('#x-reps').value);
        if (w.type === 'rounds' && w.roundReps && n.reps >= w.roundReps) { q('#x-reps').focus(); toast(`A full round is ${w.roundReps} reps, so extra reps must be fewer`); return; }
        if (!wodValid(w, n)) { first.focus(); toast('Enter your score'); return; }
        if (n.date > todayISO()) { q('#x-date').focus(); toast('The date can’t be in the future'); return; }
        const entry = ex || { id: uid() }; Object.assign(entry, n);
        if (isNew) w.results.push(entry);
        if (preset) preset.onSaved(entry);
        save(); closeSheet(); render();
        if (!isNew) { toast('Result updated'); return; }
        const undo = () => { w.results = w.results.filter((x) => x !== entry); save(); render(); };
        const st = rankedResults(w).find((e) => e.id === entry.id).status;
        if (st === 'pr') toast(`<span class="pr-badge big">PR</span> New ${rx ? '' : 'scaled '}best · ${esc(fmtScore(w, entry, true))}`, undo, 'pr');
        else toast(st === 'first' ? `First ${rx ? 'Rx' : 'scaled'} result logged` : 'Result logged', undo);
      };
      if (!isNew) q('[data-x=delete]').onclick = () => {
        deleteResult(w, ex);
      };
      if (isNew && !preset) setTimeout(() => first.focus(), 50);
    });
  }

  const WOD_HEADERS = ['wod', 'date', 'scored_by', 'time_seconds', 'rounds', 'reps', 'weight_kg', 'rx', 'note'];
  async function exportWodsCSV() {
    const rows = [WOD_HEADERS.join(',')];
    state.wods.forEach((w) => rankedResults(w).forEach((x) => {
      rows.push([w.name, x.date, w.type, w.type === 'time' ? x.seconds : '', w.type === 'rounds' ? x.rounds : '', w.type === 'rounds' || w.type === 'reps' ? x.reps : '', x.kg ? Math.round(x.kg * 100) / 100 : '', x.rx ? 'yes' : 'no', x.note].map(csvCell).join(','));
    }));
    await deliverFile(`rep-life-wods-${todayISO()}.csv`, 'text/csv', rows.join('\r\n'));
  }

  /* ---------- Dashboard (home screen): everything here is derived, nothing extra is stored ---------- */
  const KINDS = { skills: ['Skill', SERIES_COLORS[0]], lifts: ['Lift', SERIES_COLORS[1]], wods: ['WOD', SERIES_COLORS[2]], routines: ['Routine', 'var(--routine)'] };
  const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const addDays = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return isoOf(d); };
  const weekdayOf = (iso) => (new Date(iso + 'T12:00:00').getDay() + 6) % 7; // Monday = 0

  // What was trained per day: Map(date -> [{ kind, x, tags }]), each item once a day.
  // tags pick the dot colour: anything logged from a routine counts as a routine.
  function trainingByDay() {
    const m = new Map();
    const add = (kind, x, entries, marked) => new Set(entries.map((e) => e.date).concat(marked || [])).forEach((d) => {
      const day = entries.filter((e) => e.date === d); const tags = [];
      if (day.some((e) => e.routine)) tags.push('routines');
      if (!day.length || day.some((e) => !e.routine)) tags.push(kind);
      if (!m.has(d)) m.set(d, []); m.get(d).push({ kind, x, tags });
    });
    state.skills.forEach((sk) => add('skills', sk, sk.bestReps.filter((e) => sk.practiceLog.includes(e.date)), sk.practiceLog));
    state.lifts.forEach((l) => add('lifts', l, l.sessions));
    state.wods.forEach((w) => add('wods', w, w.results));
    return m;
  }

  // PRs from all three logs, newest first. First logs are baselines, not PRs.
  function allPRs() {
    const out = [];
    state.skills.forEach((sk) => rankedReps(sk).forEach((e, i) => { if (e.status === 'pr') out.push({ i, kind: 'skills', x: sk, date: e.date, name: e.movement, val: `${e.reps} rep${e.reps === 1 ? '' : 's'}${fmtExtra(e)}` }); }));
    state.lifts.forEach((l) => rankedSessions(l).forEach((e, i) => {
      if (e.status !== 'pr' && !e.repPRs.length) return;
      const reps = e.repPRs.map((n) => `${n}RM ${fmtW(Math.max(...e.sets.filter((q) => q.reps === n).map((q) => q.kg)))}`).join(' · ');
      out.push({ i, kind: 'lifts', x: l, date: e.date, name: l.name, val: e.status === 'pr' ? `${fmtW(e.e1)}${handTxt(l)} est. 1RM` : reps + handTxt(l) });
    }));
    state.wods.forEach((w) => rankedResults(w).forEach((e, i) => { if (e.status === 'pr') out.push({ i, kind: 'wods', x: w, date: e.date, name: w.name, val: `${fmtScore(w, e, true)}${e.rx ? '' : ' scaled'}` }); }));
    CARDIO_TYPES.forEach((t) => { const sk = cardioSkill(t.key); if (sk) cardioPRs(t).forEach((p) => out.push({ i: p.i, kind: 'cardio', x: sk, key: t.key, date: p.date, name: t.name, val: p.val })); });
    return out.sort((a, b) => b.date.localeCompare(a.date) || b.i - a.i);
  }

  // A slogan and a photo at the top of the dashboard, with an optional background. All are optional.
  // Background art and the slogan lettering are in banners.css.
  const BANNERS = [['', 'None'], ['cherry', 'Cherry Blossom'], ['cats', 'Purrfect'], ['dogs', 'Puppy Love'], ['steel', 'Steel Plate'], ['camo', 'Camouflage'], ['carbon', 'Carbon Fibre'], ['mountain', 'Mountain Range'], ['compass', 'Compass and Map']];
  const banner = () => (BANNERS.some(([k]) => k === state.settings.banner) ? state.settings.banner : '');
  const SLOGANS = [['', 'None'], ['noeasy', 'No Easy Day'], ['earnit', 'Earn It'], ['onemore', 'One More Rep'], ['goforit', 'Go For It!'], ['inspire', 'Inspire Me'], ['custom', 'Custom']];
  const SLOGAN_MAX = 18;
  const slogan = () => (SLOGANS.some(([k]) => k === state.settings.slogan) ? state.settings.slogan : '');
  const ownSlogan = () => String(state.settings.sloganText || '').trim();
  // Inspire Me: a new message each day from the hidden library in inspire.js. Once something is on Plan Today it
  // switches to one that suits most of the plan, and holds that type for the rest of the day.
  function planTheme() {
    const plan = state.plan; if (!plan || plan.date !== todayISO()) return '';
    const n = { lift: 0, skill: 0, cardio: 0, move: 0 }; const groups = plan.groups || [];
    const named = (g, re) => !!g && (re.test(g.from || '') || re.test(g.name || ''));
    plan.items.forEach((it) => {
      const x = planFind(it); if (!x) return;
      const g = groups.find((y) => y.id === it.grp); const v = viewOf(it.kind, x.id);
      if (named(g, /^Warm-up:/)) return;
      if (named(g, /^(kb:|Kettlebell)/)) n.lift += 1;
      else if (v === 'lifts' || v === 'machines') n.lift += 1;
      else if (v === 'wods' || cardioKeys().includes(x.key)) n.cardio += 1;
      else if (v === 'stretches' || v === 'pilates') n.move += 1;
      else n.skill += 1;
    });
    // A timed workout counts for a few movements.
    n.cardio += 3 * (groups.filter((g) => g.wod).length + (plan.wod ? 1 : 0));
    const top = Object.keys(n).sort((a, b) => n[b] - n[a])[0];
    // Only warm-ups planned: treat it as mobility.
    return n[top] ? top : plan.items.some((it) => planFind(it)) ? 'move' : '';
  }
  function inspireText() {
    const lib = window.NEXTREP_INSPIRE; if (!lib) return '';
    const today = todayISO(); let theme = planTheme(); const held = state.settings.inspired;
    if (theme && held && held.date === today && lib[held.theme]) theme = held.theme;
    else if (theme && state.settings.view === 'home') { state.settings.inspired = { date: today, theme }; save(); }
    const list = lib[theme] || lib.general; const day = Math.round(Date.parse(`${today}T00:00:00Z`) / 864e5);
    return list[day % list.length];
  }
  const sloganHtml = () => {
    const k = slogan();
    if (k === 'inspire') return `<b class="slogan nf-stencil">${esc(inspireText())}</b>`;
    if (k === 'custom') return ownSlogan() ? `<b class="slogan nf-stencil">${esc(ownSlogan())}</b>` : '';
    return k ? `<span class="slogan sl-${k}" role="img" aria-label="${SLOGANS.find(([x]) => x === k)[1]}"></span>` : '';
  };
  const myPhoto = () => (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(state.settings.myPhoto || '') ? state.settings.myPhoto : '');
  const renderMe = () => (sloganHtml() || myPhoto() || banner() ? `<div class="me${banner() ? ` has-bg bg-${banner()}` : ''}">${myPhoto() ? `<img src="${myPhoto()}" alt="Your photo" width="64" height="64">` : ''}${sloganHtml()}</div>` : '');

  // The whole photo is kept (made smaller), so its position in the circle can be changed later.
  const PHOTO_MAX = 640; const ZOOM_MAX = 4;
  const fullPhoto = () => (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(state.settings.myPhotoFull || '') ? state.settings.myPhotoFull : myPhoto());
  function shrinkPhoto(file, done) {
    const url = URL.createObjectURL(file); const img = new Image();
    img.onload = () => {
      const k = Math.min(1, PHOTO_MAX / Math.max(img.naturalWidth, img.naturalHeight)); const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const side = Math.min(c.width, c.height);
      // Tall photos start a little high, where faces usually are.
      URL.revokeObjectURL(url); done(c.toDataURL('image/jpeg', 0.85), { x: 0.5, y: ((c.height - side) * 0.35 + side / 2) / c.height, z: 1 });
    };
    img.onerror = () => { URL.revokeObjectURL(url); done(''); };
    img.src = url;
  }
  // The square of the photo that shows in the circle. Keeps the position inside the picture.
  function cropOf(img, pos) {
    const w = img.naturalWidth; const h = img.naturalHeight;
    const z = Math.min(ZOOM_MAX, Math.max(1, Number(pos.z) || 1)); const side = Math.min(w, h) / z;
    const mid = (v, size) => Math.min(size - side / 2, Math.max(side / 2, (Number.isFinite(v) ? v : 0.5) * size));
    const cx = mid(pos.x, w); const cy = mid(pos.y, h);
    Object.assign(pos, { x: cx / w, y: cy / h, z });
    return { sx: cx - side / 2, sy: cy - side / 2, side };
  }

  // Drag the photo to move it; pinch, scroll or use the slider to zoom.
  function wireCrop(root) {
    const box = root.querySelector('.me-crop'); const zoom = root.querySelector('#meZoom'); const img = box.querySelector('img');
    let pos = { x: 0.5, y: 0.5, z: 1, ...(state.settings.myPhotoPos || {}) };
    const draw = () => {
      if (!img.naturalWidth || !box.clientWidth) return;
      const c = cropOf(img, pos); const k = box.clientWidth / c.side;
      img.style.width = `${img.naturalWidth * k}px`; img.style.transform = `translate(${-c.sx * k}px, ${-c.sy * k}px)`;
      zoom.value = pos.z;
    };
    const keep = () => {
      if (!img.naturalWidth || !fullPhoto()) return;
      const c = cropOf(img, pos); const out = document.createElement('canvas'); out.width = out.height = 256;
      out.getContext('2d').drawImage(img, c.sx, c.sy, c.side, c.side, 0, 0, 256, 256);
      if (!state.settings.myPhotoFull) state.settings.myPhotoFull = img.src;
      state.settings.myPhotoPos = { ...pos }; state.settings.myPhoto = out.toDataURL('image/jpeg', 0.85); save(); render();
    };
    const move = (dx, dy) => {
      if (!img.naturalWidth) return;
      const c = cropOf(img, pos); const k = box.clientWidth / c.side;
      pos.x -= dx / k / img.naturalWidth; pos.y -= dy / k / img.naturalHeight; draw();
    };
    const points = new Map(); let changed = false;
    const gap = () => { const [a, b] = [...points.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    box.onpointerdown = (e) => { e.preventDefault(); box.setPointerCapture(e.pointerId); points.set(e.pointerId, { x: e.clientX, y: e.clientY }); };
    box.onpointermove = (e) => {
      const was = points.get(e.pointerId); if (!was) return;
      const before = points.size > 1 ? gap() : 0;
      points.set(e.pointerId, { x: e.clientX, y: e.clientY }); changed = true;
      if (points.size > 1) { if (before) pos.z *= gap() / before; draw(); } else move(e.clientX - was.x, e.clientY - was.y);
    };
    box.onpointerup = box.onpointercancel = (e) => { points.delete(e.pointerId); if (!points.size && changed) { changed = false; keep(); } };
    box.onkeydown = (e) => {
      const step = { ArrowLeft: [-5, 0], ArrowRight: [5, 0], ArrowUp: [0, -5], ArrowDown: [0, 5] }[e.key];
      if (step) { e.preventDefault(); move(...step); keep(); }
    };
    box.addEventListener('wheel', (e) => { e.preventDefault(); pos.z *= e.deltaY < 0 ? 1.08 : 1 / 1.08; draw(); keep(); }, { passive: false });
    zoom.oninput = () => { pos.z = Number(zoom.value); draw(); };
    zoom.onchange = keep;
    img.onload = draw;
    root.querySelector('#meSlogan').closest('details').addEventListener('toggle', draw);
    return (fresh) => { pos = { x: 0.5, y: 0.5, z: 1, ...(fresh || {}) }; const p = fullPhoto(); if (p) img.src = p; draw(); return keep; };
  }

  const meSettings = () => `<details class="set-sec" name="settings"><summary><h3 class="sheet-sub">Slogan and Photo</h3>${I.chev}</summary><div class="set-body">
      <div class="slogan-pick" role="group" aria-label="Slogan">${SLOGANS.map(([k, l]) => `<button type="button" class="btn ${k === slogan() ? 'on' : ''}" data-slogan-pick="${k}" aria-pressed="${k === slogan()}" aria-label="${l}">${k && k !== 'custom' && k !== 'inspire' ? `<span class="slogan sl-${k}" aria-hidden="true"></span>` : l}</button>`).join('')}</div>
      <div class="me-own" ${slogan() === 'custom' ? '' : 'hidden'}>
        <label class="me-label" for="meSlogan">Your slogan (up to ${SLOGAN_MAX} characters)</label>
        <input type="text" id="meSlogan" class="me-input" maxlength="${SLOGAN_MAX}" placeholder="Type your slogan here" autocomplete="off" value="${esc(state.settings.sloganText || '')}"></div>
      <div class="me-adjust" ${myPhoto() ? '' : 'hidden'}>
        <div class="me-crop" tabindex="0" role="group" aria-label="Move your photo inside the circle. Drag, or use the arrow keys."><img alt="Your photo" draggable="false" ${myPhoto() ? `src="${fullPhoto()}"` : ''}></div>
        <label class="me-zoom"><span>Zoom</span><input type="range" id="meZoom" min="1" max="${ZOOM_MAX}" step="0.01" value="1"></label>
        <p class="hint-line">Drag the photo to fit it in the circle.</p></div>
      <div class="me-photo">
        <label class="btn">Choose photo<input type="file" id="mePhoto" accept="image/*" class="sr"></label>
        <button type="button" class="btn ghost" data-me-remove ${myPhoto() ? '' : 'hidden'}>Remove photo</button></div>
      </div></details>`;

  // A long Custom slogan is sized down until it all fits.
  function fitNames() {
    document.querySelectorAll('.me b').forEach((el) => {
      el.style.fontSize = '';
      if (!el.clientWidth) return;
      let size = parseFloat(getComputedStyle(el).fontSize);
      while (el.scrollWidth > el.clientWidth && size > 8) { size -= 1; el.style.fontSize = `${size}px`; }
    });
  }
  if (document.fonts) document.fonts.addEventListener('loadingdone', fitNames);
  window.addEventListener('resize', fitNames);

  function wireMe(root) {
    const box = root.querySelector('#meSlogan'); const sec = box.closest('details');
    const picks = root.querySelectorAll('[data-slogan-pick]'); const own = root.querySelector('.me-own'); const adjust = root.querySelector('.me-adjust'); const place = wireCrop(root); const remove = root.querySelector('[data-me-remove]');
    picks.forEach((b) => { b.onclick = () => {
      state.settings.slogan = b.dataset.sloganPick; save(); render(); fitNames();
      picks.forEach((o) => { o.classList.toggle('on', o === b); o.setAttribute('aria-pressed', o === b); });
      own.hidden = slogan() !== 'custom';
      // Focus has to happen during the tap, or phones ignore it.
      if (slogan() === 'custom' && !ownSlogan()) box.focus({ preventScroll: true });
    }; });
    box.oninput = () => { state.settings.sloganText = box.value.slice(0, SLOGAN_MAX); save(); render(); fitNames(); };
    const show = () => { adjust.hidden = remove.hidden = !myPhoto(); save(); render(); };
    root.querySelector('#mePhoto').onchange = (e) => {
      const file = e.target.files && e.target.files[0]; e.target.value = '';
      if (file) shrinkPhoto(file, (data, pos) => {
        if (!data) { toast('That picture could not be read'); return; }
        Object.assign(state.settings, { myPhotoFull: data, myPhotoPos: pos });
        const img = new Image(); img.onload = () => {
          const c = cropOf(img, { ...pos }); const out = document.createElement('canvas'); out.width = out.height = 256;
          out.getContext('2d').drawImage(img, c.sx, c.sy, c.side, c.side, 0, 0, 256, 256);
          state.settings.myPhoto = out.toDataURL('image/jpeg', 0.85); show(); place(pos); box.dispatchEvent(new Event('change', { bubbles: true }));
        };
        img.src = data;
      });
    };
    remove.onclick = () => { Object.assign(state.settings, { myPhoto: '', myPhotoFull: '', myPhotoPos: null }); show(); };
    place(state.settings.myPhotoPos);
    // Once the slogan or photo changes, the ✕ at the top right becomes Save. Changes are already kept as you go.
    const head = root.querySelector('[data-x=x]');
    const snap = () => JSON.stringify([slogan(), ownSlogan(), myPhoto()]);
    const start = snap();
    const mark = () => {
      const changed = snap() !== start;
      head.className = changed ? 'btn sm primary' : 'icon-btn'; head.textContent = changed ? 'Save' : '✕';
      head.setAttribute('aria-label', changed ? 'Save' : 'Close');
    };
    ['input', 'click', 'change', 'pointerup', 'keyup'].forEach((t) => sec.addEventListener(t, () => setTimeout(mark, 0)));
    new MutationObserver(mark).observe(sec, { subtree: true, attributes: true, attributeFilter: ['hidden', 'src'] });
  }

  // One line on the dashboard: the areas (or exercises) most overdue. Opens the full card.
  function renderDueLine() {
    const r = recommended().find((x) => x.id === 'due'); if (!r) return '';
    const names = dueBy() === 'exercises'
      ? r.items.filter((c) => c.days === null || c.days > 1).map((c) => shortName(c.x))
      : [...new Set(r.items.filter((c) => c.groupDays === null || c.groupDays > 1).map((c) => c.group))];
    const text = names.slice(0, 2).join(', ') || 'all covered lately';
    return `<button type="button" class="card due-line" data-act="due-open"><span><b>What you’re due for:</b> ${esc(text)}</span><span aria-hidden="true">›</span></button>`;
  }

  function renderHome() {
    const today = todayISO();
    return `<div class="dash">
      <h1 class="sr">Dashboard</h1>
      ${renderMe()}
      ${renderWeek(today)}
      ${renderLastTrained(today)}
      ${renderDueLine()}
      <button type="button" class="btn primary block plan-cta" data-act="nav" data-view="plan">Plan Today${planLine() ? `<span>${esc(planLine())}</span>` : ''}</button>
      <ul class="dash-sections prog-list" data-hold="dashsec">${dashOrder(state.settings.dashOrder).map((k) => `<li class="prog-item dash-item" data-prog="${k}">${({ today: renderToday, prs: renderHomePRs, milestones: renderHomeSkills })[k](today)}</li>`).join('')}</ul>
    </div>`;
  }

  // Everything logged today, with sets and reps.
  function renderToday(today) {
    let sets = 0; let reps = 0; const rows = [];
    // The name opens the exercise; each line of numbers opens that entry to edit. lines: [text, action attributes, spoken label]
    const row = (kind, x, lines, tab) => rows.push(`<li class="td-item"><button type="button" class="td-name" data-act="go" data-kind="${kind}" data-id="${x.id}" ${tab ? `data-tab="${tab}"` : ''} data-k="t-${x.id}">
      <img src="${figOf(x)}" alt="" width="44" height="44"><b>${esc(shortName(x))}</b></button>
      ${lines.map(([t, attrs, say]) => (attrs ? `<button type="button" class="td-line" ${attrs} aria-label="${esc(`${say || 'Edit'} ${shortName(x)}: ${t}`)}"><span>${esc(t)}</span><span class="td-edit">${I.pencil}${say || 'Edit'}</span></button>` : `<p class="td-line"><span>${esc(t)}</span></p>`)).join('')}</li>`);
    state.skills.forEach((sk) => {
      const log = sk.bestReps.filter((e) => e.date === today); const stages = sk.stages.filter((x) => x.done && String(x.completedAt || '').slice(0, 10) === today);
      if (!log.length && !stages.length && !sk.practiceLog.includes(today)) return;
      log.forEach((e) => { const a = setsOf(e); sets += a.length; if (!unitOf(e.movement)) reps += a.reduce((n, v) => n + v, 0); });
      const plain = (m) => m.replace(/\s*\([a-z]+\)\s*$/i, '');
      const same = (m) => canon(plain(m)).replace(/s$/, '') === canon(shortName(sk)).replace(/s$/, '');
      const text = log.map((e) => [`${same(e.movement) ? '' : `${plain(e.movement)}: `}${fmtWork(e)}${fmtExtra(e)}`, `data-act="edit-reps" data-skill="${sk.id}" data-rep="${e.id}"`]).concat(stages.map((x) => [`Stage done: ${x.name}`]));
      row('skills', sk, text.length ? text : [['Trained, no numbers', `data-act="log-reps" data-skill="${sk.id}"`, 'Add']], log.length || !stages.length ? 'reps' : 'stages');
    });
    state.lifts.forEach((l) => { const log = l.sessions.filter((e) => e.date === today); if (!log.length) return;
      log.forEach((e) => { sets += e.sets.length; reps += e.sets.reduce((n, v) => n + v.reps, 0); });
      row('lifts', l, log.map((e) => [fmtSets(e.sets) + handTxt(l), `data-act="edit-session" data-lift="${l.id}" data-session="${e.id}"`])); });
    const moves = rows.length;
    state.wods.forEach((w) => { const log = w.results.filter((e) => e.date === today); if (log.length) row('wods', w, log.map((e) => [`${fmtScore(w, e, true)}${e.rx ? ' (Rx)' : ' (scaled)'}`, `data-act="edit-result" data-wod="${w.id}" data-result="${e.id}"`])); });
    const wods = rows.length - moves; const n = (v, one) => `${v.toLocaleString()} ${one}${v === 1 ? '' : 's'}`;
    const sum = [moves ? n(moves, 'exercise') : '', wods ? n(wods, 'workout') : '', sets ? n(sets, 'set') : '', reps ? n(reps, 'rep') : ''].filter(Boolean).join(' · ');
    return `<section class="card dash-card today-card" aria-labelledby="td-t"><div class="dash-head ms-head"><div><h2 id="td-t">Today</h2><p>${sum || 'Nothing logged yet'}</p></div><button type="button" class="btn sm" data-act="log-any" aria-label="Log an exercise">${I.plus} Log</button></div>
      ${rows.length ? `<ul class="dash-list">${rows.join('')}</ul>` : ''}</section>`;
  }

  // This week (from Monday) the full day is enough; earlier days show the short day and date.
  const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const lastDay = (d, today) => (d >= addDays(today, -weekdayOf(today)) ? DAY_NAMES[weekdayOf(d)] : `${WEEKDAYS[weekdayOf(d)]} ${fmtShort(d)}`);
  // The three most recent training days before today (today has its own card): one line each, tap for the full day.
  function renderLastTrained(today) {
    const log = trainingByDay(); const days = [...log.keys()].filter((d) => d < today).sort().reverse().slice(0, 3);
    const dot = (tags) => `<i style="background:${KINDS[tags[0]][1]}" role="img" aria-label="${KINDS[tags[0]][0]}"></i>`;
    const line = (d) => { const list = log.get(d); const open = ui.ltOpen === d; return `<li><button type="button" class="lt-line" data-act="lt-day" data-d="${d}" aria-expanded="${open}">
        <b>${lastDay(d, today)}</b><span class="lt-names">${list.slice(0, 2).map(({ x, tags }) => `<span>${dot(tags)}<span>${esc(shortName(x))}</span></span>`).join('')}</span>${list.length > 2 ? `<em>+${list.length - 2}</em>` : ''}</button>
      ${open ? `<div class="wk-items">${list.map(({ kind, x, tags }) => `<button type="button" class="wk-chip" data-act="go" data-kind="${kind}" data-id="${x.id}" data-k="l-${d}-${x.id}">${dot(tags)}${esc(shortName(x))}</button>`).join('')}</div>` : ''}</li>`; };
    return `<section class="card dash-card lt-card" aria-labelledby="lt-t"><div class="dash-head"><h2 id="lt-t">Last Trained</h2></div>
      ${days.length ? `<ul>${days.map(line).join('')}</ul>` : '<p class="dash-empty">Your last three training days will show here.</p>'}
    </section>`;
  }

  function renderWeek(today) {
    const start = addDays(today, ui.week * 7 - weekdayOf(today)); const days = WEEKDAYS.map((_, i) => addDays(start, i));
    const log = trainingByDay(); const trained = days.filter((d) => log.has(d));
    const title = ui.week === 0 ? 'This week' : ui.week === -1 ? 'Last week' : `${fmtShort(days[0])} – ${fmtShort(days[6])}`;
    const dot = (k) => `<i style="background:${KINDS[k][1]}"></i>`;
    const pick = days.includes(ui.pick) ? ui.pick : '';
    const kindsOf = (d) => Object.keys(KINDS).filter((k) => (log.get(d) || []).some((e) => e.tags.includes(k)));
    return `<section class="card dash-card wk-card" aria-labelledby="wk-t">
      <div class="dash-head wk-head"><div><h2 id="wk-t">${esc(title)}</h2><p>${trained.length ? `${trained.length} training day${trained.length === 1 ? '' : 's'}` : 'Nothing logged'}</p></div>
        <span class="wk-nav"><button type="button" class="icon-btn" data-act="calendar" aria-label="Month calendar">${I.cal}</button><button type="button" class="btn sm wk-today" data-act="week-today" ${ui.week === 0 ? 'disabled' : ''}>Today</button><button type="button" class="icon-btn prev" data-act="week" data-dir="-1" aria-label="Previous week">${I.chev}</button><button type="button" class="icon-btn next" data-act="week" data-dir="1" aria-label="Next week" ${ui.week === 0 ? 'disabled' : ''}>${I.chev}</button></span></div>
      <ul class="wk-tools prog-list" data-hold="weektools">${toolOrder(state.settings.toolOrder).map((k) => `<li class="prog-item tool-item" data-prog="${k}"><button type="button" class="icon-btn wk-big" data-act="${k}" aria-label="${TOOLS[k][1]}">${I[TOOLS[k][2]]}</button></li>`).join('')}</ul>
      <div class="wk-strip">${days.map((d, i) => `<button type="button" class="wk-day ${d === today ? 'today' : ''} ${log.has(d) ? 'on' : ''} ${d === pick ? 'sel' : ''}" data-act="week-day" data-d="${d}" ${d > today ? 'disabled' : ''} aria-expanded="${d === pick}" aria-label="${esc(fmtDate(d))}${kindsOf(d).length ? `: ${kindsOf(d).map((k) => KINDS[k][0]).join(', ')}` : ''}"><span>${WEEKDAYS[i]}</span><b>${Number(d.slice(8))}</b><em>${kindsOf(d).map(dot).join('')}</em></button>`).join('')}</div>
      ${pick ? `<div class="wk-picked"><h3 class="sheet-sub">${pick === today ? 'Today' : `${WEEKDAYS[weekdayOf(pick)]} ${esc(fmtDate(pick))}`}</h3>
        ${log.has(pick) ? `<div class="wk-items">${log.get(pick).map(({ kind, x, tags }) => `<button type="button" class="wk-chip" data-act="go" data-kind="${kind}" data-id="${x.id}" data-k="w-${pick}-${x.id}">${dot(tags[0])}${esc(shortName(x))}</button>`).join('')}</div>` : '<p class="muted">Nothing logged on this day.</p>'}</div>` : ''}
      ${trained.length ? `<div class="legend wk-legend">${Object.keys(KINDS).map((k) => `<span class="lg">${dot(k)}${KINDS[k][0]}</span>`).join('')}</div>` : ''}
    </section>`;
  }

  // Open a skill, lift or workout from the dashboard; its back button returns there.
  function goFromHome(kind, id, tab, key) {
    ui.homeY = window.scrollY; ui.homeKey = key; ui.fromHome = true;
    const to = viewOf(kind, id); ui.detail[to] = id; if (kind === 'skills') { ui.tab[id] = tab || 'stages'; }
    state.settings.view = to; save(); render(); window.scrollTo(0, 0); $('.back-btn').focus({ preventScroll: true });
  }

  // Percentages of a one-rep max, and the plates for each side of the bar.
  const PLATES = { kg: [25, 20, 15, 10, 5, 2.5, 1.25], lb: [45, 35, 25, 10, 5, 2.5] };
  const BARS = { kg: [20, 15, 10], lb: [45, 35, 25] };
  const PERCENTS = [100, 95, 90, 85, 80, 75, 70, 65, 60, 55, 50];
  const STEP = 0.25; // every plate is a multiple of this, in kg or lb
  // Fewest plates per side that reach the target, or the closest weight below it.
  function loadPlates(perSide, plates) {
    const goal = Math.max(0, Math.min(4000, Math.floor(perSide / STEP + 1e-6))); const units = plates.map((p) => Math.round(p / STEP));
    const count = [0]; const last = [0]; let best = 0;
    for (let n = 1; n <= goal; n++) {
      count[n] = Infinity;
      units.forEach((u) => { if (u <= n && count[n - u] + 1 < count[n]) { count[n] = count[n - u] + 1; last[n] = u; } });
      if (count[n] < Infinity) best = n;
    }
    const used = []; for (let n = best; n > 0; n -= last[n]) used.push(last[n] * STEP);
    return { side: best * STEP, used: used.sort((x, y) => y - x) };
  }
  // keep: what was typed, in kg, so switching kg/lbs inside the calculator converts it without drifting.
  function calculatorSheet(keep = {}) {
    const u = unit(); let maxKg = keep.maxKg || 0; let totalKg = keep.totalKg || 0; const num = (v) => String(Math.round(v * 100) / 100);
    const shown = (kg) => Math.round(kgToDisplay(kg) * 10) / 10;
    const lifts = state.lifts.filter((l) => !l.perHand && (!l.machine || l.sessions.length))
      .map((l) => ({ l, max: Math.max(0, ...rankedSessions(l).map((s) => s.e1)) }))
      .sort((a, b) => shortName(a.l).localeCompare(shortName(b.l)));
    const start = lifts.find((x) => x.l.id === state.settings.calcLift) || (state.settings.calcLift === '' ? null : lifts.find((x) => x.max));
    const barKg = (state.settings.calcBar || {})[u] || displayToKg(BARS[u][0]);
    const off = new Set((state.settings.platesOff || {})[u] || []);
    openSheet(`<div class="sheet-head"><h2 id="sheetTitle">Calculator</h2><div class="unit-toggle calc-unit" role="group" aria-label="Weight unit">${[['kg', 'kg'], ['lb', 'lbs']].map(([v, t]) => `<button type="button" data-cu="${v}" aria-pressed="${u === v}" class="${u === v ? 'on' : ''}">${t}</button>`).join('')}</div><button type="button" class="icon-btn" data-x="close" aria-label="Close">✕</button></div>
      <h3 class="sheet-sub">Percentages</h3>
      <label class="field"><span>Lift</span><select id="c-lift"><option value="">Other (type a max)</option>${lifts.map(({ l }) => `<option value="${l.id}" ${start && start.l.id === l.id ? 'selected' : ''}>${esc(shortName(l))}</option>`).join('')}</select></label>
      <label class="field"><span>One-rep max (${unitLabel()})</span><input id="c-max" type="number" inputmode="decimal" min="0" step="any"></label>
      <p class="hint-line" id="c-from"></p>
      <p class="hint-line">Percentages are rounded to the nearest weight you can load. Tap one to see the plates.</p>
      <div class="calc-pct" id="c-pct"></div>
      <div class="divider"></div>
      <h3 class="sheet-sub">Plate loading</h3>
      <div class="row"><label class="field"><span>Total weight (${unitLabel()})</span><input id="c-total" type="number" inputmode="decimal" min="0" step="any"></label>
        <label class="field"><span>Bar (${unitLabel()})</span><input id="c-bar" type="number" inputmode="decimal" min="0" step="any" value="${shown(barKg)}"></label></div>
      <div id="c-load" aria-live="polite"></div>
      <span class="calc-label">Plates you have (tap to turn off)</span>
      <div class="calc-plates">${PLATES[u].map((v) => `<button type="button" class="btn sm ${off.has(v) ? 'off' : 'on'}" data-plate="${v}" aria-pressed="${!off.has(v)}">${num(v)}</button>`).join('')}</div>
    `, (root) => {
      const q = (s) => root.querySelector(s);
      const read = (s) => { const v = parseFloat(q(s).value); return Number.isFinite(v) && v > 0 ? v : 0; };
      const plates = () => PLATES[u].filter((v) => !off.has(v));
      const nearest = (w) => { // nearest weight that can be loaded, up or down
        const bar = read('#c-bar'); if (!plates().length || w <= bar) return bar;
        const lo = bar + 2 * loadPlates((w - bar) / 2, plates()).side;
        const hi = bar + 2 * loadPlates((w - bar) / 2 + Math.min(...plates()), plates()).side;
        return hi - w < w - lo ? hi : lo;
      };
      const drawLoad = () => {
        const total = read('#c-total'); const bar = read('#c-bar');
        if (!total) { q('#c-load').innerHTML = '<p class="muted">Type a weight, or tap a percentage above.</p>'; return; }
        if (total < bar) { q('#c-load').innerHTML = '<p class="muted">That’s lighter than the bar.</p>'; return; }
        const r = loadPlates((total - bar) / 2, plates()); const got = bar + 2 * r.side;
        q('#c-load').innerHTML = `<p class="calc-side">${r.used.length ? `Each side: <b>${r.used.map(num).join(' + ')}</b> ${unitLabel()}` : '<b>Empty bar</b>'}</p>
          ${Math.abs(got - total) > 0.01 ? `<p class="muted">Closest you can load: ${num(got)} ${unitLabel()}</p>` : ''}
          <div class="calc-bar" aria-hidden="true"><i class="calc-sleeve"></i>${r.used.map((v) => `<span style="height:${Math.round(34 + 46 * (v / PLATES[u][0]))}px">${num(v)}</span>`).join('')}</div>`;
      };
      const drawPct = () => {
        const max = read('#c-max');
        q('#c-pct').innerHTML = max ? PERCENTS.map((p) => { const w = nearest(max * p / 100); return `<button type="button" class="calc-row" data-w="${w}"><span>${p}%</span><b>${num(w)} ${unitLabel()}</b></button>`; }).join('') : '';
      };
      const fill = () => {
        const x = lifts.find((y) => y.l.id === q('#c-lift').value);
        q('#c-max').value = x && x.max ? shown(x.max) : '';
        q('#c-from').textContent = x && x.max ? 'Estimated from your lift log. You can type over it.' : x ? 'Nothing logged for this lift yet. Type your max.' : 'Type any one-rep max.';
        drawPct();
      };
      q('[data-x=close]').onclick = closeSheet;
      q('#c-lift').onchange = () => { maxKg = 0; state.settings.calcLift = q('#c-lift').value; save(); fill(); };
      q('#c-max').oninput = () => { maxKg = displayToKg(read('#c-max')); q('#c-from').textContent = ''; drawPct(); };
      q('#c-total').oninput = () => { totalKg = displayToKg(read('#c-total')); drawLoad(); };
      q('.calc-unit').onclick = (e) => {
        const b = e.target.closest('[data-cu]'); if (!b || b.dataset.cu === u) return;
        state.settings.unit = b.dataset.cu; save(); render(); calculatorSheet({ maxKg, totalKg });
      };
      q('#c-bar').oninput = () => { if (read('#c-bar')) { state.settings.calcBar = Object.assign({}, state.settings.calcBar, { [u]: displayToKg(read('#c-bar')) }); save(); } drawPct(); drawLoad(); };
      q('#c-pct').onclick = (e) => { const b = e.target.closest('[data-w]'); if (!b) return; q('#c-total').value = num(Number(b.dataset.w)); totalKg = displayToKg(Number(b.dataset.w)); drawLoad(); q('#c-load').scrollIntoView({ block: 'center', behavior: 'smooth' }); };
      q('.calc-plates').onclick = (e) => {
        const b = e.target.closest('[data-plate]'); if (!b) return; const v = Number(b.dataset.plate);
        if (off.has(v)) off.delete(v); else off.add(v);
        b.className = `btn sm ${off.has(v) ? 'off' : 'on'}`; b.setAttribute('aria-pressed', !off.has(v));
        state.settings.platesOff = Object.assign({}, state.settings.platesOff, { [u]: [...off] }); save(); drawPct(); drawLoad();
      };
      fill();
      if (maxKg) { q('#c-max').value = shown(maxKg); q('#c-from').textContent = ''; drawPct(); }
      if (totalKg) q('#c-total').value = shown(totalKg);
      drawLoad();
    });
  }

  // Month view of the training log. Opens on the month of the week being shown.
  function calendarSheet() {
    const today = todayISO(); const thisMonth = today.slice(0, 7);
    const shown = ui.week === 0 ? today : addDays(today, ui.week * 7 - weekdayOf(today) + 6);
    let month = shown.slice(0, 7); let sel = shown;
    const stepMonth = (m, n) => { const d = new Date(m + '-01T12:00:00'); d.setMonth(d.getMonth() + n); return isoOf(d).slice(0, 7); };
    const dot = (k) => `<i style="background:${KINDS[k][1]}"></i>`;
    openSheet(`<div class="sheet-head"><h2 id="sheetTitle">Training calendar</h2><button type="button" class="icon-btn" data-x="close" aria-label="Close">✕</button></div><div id="cal"></div>`, (root) => {
      const box = root.querySelector('#cal'); root.querySelector('[data-x=close]').onclick = closeSheet;
      const draw = (focus) => {
        const log = trainingByDay(); const first = `${month}-01`; const days = [];
        for (let d = first; d.slice(0, 7) === month; d = addDays(d, 1)) days.push(d);
        const trained = days.filter((d) => log.has(d)).length; const items = log.get(sel) || [];
        const name = new Date(first + 'T12:00:00').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
        box.innerHTML = `<div class="dash-head cal-head"><div><h2>${esc(name)}</h2><p>${trained ? `${trained} training day${trained === 1 ? '' : 's'}` : 'Nothing logged'}</p></div>
            <span class="wk-nav"><button type="button" class="btn sm wk-today" data-c="today" ${month === thisMonth && sel === today ? 'disabled' : ''}>Today</button><button type="button" class="icon-btn prev" data-c="prev" aria-label="Previous month">${I.chev}</button><button type="button" class="icon-btn next" data-c="next" aria-label="Next month" ${month >= thisMonth ? 'disabled' : ''}>${I.chev}</button></span></div>
          <div class="cal-grid">${WEEKDAYS.map((w) => `<span class="cal-w" aria-hidden="true">${w}</span>`).join('')}${'<span></span>'.repeat(weekdayOf(first))}${days.map((d) => {
            const kinds = Object.keys(KINDS).filter((k) => (log.get(d) || []).some((e) => e.tags.includes(k)));
            return `<button type="button" class="wk-day ${log.has(d) ? 'on' : ''} ${d === today ? 'today' : ''} ${d === sel ? 'sel' : ''}" data-d="${d}" ${d > today ? 'disabled' : ''} aria-pressed="${d === sel}" aria-label="${esc(fmtDate(d))}${kinds.length ? `: ${kinds.map((k) => KINDS[k][0]).join(', ')}` : ''}"><b>${Number(d.slice(8))}</b><em>${kinds.map(dot).join('')}</em></button>`;
          }).join('')}</div>
          <div class="legend wk-legend">${Object.keys(KINDS).map((k) => `<span class="lg">${dot(k)}${KINDS[k][0]}</span>`).join('')}</div>
          <div class="divider"></div>
          <h3 class="sheet-sub">${sel === today ? 'Today' : `${WEEKDAYS[weekdayOf(sel)]} ${esc(fmtDate(sel))}`}</h3>
          ${items.length ? `<div class="wk-items">${items.map(({ kind, x, tags }) => `<button type="button" class="wk-chip" data-kind="${kind}" data-id="${x.id}">${dot(tags[0])}${esc(shortName(x))}</button>`).join('')}</div>` : '<p class="muted">Nothing logged on this day.</p>'}`;
        if (focus) { const f = box.querySelector(`${focus}:not(:disabled)`) || box.querySelector('.cal-grid .sel, .cal-grid button'); if (f) f.focus({ preventScroll: true }); }
      };
      box.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b || b.disabled) return;
        if (b.dataset.kind) { closeSheet(); goFromHome(b.dataset.kind, b.dataset.id, '', ''); return; }
        if (b.dataset.d) { sel = b.dataset.d; draw(`[data-d="${sel}"]`); return; }
        const c = b.dataset.c;
        if (c === 'today') { month = thisMonth; sel = today; }
        else {
          month = stepMonth(month, c === 'prev' ? -1 : 1);
          // Select the latest trained day of that month, so its sessions show straight away.
          const done = [...trainingByDay().keys()].filter((d) => d.slice(0, 7) === month && d <= today).sort();
          sel = month === thisMonth ? today : done[done.length - 1] || `${month}-01`;
        }
        draw(`[data-c="${c}"]`);
      });
      // Arrow keys move the chosen date: left and right by a day, up and down by a week.
      const onArrow = (e) => {
        if (!box.isConnected) { document.removeEventListener('keydown', onArrow); return; }
        const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
        if (!step || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        const next = addDays(sel, step); if (next > today) return;
        sel = next; month = next.slice(0, 7); draw(`[data-d="${sel}"]`);
      };
      document.addEventListener('keydown', onArrow);
      draw();
    });
  }

  function renderHomePRs() {
    const prs = allPRs().slice(0, 5);
    return `<section class="card dash-card" aria-labelledby="pr-t"><div class="dash-head ms-head"><h2 id="pr-t">Recent PRs</h2><button type="button" class="icon-btn ms-toggle" data-act="toggle-prs" aria-label="${state.settings.prsClosed ? 'Show' : 'Hide'} recent PRs" aria-expanded="${!state.settings.prsClosed}" aria-controls="pr-body">${I.chev}</button></div>
      <div id="pr-body" ${state.settings.prsClosed ? 'hidden' : ''}>
      ${prs.length ? `<ul class="dash-list">${prs.map((e, n) => `<li><button type="button" class="dash-row" ${e.kind === 'cardio' ? `data-act="cd-go" data-key="${e.key}"` : `data-act="go" data-kind="${e.kind}" data-id="${e.x.id}" data-tab="reps"`} data-k="p-${n}">
        <img src="${figOf(e.x)}" alt="" width="44" height="44"><span class="dash-main"><b>${esc(e.name)}</b><span class="dash-pr">${esc(e.val)}</span></span>
        <span class="dash-side">${esc(relDays(e.date))}</span></button></li>`).join('')}</ul>` : '<p class="dash-empty">No PRs yet. Your first log of anything sets the baseline, and the next best shows here.</p>'}
      </div>
    </section>`;
  }

  const HOLD_LISTS = {
    weektools: { across: true, save: (ids) => { state.settings.toolOrder = toolOrder(ids); save(); render(); } },
    rec: { save: (ids) => saveRecOrder(ids) },
    dashsec: { save: (ids) => { state.settings.dashOrder = dashOrder(ids); save(); render(); } },
    prog: { save: (ids) => saveProgOrder(ids), remove: (id) => hideProg(id) },
    routine: { save: (ids) => saveRoutineOrder(ids), remove: (id) => removeRoutineItem(id) },
    plan: { save: (ids) => savePlanOrder(ids), remove: (id) => removePlanItem(id) },
    plansess: { remove: (id) => removeSession(id) },
    favs: { remove: (id) => removeFav(id) }, // always A to Z
    strows: { remove: (slot, ul) => stRemove(ul.dataset.owner, Number(slot)) },
    catkb: { save: (ids) => saveCatOrder('kb', ids), remove: (id) => catRemove(id) },
    catkbs: { save: (ids) => saveCatOrder('kbs', ids), remove: (id) => catRemove(id) },
    catst: { save: (ids) => saveCatOrder('stretch', ids), remove: (id) => catRemove(id) },
    catstw: { save: (ids) => saveCatOrder('stretchw', ids), remove: (id) => catRemove(id) },
    catsts: { save: (ids) => saveCatOrder('stretchs', ids), remove: (id) => catRemove(id) },
    catpi: { save: (ids) => saveCatOrder('pilates', ids), remove: (id) => catRemove(id) },
    ownst: { save: (ids) => saveOwnOrder('st', ids) },
    ownkb: { save: (ids) => saveOwnOrder('kb', ids) },
    ownpi: { save: (ids) => saveOwnOrder('pi', ids) },
    ownrows: { save: (ids, ul) => saveOwnRows(ul.dataset.owner, ids), remove: (id, ul) => ownRemove(ul.dataset.owner, id) },
    lifts: { save: (ids) => saveLiftOrder(ids), remove: (id) => { render(); deleteLift(id); } }, // asks first if it has sessions
    // Logged history: a swipe only shows Delete, which has to be tapped.
    reps: { tapOnly: true, remove: (id, ul) => { const sk = findSkill(ul.dataset.owner); deleteRep(sk, sk && sk.bestReps.find((e) => e.id === id)); } },
    sessions: { tapOnly: true, remove: (id, ul) => { const l = findLift(ul.dataset.owner); deleteSession(l, l && l.sessions.find((e) => e.id === id)); } },
    results: { tapOnly: true, remove: (id, ul) => { const w = state.wods.find((x) => x.id === ul.dataset.owner); deleteResult(w, w && w.results.find((e) => e.id === id)); } },
    body: { tapOnly: true, remove: (id) => deleteBodyEntry(state.body.entries.find((e) => e.id === id)) },
    };
  // Progressions on Home: settings.progOrder holds the chosen order, settings.progHidden what was taken off this list.
  const idList = (v) => (Array.isArray(v) ? v : []).filter((x) => typeof x === 'string');
  function progressions() {
    const main = state.skills.filter((sk) => !isBodySkill(sk)); // body exercises have no stages, so never here
    const started = main.filter((sk) => progressOf(sk).pct > 0 || lastPracticed(sk));
    const rest = started.length ? main.filter((sk) => !started.includes(sk)).length : 0; // nothing started yet: show them all
    const order = idList(state.settings.progOrder); const hidden = idList(state.settings.progHidden);
    const at = (sk) => { const i = order.indexOf(sk.id); return i < 0 ? order.length : i; }; // new ones go last, A to Z
    const all = (started.length ? started : main).slice().sort((a, b) => at(a) - at(b) || shortName(a).localeCompare(shortName(b), undefined, { sensitivity: 'base', numeric: true }));
    return { list: all.filter((sk) => !hidden.includes(sk.id)), off: all.filter((sk) => hidden.includes(sk.id)), rest };
  }
  function saveProgOrder(ids) {
    state.settings.progOrder = ids.concat(idList(state.settings.progOrder).filter((x) => !ids.includes(x)));
    save(); render();
  }
  // Only takes it off this list. The skill, its stages and its log stay where they are.
  function hideProg(id) {
    const sk = findSkill(id); if (!sk) return;
    const show = () => { state.settings.progHidden = idList(state.settings.progHidden).filter((x) => x !== id); save(); render(); };
    state.settings.progHidden = idList(state.settings.progHidden).filter((x) => x !== id).concat(id); save(); render();
    toast(`${esc(shortName(sk))} removed from Progressions`, show);
  }
  function progOffSheet() {
    openSheet(`<div class="lib-head"><h2 id="sheetTitle">Add to Progressions</h2><button type="button" class="btn sm ghost" data-x="close">Done</button></div><div id="prog-off"></div>`, (root) => {
      const draw = () => { const { off } = progressions(); if (!off.length) { root.querySelector('#prog-off').innerHTML = '<p class="dash-empty">Nothing to add. Skills you swipe off this list will show here. New skills are added in the Skills tab.</p>'; return; }
        root.querySelector('#prog-off').innerHTML = `<ul class="lib-list">${off.map((sk) => `<li class="lib-row"><span class="lib-info"><img src="${figOf(sk)}" alt="" width="40" height="40"><span class="lib-main"><b>${esc(shortName(sk))}</b></span></span><button type="button" class="btn sm" data-id="${sk.id}" aria-label="Add back ${esc(shortName(sk))}">${I.plus} Add back</button></li>`).join('')}</ul>`; };
      root.onclick = (e) => { const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.x) { closeSheet(); return; }
        state.settings.progHidden = idList(state.settings.progHidden).filter((x) => x !== b.dataset.id); save(); render(); draw(); };
      draw();
    });
  }

  function renderHomeSkills(today) {
    const { list, off, rest } = progressions();
    return `<section class="card dash-card" aria-labelledby="ms-t"><div class="dash-head ms-head"><div><h2 id="ms-t">Progressions</h2><p>With days since you last practiced</p></div><span class="ms-actions"><button type="button" class="btn sm" data-act="prog-off" aria-label="Add to Progressions">${I.plus} Add</button><button type="button" class="icon-btn ms-toggle" data-act="toggle-milestones" aria-label="${state.settings.msClosed ? 'Show' : 'Hide'} progressions" aria-expanded="${!state.settings.msClosed}" aria-controls="ms-body">${I.chev}</button></span></div>
      <div id="ms-body" ${state.settings.msClosed ? 'hidden' : ''}>
      ${list.length ? `<ul class="dash-list prog-list" data-hold="prog">${list.map((sk) => {
        const p = progressOf(sk), nx = nextStage(sk), lp = lastPracticed(sk); const n = lp ? Math.max(0, daysBetween(lp, today)) : null;
        return `<li class="prog-item" data-prog="${sk.id}"><button type="button" class="prog-del" data-act="prog-remove" data-id="${sk.id}" tabindex="-1" aria-hidden="true"><span>Remove</span></button><button type="button" class="dash-row prog-row" aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown Delete" data-act="go" data-kind="skills" data-id="${sk.id}" data-k="s-${sk.id}">
          <img src="${figOf(sk)}" alt="" width="44" height="44">
          <span class="dash-main"><b>${esc(shortName(sk))}</b><span>${nx ? esc(nx.name) : p.total ? 'All stages complete' : 'No stages yet'}</span>
            <span class="progress" role="progressbar" aria-label="Stages completed" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${p.pct}"><span style="width:${p.pct}%"></span></span></span>
          <span class="dash-side days">${n === null ? 'Not yet' : n === 0 ? '<b>Today</b>' : `<b>${n}</b>day${n === 1 ? '' : 's'}`}</span></button></li>`;
      }).join('')}</ul><p class="hint-line prog-hint">Hold to move. Swipe left to remove.</p>` : `<p class="dash-empty">${off.length ? 'This list is empty. Your skills and history are still in their tabs.' : 'No skills yet. Add one in the Skills tab.'}</p>`}
      ${rest ? `<button type="button" class="btn sm ghost block dash-more" data-act="nav" data-view="skills">${rest} not started · see all skills</button>` : ''}
      </div>
    </section>`;
  }

  /* ---------- Bottom navigation ---------- */
  // Sections shown as tabs in the top bar (new modules are added here). Icons kept for possible later use.
  const VIEWS = [
    ['home', 'Home', ''],
    ['routines', 'Routines', ''],
    ['skills', 'Skills', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M12 8l-5 4M12 8l5 4M12 14l-4 3M12 14l4 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'],
    ['bodyweight', 'Body Exercises', ''],
    ['stretches', 'Stretches', ''],
    ['pilates', 'Pilates Studio', ''],
    ['machines', 'Machines', ''],
    ['lifts', 'Lifts', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6M6 7v10M18 7v10M21 9v6M6 12h12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'],
    ['body', 'Metrics', ''],
    ['ratios', 'Ratios', ''],
    ['wods', 'WODs', ''],
  ];
  // Home always stays first; the other buttons follow the order chosen in Settings.
  function tabOrder(saved) {
    const keys = ['routines', 'skills', 'bodyweight', 'stretches', 'lifts', 'machines', 'body', 'ratios', 'wods'];
    const picked = (Array.isArray(saved) ? saved : []).filter((k, i, a) => keys.includes(k) && a.indexOf(k) === i);
    if (picked.length && !picked.includes('routines')) picked.unshift('routines'); // an order saved before Routines existed
    // An order saved before Body Exercises existed: put it next to Skills.
    if (picked.includes('skills') && !picked.includes('bodyweight')) picked.splice(picked.indexOf('skills') + 1, 0, 'bodyweight');
    if (picked.includes('bodyweight') && !picked.includes('stretches')) picked.splice(picked.indexOf('bodyweight') + 1, 0, 'stretches');
    return picked.concat(keys.filter((k) => !picked.includes(k)));
  }
  function dashOrder(saved) {
    const keys = Object.keys(DASH_SECTIONS);
    const picked = (Array.isArray(saved) ? saved : []).filter((k, i, a) => keys.includes(k) && a.indexOf(k) === i);
    if (picked.length && !picked.includes('today')) picked.unshift('today'); // an order saved before Today could move
    return picked.concat(keys.filter((k) => !picked.includes(k)));
  }
  function recOrder(saved) {
    const picked = (Array.isArray(saved) ? saved : []).filter((k, i, a) => REC_KEYS.includes(k) && a.indexOf(k) === i);
    return picked.concat(REC_KEYS.filter((k) => !picked.includes(k)));
  }
  // A workout with nothing to show is left out of the screen, so it keeps its place in the saved order.
  function saveRecOrder(shown) {
    let i = 0;
    state.settings.recOrder = recOrder(state.settings.recOrder).map((k) => (shown.includes(k) ? shown[i++] : k));
    save(); render();
  }
  function toolOrder(saved) {
    const keys = Object.keys(TOOLS);
    const picked = (Array.isArray(saved) ? saved : []).filter((k, i, a) => keys.includes(k) && a.indexOf(k) === i);
    return picked.concat(keys.filter((k) => !picked.includes(k)));
  }
  // Rows for the order lists in Settings: hold to move, no arrows.
  const holdRows = (list) => list.map(([k, label, ico], i) => `<li class="prog-item" data-prog="${k}"><div class="prog-row" tabindex="0" role="group" aria-label="${label}, ${i + 1} of ${list.length}" aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown">${ico ? `<span class="tool-ico">${I[ico]}</span>` : ''}<span>${label}</span></div></li>`).join('');
  function orderedViews() {
    const home = VIEWS.filter(([k]) => k === 'home');
    return home.concat(tabOrder(state.settings.tabOrder).map((k) => VIEWS.find((x) => x[0] === k)));
  }
  const tabOrderRows = () => holdRows(orderedViews().slice(1).filter(([k]) => k !== 'stretches' && k !== 'pilates').map(([k, label]) => [k, label])); // Home is the house button in the top bar
  // Small symbols shown above each section name in the top bar.
  const NAV_ICONS = {
    routines: '<path d="M10 6h10M10 12h10M10 18h10M3.500 6l1.3 1.3L7 4.8M3.500 12l1.3 1.300L7 10.800M3.500 18l1.3 1.300L7 16.800"/>',
    skills: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8 20h8"/>',
    bodyweight: '<circle cx="12" cy="4.500" r="2"/><path d="M4 9h16M12 9v5M12 14l-4 7M12 14l4 7"/>',
    lifts: '<path d="M2 10v4M5 6.500v11M8 8.500v7M16 8.500v7M19 6.500v11M22 10v4M8 12h8"/>',
    machines: '<path d="M7 3h10M12 3v5M6 8h12v13H6zM6 12.300h12M6 16.600h12"/>',
    body: '<rect x="3.500" y="3.500" width="17" height="17" rx="4"/><path d="M7.500 10a6.500 6.500 0 0 1 9 0M12 12l2-3"/>',
    ratios: '<path d="M12 4v16M8 20h8M5 7h14M5 7l-3 7a3.200 3.200 0 0 0 6 0zM19 7l-3 7a3.200 3.200 0 0 0 6 0z"/>',
    wods: '<circle cx="12" cy="14" r="7.500"/><path d="M12 14v-4M9.500 2.500h5M12 2.500v4M18 8l1.500-1.500"/>',
  };
  // Symbols for the categories under Routines (My Routines shares the Routines checklist).
  Object.assign(NAV_ICONS, {
    'rt-mine': NAV_ICONS.routines,
    'rt-rec': '<path d="M3.5 10H7v10.5H3.5zM7 10l4-7c2 0 2.8 1.5 2.3 3.2L12.500 9H19a2 2 0 0 1 2 2.4l-1.4 7a2.5 2.500 0 0 1-2.500 2.1H7"/>',
    'rt-kb': '<path d="M8 10.5C5.500 7 6 3 12 3s6.500 4 4 7.500M10 9.3C9 7.500 9.500 6 12 6s3 1.500 2 3.300M8 10.500a6.500 6.500 0 0 0-.5 10.500h9a6.500 6.500 0 0 0-.5-10.500c-2.5-1.700-5.500-1.700-8 0z"/>',
    'rt-stretch': '<circle cx="12" cy="7" r="2"/><path d="M7 2.500c0 5 2 8 5 8.500 3-.5 5-3.500 5-8.500M12 11v4M12 15l5.500 1v5.500M12 15l-4 3.500-5.500 3"/>',
    'rt-pilates': '<circle cx="12" cy="12" r="7.500"/><path d="M2.500 9h3v6h-3zM18.500 9h3v6h-3z"/>',
    'rt-travel': '<path d="M12 2.500c1 0 1.500 1 1.500 2V9l8 5v2l-8-2.500V18l2.500 2v1.500l-4-1-4 1V20l2.500-2v-4.500l-8 2.500v-2l8-5V4.500c0-1 .5-2 1.500-2z"/>',
  });
  const navIcon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${NAV_ICONS[k] || ''}</svg>`;
  function renderNav() {
    const v = state.settings.view;
    const hb = $('#homeBtn'); hb.classList.toggle('on', v === 'home'); hb.setAttribute('aria-current', v === 'home' ? 'page' : 'false');
    $('#nav').innerHTML = orderedViews().slice(1).filter(([k]) => k !== 'stretches' && k !== 'pilates').map(([k, label, icon]) =>
      `<button type="button" data-act="nav" data-view="${k}" class="${v === k || ((v === 'stretches' || v === 'pilates') && k === 'routines') ? 'on' : ''}" aria-current="${v === k ? 'page' : 'false'}">${navIcon(k)}<span>${label}</span></button>`).join('');
    const nav = $('#nav'); const on = nav.querySelector('.on');
    if (on) { const l = on.offsetLeft - nav.offsetLeft; if (l < nav.scrollLeft || l + on.offsetWidth > nav.scrollLeft + nav.clientWidth) nav.scrollLeft = l - 8; }
    navFade();
  }
  // Fade the edges of the tab strip when more tabs are hidden off to the side.
  function navFade() {
    const n = $('#nav');
    n.classList.toggle('fade-r', n.scrollLeft + n.clientWidth < n.scrollWidth - 2);
    n.classList.toggle('fade-l', n.scrollLeft > 2);
  }

  /* ---------- Backup reminder banner ---------- */
  function renderBanner() {
    const el = $('#banner');
    const today = todayISO();
    const parts = [];
    if (!store.persistent) {
      parts.push(`<div class="banner-inner info">This browser view is blocking storage, so changes last until you close it. Open the app directly (or from your home screen) to save.</div>`);
    }
    const last = state.settings.lastExportAt;
    const snoozed = state.settings.backupSnoozeUntil && state.settings.backupSnoozeUntil > today;
    const hasActivity = state.skills.some((sk) => sk.stages.some((s) => s.done) || sk.bestReps.length)
      || state.lifts.some((l) => l.sessions.length) || state.body.entries.length > 0 || state.wods.some((w) => w.results.length);
    const overdue = last ? daysBetween(last, today) >= BACKUP_INTERVAL_DAYS : hasActivity;
    if (overdue && !snoozed) {
      const msg = last ? `Weekly backup due. Last export ${esc(fmtDate(last))}.` : 'You haven’t exported a backup yet.';
      parts.push(`<div class="banner-inner"><span>${msg}</span><span class="banner-actions">
        <button class="btn sm primary" data-act="export-json">Export</button>
        <button class="btn sm ghost" data-act="snooze-backup">Later</button></span></div>`);
    }
    el.innerHTML = parts.join('<div style="height:8px"></div>');
    el.hidden = parts.length === 0;
  }

  /* ---------- Toast with undo ---------- */
  let toastTimer = null;
  function toast(msg, undoFn, cls) {
    const el = $('#toast');
    el.className = 'toast' + (cls ? ' ' + cls : '');
    el.innerHTML = `<span>${msg}</span>${undoFn ? '<button type="button" id="undoBtn">Undo</button>' : ''}`;
    el.hidden = false;
    if (undoFn) $('#undoBtn').onclick = () => { undoFn(); el.hidden = true; };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, undoFn ? 5000 : 2600);
  }

  /* ---------- Sheet (in-page dialog) ---------- */
  /* ---------- Coach: your own notes, pulled together for next time ---------- */
  const COACH_THEMES = [
    ['Depth', /\bdeep|\bdepth|parallel/i], ['Heels and feet', /\bheels?\b|\bfeet\b|\btoes? (&|and) heels?/i], ['Jump and drive', /\bjump(ing)?\b(?! rope)|hip drive|drive (up|with)/i],
    ['Elbows', /\belbows?\b/i], ['Shoulders and mobility', /shoulders?\b(?! press| tap)|mobility/i], ['Back position', /back (flat|straight|round)|round(ed|ing) back|chest up/i],
    ['Knees', /\bknees? (out|in|cav)/i], ['Grip', /\bgrip\b(?! push| press)/i], ['Breathing and bracing', /breath|brac(e|ing)/i], ['Control and tempo', /control|\bslow|\bpause/i],
    ['Form and technique', /\bform\b|techni(que|cal)/i], ['Room to go heavier', /heavier|go(ne)? higher|too easy|do(ing)? more/i], ['Weight felt heavy', /too heavy|very heavy|couldn.?t|failed/i],
    ['Lockout', /lock(ed|ing)?[- ]?out|extension at the top/i], ['Bar path', /bar path|bar (close|away|drift)|looped/i], ['Hips', /\bhips?\b(?! drive)|glutes?/i],
    ['Core and midline', /\bcore\b|midline|\bribs\b|hollow/i], ['Range of motion', /range of motion|full range|half reps?/i], ['Pacing', /\bpace|pacing|too fast|went out|\bgassed|sets of/i],
    ['Landing', /\bland(ed|ing)?\b/i], ['Balance and sides', /balance|one side|(left|right) side|uneven|weaker/i],
    ['Aches and pains', /(?<!\bno )(?<!\bno more )(\bpain(ful)?\b|\bhurt(s|ing)?\b|\btweak(ed)?\b|\bach(e|ed|ing|y)\b|\bsore(ness)?\b)/i],
  ];
  const coachNotes = (x) => [
    ...(x.sessions || []), ...(x.bestReps || []), ...(x.results || []),
    ...(x.stages || []).map((st) => ({ date: st.completedAt || '', note: st.notes })),
  ].map((e) => ({ date: e.date || '', note: String(e.note || '').trim() }))
    .filter((e) => e.note && !/^(each side|\d+ seconds a set)$/i.test(e.note))
    .sort((a, b) => b.date.localeCompare(a.date));
  function coachThemes(notes) {
    return COACH_THEMES.map(([name, re]) => {
      const hits = notes.filter((e) => re.test(e.note)); if (!hits.length) return null;
      // Advice to yourself ("work on…", "should…") says more than a remark that it went well.
      const all = hits.flatMap((e) => e.note.split(/(?<=[.!?…])\s+|\s*\|\s*|\s+[-–—]\s+/).filter((t) => re.test(t)).map((t) => ({ t: t.trim(), date: e.date })));
      const pick = all.find((c) => /work on|keep|need|should|remember|not |continue|watch|imperative|don.?t|try/i.test(c.t)) || all[0] || { t: hits[0].note, date: hits[0].date };
      return { name, n: hits.length, date: pick.date, said: pick.t };
    }).filter(Boolean).sort((a, b) => b.n - a.n || b.date.localeCompare(a.date)).slice(0, 4);
  }
  // How you rated it last time (Easy, About right, Hard). Only the newest day counts, so an old rating never speaks for a later session.
  function coachRating(x) {
    const all = [...(x.sessions || []), ...(x.bestReps || []), ...(x.results || [])];
    const date = all.reduce((d, e) => (e.date > d ? e.date : d), '');
    const e = all.filter((r) => r.date === date && r.feel).pop();
    return e ? { date, feel: e.feel, entry: e } : null;
  }
  const turn = (list, n) => list[n % list.length];
  const coachCount = (x) => (x.sessions || x.bestReps || x.results || []).length;
  // About right and Easy both move up. Jumps stay small: one step, or two after Easy when that is still within a tenth of the weight.
  const jumpFor = (kg, feel) => (feel === 'easy' && stepKg() * 2 <= kg * 0.1 ? stepKg() * 2 : stepKg());
  const bigJump = (kg) => stepKg() > kg * 0.1;
  // No haste: one "About right" means make it clean. Move up after two solid sessions in a row, or when your own note says go heavier.
  const PAIN = /(?<!\bno )(?<!\bno more )(\bpain(ful)?\b|\bhurt(s|ing)?\b|\btweak(ed)?\b|\bach(e|ed|ing|y)\b|\bsore(ness)?\b)/i;
  const solidFeel = (f) => f === 'right' || f === 'easy';
  const newestBefore = (list, date, match) => list.filter((s) => s.date < date && match(s)).sort((a, b) => a.date.localeCompare(b.date)).pop();
  const recentEnough = (prev, e) => !!prev && solidFeel(prev.feel) && daysBetween(prev.date, e.date) <= 42;
  const topKg = (s, reps) => Math.max(0, ...(s.sets || []).filter((t) => !reps || t.reps === reps).map((t) => t.kg || 0));
  function solidTwice(x, e, reps) {
    const note = String(e.note || '');
    if (PAIN.test(note)) return false;
    if (/heavier|go(ne)? higher|too easy|should be doing more/i.test(note)) return true;
    if (x.sessions) {
      const kg = topKg(e, reps); const n = reps || Math.max(0, ...(e.sets || []).filter((t) => (t.kg || 0) === kg).map((t) => t.reps));
      const prev = newestBefore(x.sessions, e.date, (s) => (s.sets || []).some((t) => t.reps === n));
      return recentEnough(prev, e) && Math.abs(topKg(prev, n) - topKg(e, n)) < 0.05;
    }
    if (x.results) { const prev = newestBefore(x.results, e.date, () => true); return recentEnough(prev, e) && Math.abs((prev.kg || 0) - (e.kg || 0)) < 0.05; }
    const prev = newestBefore(x.bestReps || [], e.date, (s) => repKey(s) === repKey(e));
    return recentEnough(prev, e) && prev.reps >= e.reps && (prev.addedKg || 0) >= (e.addedKg || 0);
  }
  function rateLine(x, r) {
    const e = r.entry; const days = daysBetween(r.date, todayISO());
    if (days > 42) return `Last time felt ${feelText(r.feel)}, but it has been ${days} days, so ease back in.`;
    const say = (set, kg) => turn(LIB().rating[set][r.feel], coachCount(x)).replace('{w}', kg ? fmtW(kg) : '');
    const first = r.feel === 'right' && !solidTwice(x, e);
    const loaded = (kg) => (first ? say('cleanLoad', kg) : say(bigJump(kg) ? 'light' : 'heavier', jumpFor(kg, r.feel)));
    if (x.sessions) {
      const top = Math.max(0, ...(e.sets || []).map((t) => t.kg || 0));
      if (top) return loaded(top);
      return /seconds a set/i.test(e.note || '') ? say(first ? 'cleanHold' : 'hold') : say(first ? 'cleanReps' : 'reps');
    }
    if (x.results) return x.type === 'load' && e.kg ? loaded(e.kg) : say(x.type === 'time' ? 'time' : 'score');
    if (isStretch(x)) return say('stretch');
    return unitOf(e.movement) === 'seconds' ? say(first ? 'cleanHold' : 'hold') : say(first ? 'cleanReps' : 'reps');
  }
  // Which set of focus cues suits this movement. Order matters: the first match wins.
  const FOCUS_NAMES = [
    ['kip', /kip|toes[- ]to|knees[- ]to|muscle[- ]?up|butterfly|bar swing/i], ['handstand', /handstand|wall walk/i], ['olympic', /snatch|clean|jerk/i],
    ['cardio', /\brun|\bbike|\bski\b|erg\b|meter row|rower|rowing|treadmill|elliptical|assault|stair/i], ['jump', /jump|double[- ]?under|single[- ]?under|skip|burpee|high knees|mountain climber|butt kick/i],
    ['carry', /carry|farmer|sled|yoke|walk with/i], ['lunge', /lunge|step[- ]?up|split squat|pistol/i], ['machine', /leg (extension|curl)|abduct|adduct|calf/i], ['squat', /squat|thruster|cluster|wall[- ]?ball|leg press/i],
    ['hinge', /deadlift|good ?morning|hip thrust|glute|swing|back extension|superman|nordic|hamstring/i], ['arms', /curl|pushdown|triceps?|biceps?|lateral raise|fly/i],
    ['row', /\brows?\b|face pull/i], ['pull', /pull[- ]?up|chin[- ]?up|pulldown|rope climb|pull[- ]over|hang/i],
    ['overhead', /overhead|shoulder press|push press|strict press|military|arnold|^press$|z press|shoulder/i], ['press', /press|push[- ]?up|\bdips?\b|chest/i],
    ['core', /sit[- ]?up|plank|hollow|crunch|v[- ]?up|dead ?bug|\bl[- ]sit|russian|\bab\b|\babs\b|twist|leg raise|bird dog/i],
  ];
  function focusCue(x) {
    let set;
    if (x.bestReps && isStretch(x)) set = 'stretch';
    else if (x.bestReps && isPilates(x)) set = 'pilates';
    else if (x.results && x.type !== 'load') set = 'metcon';
    else set = (FOCUS_NAMES.find(([, re]) => re.test(x.name.split('→').pop().trim())) || ['general'])[0];
    const seed = [...String(x.key || x.name)].reduce((n, c) => n + c.charCodeAt(0), 0); // so different movements start on different cues
    return `Focus today: ${turn(LIB().focus[set], seed + coachCount(x))}`;
  }
  const hasCoach = (x) => !!(x.tip || coachNotes(x).length || coachRating(x));
  // The smart tip: fixed rules over every note, so it works offline. Newer notes outrank older ones.
  const LIB = () => window.NEXTREP_COACH;
  const COACH_FIX = /work on|\bkeep\b|need|should|remember|\bnot\b|continue|watch|imperative|don.?t|\btry\b|too |couldn|failed|dropp(ed|ing)|rounded|cav(ed|ing)|shallow|struggl|came up|\blost\b|(?<!\bno )(?<!\bno more )(\bsore|\bpain|\bhurt|\btweak|\bach(e|ing|y))/i;
  const COACH_GOOD = /\bgood\b|easy|great|\bwell\b|better|controlled|manageable|solid|\bnice\b|no worries|\bheld\b/i;
  const coachBits = (note) => note.split(/(?<=[.!?…])\s+|\s*\|\s*|\s+[-–—]\s+/);
  function coachSmart(x) {
    const notes = coachNotes(x); let rating = coachRating(x);
    if (!notes.length) return [...(rating ? [rateLine(x, rating)] : []), focusCue(x)];
    const fix = []; const keep = [];
    COACH_THEMES.forEach(([name, re]) => {
      const cue = LIB().themes[name]; if (!cue) return;
      const all = notes.flatMap((e) => coachBits(e.note).filter((t) => re.test(t)).map((t) => ({ date: e.date, bad: COACH_FIX.test(t), good: !COACH_FIX.test(t) && COACH_GOOD.test(t) })));
      if (!all.some((m) => m.bad)) return;
      const now = all.filter((m) => m.date === all[0].date);
      const item = { n: all.length, date: all[0].date };
      if (!now.some((m) => m.bad) && now.some((m) => m.good)) keep.push({ ...item, text: `${name} has been good lately: ${cue.keep}.` });
      else fix.push({ ...item, name, text: turn(cue.fix, coachCount(x)) });
    });
    const rank = (a, b) => b.n - a.n || b.date.localeCompare(a.date);
    // Weight: only the newest remark counts, and it lapses once you have lifted more since.
    let load = null;
    const up = /heavier|go(ne)? higher|too easy|should be doing more/i; const down = /too heavy|couldn.?t|failed|very heavy(?!.*manageable)/i;
    const said = notes.find((e) => up.test(e.note) || down.test(e.note));
    // "Too heavy" also lapses after two later sessions.
    if (rating && said && rating.date >= said.date) load = null;
    else if (said && down.test(said.note)) {
      if (new Set((x.sessions || []).filter((e) => e.date > said.date).map((e) => e.date)).size < 2) load = 'Build up gradually: it felt too heavy last time you mentioned weight.';
    } else if (said) {
      const top = (e) => Math.max(0, ...(e.sets || []).map((t) => t.kg || 0));
      const was = Math.max(0, ...(x.sessions || []).filter((e) => e.date === said.date).map(top));
      if (!was) load = 'Go a bit heavier: you noted there was room for more.';
      else if (!(x.sessions || []).some((e) => e.date > said.date && top(e) > was)) load = `Go heavier than ${fmtW(was)}: you noted there was room for more.`;
    }
    const own = notes.filter((e) => e.date === notes[0].date).flatMap((e) => coachBits(e.note))
      .filter((t) => COACH_FIX.test(t) && !up.test(t) && !down.test(t) && !COACH_THEMES.some(([, re]) => re.test(t)));
    // Never push the weight up on a day you noted pain.
    const aching = fix.some((i) => i.name === 'Aches and pains' && i.date === notes[0].date);
    if (aching) load = null;
    const first = !rating ? [] : [aching && rating.feel !== 'hard' ? 'You noted some discomfort last time, so hold where you are and see how it feels.' : rateLine(x, rating)];
    const lines = [...first, ...own.slice(0, 1).map((t) => `From your last note: ${t.trim()}`), ...fix.sort(rank).map((i) => i.text), ...(load ? [load] : []), ...keep.sort(rank).map((i) => i.text)];
    if (!lines.length) lines.push(turn(LIB().nothing, coachCount(x)));
    lines.push(focusCue(x));
    return lines.slice(0, 3);
  }
  // A tip typed in an earlier version still shows first.
  function coachBox(x, max = 3) {
    const lines = coachSmart(x).slice(0, max);
    if (!x.tip && !lines.length) return '';
    return `<div class="coach-tip">${x.tip ? `<p><b>${esc(x.tip)}</b></p>` : ''}${lines.map((t) => `<p>${esc(t)}</p>`).join('')}</div>`;
  }
  function coachPast(x) {
    const notes = coachNotes(x); if (!notes.length) return '';
    const themes = coachThemes(notes);
    return `<details class="coach-pre coach-past"><summary><b>Past notes (${notes.length})</b>${I.chev}</summary>
      ${themes.length ? `<h3 class="sheet-sub">What keeps coming up</h3><p class="coach-n">${themes.map((t) => `${t.name}: ${t.n === 1 ? 'once' : `${t.n} times`}`).join(' · ')}</p>` : ''}
      <ul class="coach-list">${notes.map((e) => `<li><p>${esc(e.note)}</p>${e.date ? `<small>${esc(fmtDate(e.date))}</small>` : ''}</li>`).join('')}</ul></details>`;
  }
  function coachSheet(kind, id) {
    const x = state[kind].find((y) => y.id === id); if (!x) return;
    openSheet(`<h2 id="sheetTitle">Coach: ${esc(shortName(x))}</h2>
      ${coachBox(x) || ''}
      ${coachNotes(x).length ? '' : '<p class="muted">No notes yet. Use Add Note when you log this and Coach will work it in.</p>'}
      ${coachPast(x)}
      ${x.tip ? '<button type="button" class="btn block" data-x="untip">Remove my typed tip</button>' : ''}
      <div class="sheet-actions"><button type="button" class="btn" data-x="cancel">Close</button></div>`, (root) => {
      root.querySelector('[data-x=cancel]').onclick = closeSheet;
      const un = root.querySelector('[data-x=untip]'); if (un) un.onclick = () => { delete x.tip; save(); closeSheet(); render(); };
    });
  }
  const coachBtn = (kind, x, cls) => `<button type="button" class="btn sm ${cls}" data-act="coach" data-kind="${kind}" data-id="${x.id}" aria-label="Coach for ${esc(shortName(x))}">${I.whistle}Coach</button>`;
  const coachBar = (kind, x) => `<div class="coach-bar">${coachBtn(kind, x, 'block coach-btn')}${coachBox(x)}</div>`;

  function openSheet(html, onMount) {
    $('#sheetBody').innerHTML = html;
    $('#sheet').hidden = false;
    document.body.style.overflow = 'hidden';
    if (onMount) onMount($('#sheetBody'));
    editSheet($('#sheetBody'));
    $('#sheetBody').querySelectorAll('textarea.note').forEach(growNote);
  }
  // Add Note boxes grow with the text, so the whole note can be read at a glance. Return closes the keyboard.
  const growNote = (t) => { t.style.height = 'auto'; t.style.height = `${t.scrollHeight + t.offsetHeight - t.clientHeight}px`; };
  document.addEventListener('input', (e) => { if (e.target.matches('textarea.note')) growNote(e.target); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('textarea.note')) { e.preventDefault(); e.target.blur(); } });
  // Screens that edit something already saved: ✕ at the top right, and Save stays grey until something changes.
  let sheetWatch = null;
  function editSheet(root) {
    sheetWatch = null;
    const btn = root.querySelector('[data-x=save][data-edit]'); if (!btn) return;
    const x = root.querySelector('[data-x=cancel]');
    if (x && !x.classList.contains('info-x')) {
      x.type = 'button'; x.className = 'icon-btn info-x'; x.textContent = '✕'; x.setAttribute('aria-label', 'Close'); root.prepend(x);
    }
    const snap = () => JSON.stringify([[...root.querySelectorAll('input, select, textarea')].map((el) => (el.type === 'checkbox' ? el.checked : el.value)),
      [...root.querySelectorAll('[aria-pressed]')].map((el) => el.getAttribute('aria-pressed'))]);
    const start = snap();
    sheetWatch = () => { btn.disabled = snap() === start; };
    sheetWatch();
  }
  ['input', 'change', 'click'].forEach((t) => $('#sheet').addEventListener(t, () => setTimeout(() => sheetWatch && sheetWatch(), 0)));
  function closeSheet() {
    $('#sheet').hidden = true;
    $('#sheetBody').innerHTML = '';
    document.body.style.overflow = '';
  }
  $('#sheet').addEventListener('click', (e) => { if (e.target.id === 'sheet') closeSheet(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('#sheet').hidden) closeSheet(); });

  function confirmSheet({ title, body, confirmLabel = 'Confirm', danger = false, onConfirm }) {
    openSheet(`<h2 id="sheetTitle">${esc(title)}</h2><p class="muted">${body}</p>
      <div class="sheet-actions"><button class="btn" data-x="cancel">Cancel</button>
      <button class="btn ${danger ? 'danger' : 'primary'}" data-x="ok">${esc(confirmLabel)}</button></div>`, (root) => {
      root.querySelector('[data-x=cancel]').onclick = closeSheet;
      root.querySelector('[data-x=ok]').onclick = () => { closeSheet(); onConfirm(); };
    });
  }

  /* ---------- Movement library ---------- */
  const LIBRARY = window.NEXTREP_LIBRARY || { SKILLS: [], LIFTS: [], MACHINES: [], WODS: [] };
  const LIB_KINDS = { skills: ['Skills', 'skill'], lifts: ['Lifts', 'lift'], wods: ['WODs', 'workout'] };
  // Compares names loosely: case, hyphens, spaces and plurals don't matter ("Pull ups" = "Pull-up").
  const canon = (n) => String(n || '').toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
    .split(' ').map((w) => w.replace(/(ss|sh|ch|x)es$/, '$1').replace(/([^s])s$/, '$1')).join(' ');
  const sameNamed = (kind, name, exceptId) => { const c = canon(name); return c ? state[kind].find((x) => x.id !== exceptId && (canon(x.name) === c || canon(shortName(x)) === c)) : undefined; };
  // Returns true, and marks the name field, when another item already uses this name.
  function nameTaken(kind, input, item) {
    const name = input.value.trim(); if (item && canon(item.name) === canon(name)) return false;
    const dup = sameNamed(kind, name, item && item.id); const old = !dup && removedMatch(kind, '', [name]);
    if (!dup && !old) return false;
    let p = input.parentElement.querySelector('.field-err');
    if (!p) { p = document.createElement('p'); p.className = 'field-err'; p.id = 'nameErr'; p.setAttribute('role', 'alert'); input.after(p); input.setAttribute('aria-describedby', 'nameErr'); input.addEventListener('input', () => { p.remove(); input.removeAttribute('aria-invalid'); }, { once: true }); }
    p.textContent = dup ? `You already have “${shortName(dup)}”. Use a different name.` : `“${shortName(old)}” was removed from your list. Add it back from the + button, or use a different name.`;
    input.setAttribute('aria-invalid', 'true'); input.focus(); return true;
  }
  const BUILT_IN_GROUPS = {
    skills: { bmu: 'Pulling', pullup: 'Pulling', c2b: 'Pulling', rmu: 'Pulling', rope: 'Pulling', hspu: 'Pressing', ringdip: 'Pressing', hswalk: 'Pressing', pushup: 'Pressing', wallwalk: 'Pressing', t2b: 'Core', pistol: 'Legs', du: 'Jumping and conditioning' },
    lifts: { squat: 'Squats', fsquat: 'Squats', ohsquat: 'Squats', deadlift: 'Deadlifts and hinges', bench: 'Presses', dbbench: 'Presses', ohp: 'Presses', pushpress: 'Presses', dbohp: 'Presses', curl: 'Curls', dbcurl: 'Curls' },
    wods: { fran: 'Girls', cindy: 'Girls', murph: 'Heroes', daniel: 'Heroes' },
  };
  const BUILT_IN_ALSO = { du: ['Double-under'], pistol: ['Single-leg squat'], t2b: ['T2B'], c2b: ['Chest-to-bar pull-up', 'C2B'], hspu: ['HSPU'], ohp: ['Shoulder press', 'Strict press', 'Overhead press'], clean: ['Clean'], snatch: ['Squat snatch'], cj: ['Clean & jerk'], dbbench: ['DB bench press'], dbohp: ['DB overhead press', 'Dumbbell shoulder press'], dbcurl: ['DB curl'] };
  // Every item: { kind, key, name, group, also, info, make() }
  const libItems = (() => {
    const L = LIBRARY; const out = { skills: [], lifts: [], wods: [] };
    SEED_ORDER.forEach((key) => { const s = SEEDS[key](); out.skills.push({ key, name: shortName(s), group: BUILT_IN_GROUPS.skills[key], also: [...(BUILT_IN_ALSO[key] || []), s.name], info: () => (bodyKeys().includes(key) ? s.description : `${s.description} ${s.stages.length} stages.`), make: () => seedSkill(key) }); });
    L.SKILLS.forEach(([key, name, group, also, description, movements, stages, howTo]) => out.skills.push({ key, name, group, also, info: () => (bodyKeys().includes(key) || cardioKeys().includes(key) || stretchKeys().includes(key) ? description : `${description} ${stages.length} stages.`),
      make: () => blankSkill({ key, name, description, movements: movements.slice(), stages: stages.map(([g, n, c]) => Object.assign(S(g, n, c), { howTo })) }) }));
    LIFT_SEEDS.forEach(([key, name]) => out.lifts.push({ key, name, group: BUILT_IN_GROUPS.lifts[key] || 'Olympic lifts and complexes', also: BUILT_IN_ALSO[key] || [], info: () => (PER_HAND_KEYS.includes(key) ? 'Weight logged per hand' : ''), make: () => seedLift(key) }));
    L.LIFTS.forEach(([key, name, group, also, note, perHand]) => out.lifts.push({ key, name, group, also, info: () => note + (perHand ? ' · weight logged per hand' : ''), make: () => blankLift({ key, name, perHand: !!perHand }) }));
    L.MACHINES.forEach(([key, name, group, note]) => out.lifts.push({ key, name, group, also: [], machine: true, info: () => note, make: () => blankLift({ key, name, machine: true }) }));
    const wodInfo = (w) => w.workout.replace(/:\n/g, ': ').replace(/\n/g, ' · ') + (w.rxKg.length ? ` · Rx ${rxText(w).replace(/&amp;/g, '&')}` : '');
    WOD_ORDER.forEach((key) => { const w = WOD_SEEDS[key](); out.wods.push({ key, name: w.name, group: BUILT_IN_GROUPS.wods[key], also: [], info: () => wodInfo(w), make: () => WOD_SEEDS[key]() }); });
    L.WODS.forEach(([key, name, group, also, type, workout, rx, rxUnit, rxLabel, roundReps]) => {
      const make = () => blankWod({ key, name, type, workout, roundReps: roundReps || null, rxKg: (rx || []).map((v) => (rxUnit === 'kg' ? v : v * KG_PER_LB)), rxLabel: rxLabel || '' });
      const w = make(); out.wods.push({ key, name, group, also, info: () => wodInfo(w), make });
    });
    Object.entries(out).forEach(([kind, list]) => list.forEach((x) => { x.kind = kind; }));
    return out;
  })();
  const LIB_GROUPS = {
    skills: ['Pulling', 'Pressing', 'Core', 'Legs', 'Jumping and conditioning', 'Pilates', 'Glutes and pelvic floor', 'Resistance bands', 'Cardio machines', 'Stretches: neck and shoulders', 'Stretches: chest and back', 'Stretches: hips and glutes', 'Stretches: legs'],
    lifts: ['Squats', 'Deadlifts and hinges', 'Presses', 'Rows', 'Curls', 'Olympic lifts and complexes', 'Dumbbell and kettlebell'],
    wods: ['Girls', 'Heroes', 'Other benchmarks', 'Running and rowing'],
  };
  const MACHINE_GROUPS = ['Leg machines', 'Chest machines', 'Back machines', 'Shoulder machines', 'Arm machines', 'Core machines', 'Smith machine'];
  // The user's own version of a library item, even if it was renamed or first added by hand.
  const libOwned = (it) => state[it.kind].find((x) => x.key === it.key) || [it.name, ...it.also].map((n) => sameNamed(it.kind, n)).find(Boolean);
  /* ---------- Remove from the list, keeping history ---------- */
  const listName = { skills: 'Progression List', lifts: 'Progression List', wods: 'Progression List' };
  const removedRow = (kind, x) => `<div class="remove-row"><button type="button" class="btn block" data-act="remove-item" data-kind="${kind}" data-id="${x.id}">Remove from ${kind === 'skills' && isBodySkill(x) ? SKILL_TABS[tabOfSkill(x)] : listName[kind]}</button><p>Your history is saved. Add it back any time.</p></div>`;
  const removedMatch = (kind, key, names) => state.removed[kind].find((x) => (key && x.key === key) || names.some((n) => n && [x.name, shortName(x)].some((m) => canon(m) === canon(n))));
  function removeItem(kind, id) {
    const i = state[kind].findIndex((x) => x.id === id); if (i < 0) return;
    const [x] = state[kind].splice(i, 1);
    state.removed[kind].push(x);
    Object.keys(ui.detail).forEach((k) => { if (ui.detail[k] === id) ui.detail[k] = null; }); // machines and body exercises have their own tab
  }
  // Put a removed item back, with everything it had.
  function restoreItem(kind, x, at) {
    const i = state.removed[kind].indexOf(x); if (i < 0) return x;
    state.removed[kind].splice(i, 1);
    state[kind].splice(at === undefined ? state[kind].length : at, 0, x);
    return x;
  }
  function revive(kind, name) {
    if (state[kind].some((x) => norm(x.name) === norm(name))) return;
    const x = state.removed[kind].find((y) => norm(y.name) === norm(name)); if (x) restoreItem(kind, x);
  }
  // Best matches first: every word typed must appear in the name, another name, or the group.
  function libSearch(kind, q) {
    const words = canon(q).split(' ').filter(Boolean); if (!words.length) return libItems[kind];
    return libItems[kind].filter((it) => { const hay = canon([it.name, ...it.also, it.group, kind === 'wods' ? it.info() : ''].join(' ')); return words.every((w) => ` ${hay}`.includes(` ${w}`)); });
  }
  // On the Machines tab the library lists only machines, and on Body Exercises only those.
  function librarySheet(startKind, mach = false, sub = '') {
    let kind = startKind;
    const bw = sub === 'bodyweight'; const st = sub === 'stretches'; const pm = sub === 'pilates';
    const inTab = (x) => !!x.machine === mach && (kind !== 'skills' || tabOfSkill(x) === (sub || 'skills'));
    // Library entries are looked at as if already added, to know which tab they belong to.
    const tabOfItem = (x) => tabOfSkill({ key: x.key });
    let gear = bw ? ui.gear : 'all'; // Body Exercises only: all, none (no equipment) or needs
    const hitsFor = (k, q) => libSearch(k, q).filter((x) => !!x.machine === mach && (k !== 'skills' || tabOfItem(x) === (sub || 'skills')) && (!bw || gearOk(x, gear)));
    openSheet(`<div class="lib"><div class="lib-top"><div class="lib-head"><h2 id="sheetTitle">${mach ? 'Add a machine' : bw ? 'Add a body exercise' : st ? 'Add a stretch' : pm ? 'Add a Pilates movement' : 'Add from the library'}</h2><button type="button" class="btn sm ghost" data-x="close">Done</button></div>
      <div class="seg lib-tabs" role="group" aria-label="Library section" ${mach || sub ? 'hidden' : ''}>${Object.entries(LIB_KINDS).map(([k, [l]]) => `<button type="button" data-kind="${k}">${l}<span class="lib-n"></span></button>`).join('')}</div>
      <div class="find find-lib"><label class="field lib-search"><span class="sr">Search the library</span><input id="lib-q" type="text" inputmode="search" role="searchbox" placeholder="Search by name or type" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"></label><button type="button" class="find-x" data-find-x aria-label="Clear search"><span aria-hidden="true">✕</span></button></div>
      <div class="seg lib-gear" role="group" aria-label="Equipment" ${bw ? '' : 'hidden'}>${GEAR.map(([k, l]) => `<button type="button" data-gear="${k}">${l}</button>`).join('')}</div></div>
      <div id="lib-list"></div><div id="lib-page" hidden></div></div>`, (body) => {
      const root = body.querySelector('.lib'); const q = root.querySelector('#lib-q'); const list = root.querySelector('#lib-list'); const sheet = root.closest('.sheet');
      const row = (it) => {
        const own = libOwned(it); const info = it.info();
        const tap = it.kind !== 'wods'; const tag = tap ? 'button' : 'span';
        return `<li class="lib-row"><${tag} class="lib-info"${tap ? ` type="button" data-info="${it.key}" aria-label="About ${esc(it.name)}"` : ''}><img src="${figOf(it)}" alt="" width="40" height="40" loading="lazy">
          <span class="lib-main"><b>${esc(it.name)}${tap ? '<i class="lib-go" aria-hidden="true">›</i>' : ''}</b>${info ? `<span>${esc(info)}</span>` : ''}${own && canon(shortName(own)) !== canon(it.name) ? `<span class="lib-as">You have this as “${esc(shortName(own))}”</span>` : ''}</span></${tag}>
          ${own ? `<button type="button" class="btn sm ghost" data-open="${own.id}" aria-label="Open ${esc(it.name)}, already added">${I.check} Open</button>` : `<button type="button" class="btn sm" data-add="${it.key}" aria-label="Add ${esc(it.name)}">${I.plus} Add</button>`}</li>`;
      };
      const removedHTML = (k, text) => {
        const words = canon(text).split(' ').filter(Boolean);
        const also = (x) => (libItems[k].find((i) => i.key === x.key) || {}).also || [];
        const list2 = state.removed[k].filter((x) => inTab(x) && words.every((w) => ` ${canon([x.name, ...also(x)].join(' '))}`.includes(` ${w}`)));
        return list2.length ? `<h3 class="sheet-sub lib-g">Removed from your list</h3><ul class="lib-list">${list2.map((x) => `<li class="lib-row"><span class="lib-info"><img src="${figOf(x)}" alt="" width="40" height="40" loading="lazy"><span class="lib-main"><b>${esc(shortName(x))}</b><span>History saved</span></span></span>
          <button type="button" class="btn sm" data-restore="${x.id}" aria-label="Add ${esc(shortName(x))} back">${I.plus} Add back</button></li>`).join('')}</ul>` : '';
      };
      const draw = () => {
        const text = q.value.trim();
        root.querySelectorAll('.lib-tabs button').forEach((b) => { const on = b.dataset.kind === kind; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.querySelector('.lib-n').textContent = text ? ` ${hitsFor(b.dataset.kind, text).length}` : ''; });
        root.querySelectorAll('.lib-gear button').forEach((b) => { const on = b.dataset.gear === gear; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
        const hits = hitsFor(kind, text); const one = mach ? 'machine' : bw ? 'exercise' : st ? 'stretch' : pm ? 'movement' : LIB_KINDS[kind][1];
        const taken = text && sameNamed(kind, text);
        list.innerHTML = `<button type="button" class="btn block lib-own" data-x="own">${I.plus} ${text && !taken ? `Create “${esc(text)}” yourself` : `Create your own ${one}`}</button>
          ${removedHTML(kind, text)}
          ${hits.length ? (mach ? MACHINE_GROUPS : LIB_GROUPS[kind]).map((g) => { const rows = hits.filter((x) => x.group === g && (libOwned(x) || !removedMatch(kind, x.key, [x.name, ...x.also]))).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })); return rows.length ? `<h3 class="sheet-sub lib-g">${g}</h3><ul class="lib-list">${rows.map(row).join('')}</ul>` : ''; }).join('')
            : `<p class="muted lib-none" role="status">No ${one === 'stretch' ? 'stretche' : one}s match “${esc(text)}”${bw && gear !== 'all' ? ` under ${(GEAR.find(([k]) => k === gear) || [])[1]}. Try All` : ''}.</p>`}`;
      };
      // Description page for one skill or lift, shown in place of the list.
      const top = root.querySelector('.lib-top'); const page = root.querySelector('#lib-page'); let opened = null; let listY = 0;
      const drawPage = () => {
        const it = opened; const own = libOwned(it); const x = own || it.make(); const mine = own && canon(shortName(own)) !== canon(it.name);
        let main;
        if (it.kind === 'lifts') main = guideHTML(liftGuide(own || x));
        else if (isBodySkill(x)) { const m = GUIDE.muscles(x.key); main = guideHTML({ primary: m.primary, secondary: m.secondary, howTo: exerciseHowTo(x) }); }
        else {
          const texts = new Set(x.stages.map((s) => s.howTo)); const one = texts.size === 1 ? [...texts][0] : '';
          const label = (s) => `<span class="stage-text"><b>${esc(s.name)}</b>${s.criterion ? `<span>${esc(s.criterion)}</span>` : ''}</span>`;
          main = `${one ? `<section class="howto" aria-label="How to do it"><div class="howto-head"><h3>How to do it</h3></div><div class="howto-body">${formatHowTo(one)}</div></section>` : ''}
            <h3 class="sheet-sub">${x.stages.length} stage${x.stages.length === 1 ? '' : 's'}</h3>${one ? '' : '<p class="hint-line">Tap a stage for its how-to.</p>'}
            <ol class="lib-stages">${x.stages.map((s) => `<li>${one || !(s.howTo || demoOf(x, s)) ? `<div class="lib-stage">${label(s)}</div>` : `<details data-demo="${demoOf(x, s)}"><summary class="lib-stage">${label(s)}${demoOf(x, s) ? `<span class="lib-clip">${I.play || ''}Video</span>` : ''}</summary><div class="lib-demo"></div><div class="howto-body">${formatHowTo(s.howTo)}</div></details>`}</li>`).join('')}</ol>`;
        }
        const about = it.kind === 'lifts' ? it.info() : x.description;
        page.innerHTML = `<div class="lib-top lib-pagebar"><button type="button" class="btn sm ghost" data-x="back">${I.back || '‹'} Library</button>
            <span class="lib-acts">${favBtn(favId(it.kind, own || it), it.name)}${own ? `<button type="button" class="btn sm" data-open="${own.id}">${I.check} Open mine</button>` : `<button type="button" class="btn sm primary" data-add="${it.key}">${I.plus} Add</button>`}</span></div>
          ${infoHero(it, `<h2 tabindex="-1">${esc(it.name)}</h2><p>${esc([it.group, about].filter(Boolean).join(' · '))}</p>${mine ? `<p class="lib-as">You have this as “${esc(shortName(own))}”</p>` : ''}`)}${main}`;
        page.querySelectorAll('details').forEach((d) => { d.ontoggle = () => {
          const slot = d.querySelector('.lib-demo'); if (!d.open) { slot.innerHTML = ''; return; }
          page.querySelectorAll('details[open]').forEach((o) => { if (o !== d) o.open = false; });
          if (d.dataset.demo) { slot.innerHTML = demoHTML(d.dataset.demo); mountDemo(slot); }
        }; });
      };
      const openPage = (it) => { opened = it; listY = sheet.scrollTop; drawPage(); top.hidden = true; list.hidden = true; page.hidden = false; sheet.scrollTop = 0; page.querySelector('h2').focus({ preventScroll: true }); };
      const closePage = () => { const key = opened.key; opened = null; page.hidden = true; page.innerHTML = ''; top.hidden = false; list.hidden = false; draw(); sheet.scrollTop = listY; const r = list.querySelector(`[data-info="${key}"]`); if (r) r.focus({ preventScroll: true }); };
      const show = (k, id) => { const tab = viewOf(k, id); ui.fromHome = false; ui.liftEditing = false; ui.detail[tab] = id; state.settings.view = tab; save(); closeSheet(); render(); window.scrollTo(0, 0); };
      root.onclick = (e) => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.x === 'close') { closeSheet(); return; }
        if (b.dataset.x === 'back') { closePage(); return; }
        if (b.dataset.fav) { toggleFav(b.dataset.fav, page, drawPage); return; }
        if (b.dataset.info) { openPage(libItems[kind].find((x) => x.key === b.dataset.info)); return; }
        if (b.dataset.kind) { kind = b.dataset.kind; draw(); sheet.scrollTop = 0; return; }
        if (b.dataset.gear) { gear = b.dataset.gear; draw(); sheet.scrollTop = 0; return; }
        if (b.dataset.x === 'own') { const t = q.value.trim(); const name = t && !sameNamed(kind, t) ? t : ''; if (kind === 'lifts') liftSheet(null, name, mach); else if (kind === 'skills') skillSheet(null, name, sub); else wodSheet(null, name); return; }
        if (b.dataset.open) { show(kind, b.dataset.open); return; }
        if (b.dataset.restore) {
          const k = kind; const x = state.removed[k].find((y) => y.id === b.dataset.restore); if (!x) return;
          restoreItem(k, x); save(); render(); draw();
          toast(`Added ${esc(shortName(x))} back`, () => { removeItem(k, x.id); save(); render(); if (list.isConnected) draw(); });
          return;
        }
        if (b.dataset.add) {
          const k = kind; const it = libItems[k].find((x) => x.key === b.dataset.add); if (!it || libOwned(it)) return;
          const old = removedMatch(k, it.key, [it.name, ...it.also]);
          const item = old ? restoreItem(k, old) : it.make(); if (!old) state[k].push(item); save(); render(); draw(); if (opened) drawPage();
          const o = (opened ? page : list).querySelector(`[data-open="${item.id}"]`); if (o) o.focus({ preventScroll: true });
          toast(`Added ${esc(it.name)}${old ? ' back, with its history' : ''}`, () => { const i = state[k].findIndex((x) => x.id === item.id); if (old) removeItem(k, item.id); else if (i >= 0) state[k].splice(i, 1); if (ui.detail[k] === item.id) ui.detail[k] = null; save(); render(); if (list.isConnected) { draw(); if (opened) drawPage(); } });
        }
      };
      q.oninput = () => { draw(); sheet.scrollTop = 0; };
      draw(); sheet.scrollTop = 0;
    });
  }

  /* ---------- Finders ---------- */
  const findSkill = (id) => state.skills.find((s) => s.id === id);
  const findStage = (sk, id) => sk && sk.stages.find((s) => s.id === id);

  /* ---------- Demo clip player ---------- */
  const reducedMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Some in-app browsers on iPhone force any playing video into full screen, so don't auto-start there.
  const canPlayInWindow = () => !/iPhone|iPod/.test(navigator.userAgent) || navigator.standalone === true || /Safari\//.test(navigator.userAgent) || !!window.Capacitor;
  const autoDemo = () => !reducedMotion() && canPlayInWindow();
  function demoHTML(k) {
    return `<figure class="demo">
      <div class="demo-frame"><video src="./videos/${k}.mp4" poster="./videos/${k}.jpg" muted loop playsinline webkit-playsinline disablepictureinpicture preload="auto"
        ${autoDemo() ? 'autoplay' : ''} aria-label="${esc(DEMO_CLIPS[k])} demo, looping slow motion"></video>
        <button type="button" class="demo-play" data-x="demo-toggle" aria-label="Play demo">▶</button>
        <button type="button" class="demo-full" data-x="demo-full" aria-label="Full screen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg></button></div>
      <figcaption><span>Slow motion · <span class="nw">AI-generated</span> demo</span>
        <span class="demo-speed" role="group" aria-label="Playback speed">
          <button type="button" data-x="demo-rate" data-rate="0.5">0.5×</button><button type="button" data-x="demo-rate" data-rate="1" class="on">1×</button>
        </span></figcaption>
    </figure>`;
  }
  function mountDemo(root) {
    const v = root.querySelector('.demo video'); if (!v) return;
    const btn = root.querySelector('[data-x=demo-toggle]');
    const sync = () => { btn.textContent = v.paused ? '▶' : 'II'; btn.setAttribute('aria-label', v.paused ? 'Play demo' : 'Pause demo'); };
    v.addEventListener('play', sync); v.addEventListener('pause', sync);
    btn.onclick = () => { if (v.paused) v.play().catch(() => {}); else v.pause(); };
    v.onclick = btn.onclick;
    // Full screen only when the arrow button is tapped; leave it again if the phone opens it by itself.
    let chosen = false;
    v.addEventListener('webkitbeginfullscreen', () => { if (!chosen) v.webkitExitFullscreen(); });
    v.addEventListener('webkitendfullscreen', () => { if (chosen) { chosen = false; v.play().catch(() => {}); } });
    root.querySelector('[data-x=demo-full]').onclick = () => {
      chosen = true; v.play().catch(() => {});
      if (v.requestFullscreen) v.requestFullscreen().catch(() => {});
      else if (v.webkitEnterFullscreen) { try { v.webkitEnterFullscreen(); } catch (e) { chosen = false; } }
    };
    root.querySelectorAll('[data-x=demo-rate]').forEach((b) => {
      b.onclick = () => {
        v.playbackRate = Number(b.dataset.rate);
        root.querySelectorAll('[data-x=demo-rate]').forEach((x) => x.classList.toggle('on', x === b));
        if (v.paused) v.play().catch(() => {});
      };
    });
    if (autoDemo()) v.play().catch(() => sync());
  }

  /* ---------- How-to text formatting ---------- */
  function formatHowTo(text) {
    const out = []; let list = [];
    const flush = () => { if (list.length) { out.push(`<ul>${list.join('')}</ul>`); list = []; } };
    String(text || '').split('\n').forEach((raw) => {
      const line = raw.trim();
      if (!line) { flush(); return; }
      if (/^[-•]\s+/.test(line)) { list.push(`<li>${esc(line.replace(/^[-•]\s+/, ''))}</li>`); return; }
      flush();
      if (/^[^:]{1,40}:$/.test(line)) { out.push(`<h4>${esc(line.slice(0, -1))}</h4>`); return; }
      const m = line.match(/^([A-Z][^:]{0,24}):\s+(.+)$/);
      if (m) out.push(`<p><b>${esc(m[1])}:</b> ${esc(m[2])}</p>`);
      else out.push(`<p>${esc(line)}</p>`);
    });
    flush();
    return out.join('');
  }

  /* ---------- Stage actions ---------- */
  function toggleStage(skillId, stageId) {
    const sk = findSkill(skillId); const st = findStage(sk, stageId);
    if (!st) return;
    const before = { done: st.done, completedAt: st.completedAt, log: sk.practiceLog.slice() };
    st.done = !st.done;
    st.completedAt = st.done ? todayISO() : null;
    if (st.done) markPracticed(sk, st.completedAt);
    save(); render();
    if (st.done) {
      const row = document.querySelector(`[data-stage-row="${stageId}"]`);
      if (row) { row.classList.add('pop'); setTimeout(() => row.classList.remove('pop'), 220); }
    }
    toast(st.done ? `Ticked off · ${esc(fmtDate(st.completedAt))}` : 'Marked not done', () => {
      st.done = before.done; st.completedAt = before.completedAt; sk.practiceLog = before.log; save(); render();
    });
  }

  function deleteStage(skillId, stageId) {
    const sk = findSkill(skillId); const st = findStage(sk, stageId); if (!st) return;
    confirmSheet({
      title: 'Delete stage?',
      body: `“${esc(st.name)}”, its completion date and notes will be removed.`,
      confirmLabel: 'Delete', danger: true,
      onConfirm: () => {
        const idx = sk.stages.indexOf(st);
        sk.stages.splice(idx, 1);
        save(); render();
        toast('Stage deleted', () => { sk.stages.splice(idx, 0, st); save(); render(); });
      },
    });
  }

  function stageSheet(skillId, stageId) {
    const sk = findSkill(skillId); if (!sk) return;
    const isNew = !stageId;
    const st = isNew ? S(sk.stages.length ? sk.stages[sk.stages.length - 1].group : '', '', '') : findStage(sk, stageId);
    if (!st) return;

    openSheet(`
      ${isNew ? '' : `<button type="button" data-x="cancel" class="icon-btn info-x" aria-label="Close info">✕</button>`}
      <h2 id="sheetTitle">${isNew ? 'Add stage' : esc(st.name)}</h2>
      <p class="muted">${esc(sk.name)}${st.criterion && !isNew ? ' · ' + esc(st.criterion) : ''}</p>
      ${isNew ? '' : demoOf(sk, st) ? demoHTML(demoOf(sk, st)) : '<p class="demo-soon">Video coming soon</p>'}
      ${st.howTo ? `<section class="howto" aria-labelledby="howtoH"><div class="howto-head"><h3 id="howtoH">How to do it</h3></div>
        <div class="howto-body">${formatHowTo(st.howTo)}</div></section>` : ''}
      <h3 class="sheet-sub">Details</h3>
      <label class="field"><span>Stage name</span><input id="f-name" value="${esc(st.name)}" placeholder="e.g. Strict pull-up — 1 rep" autocomplete="off"></label>
      <label class="field"><span>Completion criterion</span><input id="f-crit" value="${esc(st.criterion)}" placeholder="e.g. 3 strict reps" autocomplete="off"></label>
      <label class="field"><span>Notes — cues, what held you back</span><textarea id="f-notes" placeholder="e.g. Keep hollow, pull the bar to the hips. Grip failed after rep 3.">${esc(st.notes)}</textarea></label>
      <div class="sheet-actions">
        ${isNew ? '<button class="btn" data-x="cancel">Cancel</button>' : ''}
        <button class="btn primary" data-x="save" ${isNew ? '' : 'data-edit'}>${isNew ? 'Add stage' : 'Save'}</button>
      </div>
      ${isNew ? '' : `<div class="divider"></div><button class="btn danger block" data-x="delete">${I.trash} Delete stage</button>`}
    `, (root) => {
      mountDemo(root);
      root.querySelectorAll('[data-x=cancel]').forEach((b) => { b.onclick = closeSheet; });
      if (!isNew) root.querySelector('[data-x=delete]').onclick = () => { closeSheet(); deleteStage(skillId, st.id); };
      root.querySelector('[data-x=save]').onclick = () => {
        const name = root.querySelector('#f-name').value.trim();
        if (!name) { root.querySelector('#f-name').focus(); return; }
        st.name = name;
        st.criterion = root.querySelector('#f-crit').value.trim();
        st.notes = root.querySelector('#f-notes').value.trim();
        if (isNew) sk.stages.push(st);
        save(); closeSheet(); render();
        toast(isNew ? 'Stage added' : 'Stage saved');
      };
      if (isNew) setTimeout(() => root.querySelector('#f-name')?.focus(), 50);
    });
  }

  /* ---------- Skill actions ---------- */
  function skillSheet(skillId, name = '', asTab = '') {
    const isNew = !skillId;
    const sk = isNew ? blankSkill({ name }) : findSkill(skillId);
    if (!sk) return;
    const was = isNew ? asTab || 'skills' : tabOfSkill(sk); const wasBody = was !== 'skills'; const one = { skills: 'skill', bodyweight: 'exercise', stretches: 'stretch', pilates: 'movement' }[was]; const One = one.charAt(0).toUpperCase() + one.slice(1);
    openSheet(`
      <h2 id="sheetTitle">${isNew ? `Add ${one}` : `${One} settings`}</h2>
      <label class="field" style="margin-top:12px"><span>${One} name</span><input id="f-sname" value="${esc(sk.name)}" placeholder="e.g. ${{ skills: 'Ring muscle-up', bodyweight: 'Star jump', stretches: 'Wrist circles', pilates: 'Mermaid' }[was]}" autocomplete="off"></label>
      <label class="field"><span>Short description</span><input id="f-sdesc" value="${esc(sk.description)}" autocomplete="off"></label>
      <label class="field"><span>Movements for the best-reps log (one per line)</span><textarea id="f-smov" placeholder="e.g. Strict pull-up">${esc(sk.movements.join('\n'))}</textarea></label>
      ${isNew ? '' : `<label class="field"><span>Shows under</span><select id="f-tab">${Object.entries(SKILL_TABS).map(([k, l]) => `<option value="${k}" ${was === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`}
      <label class="check-row"><input id="f-box" type="checkbox" ${usesBox(sk) ? 'checked' : ''}><span>Log box height</span></label>
      <label class="check-row" id="f-lowrow" ${usesBox(sk) ? '' : 'hidden'}><input id="f-low" type="checkbox" ${lowerBox(sk) ? 'checked' : ''}><span>A lower box is harder (for example, squatting to a box)</span></label>
      <div class="sheet-actions"><button class="btn" data-x="cancel">Cancel</button><button class="btn primary" data-x="save" ${isNew ? '' : 'data-edit'}>${isNew ? `Add ${one}` : 'Save'}</button></div>
      ${isNew ? '' : `<div class="divider"></div>
        <button class="btn danger block" data-x="delete">${I.trash} Delete ${one}</button>`}
    `, (root) => {
      root.querySelector('[data-x=cancel]').onclick = closeSheet;
      const bx = root.querySelector('#f-box'), lw = root.querySelector('#f-low');
      bx.onchange = () => { root.querySelector('#f-lowrow').hidden = !bx.checked; };
      root.querySelector('[data-x=save]').onclick = () => {
        const n = root.querySelector('#f-sname').value.trim();
        if (!n) { root.querySelector('#f-sname').focus(); return; }
        if (nameTaken('skills', root.querySelector('#f-sname'), isNew ? null : sk)) return;
        sk.name = n;
        sk.description = root.querySelector('#f-sdesc').value.trim();
        sk.movements = root.querySelector('#f-smov').value.split('\n').map((s) => s.trim()).filter(Boolean);
        const to = isNew ? was : root.querySelector('#f-tab').value;
        if (isNew || to !== was) { sk.stretch = to === 'stretches'; sk.pilates = to === 'pilates'; sk.bodyweight = to !== 'skills'; }
        if (bx.checked !== usesBox(sk)) sk.logBox = bx.checked;
        if (lw.checked !== lowerBox(sk)) sk.lowerBox = lw.checked;
        if (isNew) { state.skills.push(sk); ui.detail[to] = sk.id; state.settings.view = to; }
        else if (to !== was && ui.detail[state.settings.view] === sk.id) { ui.detail[state.settings.view] = null; ui.detail[to] = sk.id; state.settings.view = to; }
        save(); closeSheet(); render();
        if (isNew) toast(wasBody ? 'Exercise added' : `${One} added — add its stages`);
      };
      if (!isNew) {
        root.querySelector('[data-x=delete]').onclick = () => {
          closeSheet();
          confirmSheet({
            title: `Delete ${one}?`,
            body: `“${esc(sk.name)}” with ${isBodySkill(sk) ? 'its' : 'all its stages, notes and'} logged reps will be removed.`,
            confirmLabel: `Delete ${one}`, danger: true,
            onConfirm: () => {
              const idx = state.skills.indexOf(sk);
              state.skills.splice(idx, 1); save(); render();
              toast(`${One} deleted`, () => { state.skills.splice(idx, 0, sk); save(); render(); });
            },
          });
        };
      } else setTimeout(() => root.querySelector('#f-sname')?.focus(), 50);
    });
  }

  function trainedToday(skillId) {
    const sk = findSkill(skillId); if (!sk) return;
    const t = todayISO();
    if (sk.practiceLog.includes(t)) {
      sk.practiceLog = sk.practiceLog.filter((d) => d !== t);
      save(); render(); toast('No longer marked as trained today');
    } else {
      markPracticed(sk, t); save(); render(); toast(`${esc(shortName(sk))} marked as trained today`);
    }
  }

  /* ---------- Best-reps actions ---------- */
  function repsSheet(skillId, repId, preset) {
    const sk = findSkill(skillId); if (!sk) return;
    if (cardioKeys().includes(sk.key)) { cardioSheet(sk.key, repId, preset); return; }
    const isNew = !repId;
    const existing = isNew ? null : sk.bestReps.find((r) => r.id === repId);
    if (!isNew && !existing) return;
    const lastMovement = sk.bestReps.length ? sk.bestReps[sk.bestReps.length - 1].movement : (sk.movements[0] || sk.name);
    const r = existing || { date: todayISO(), movement: preset ? preset.movement : lastMovement, reps: preset ? preset.reps : '', sets: null, addedKg: preset ? preset.addedKg : 0, boxIn: null, note: '' };
    const startSets = existing ? setsOf(existing) : Array(Math.max(1, Math.min(20, (preset && preset.sets) || 1))).fill(r.reps);
    const prev = isNew && !preset ? rankedReps(sk).pop() : null; // offered as "Same as last time"
    const marked = isNew && !preset && sk.practiceLog.includes(todayISO()); const markOnly = marked && !todaysReps(sk).length;
    const lastBox = (m) => (sk.bestReps.filter((x) => norm(x.movement) === norm(m)).pop() || {}).boxIn || null; // last height used for this movement
    if (!existing) r.boxIn = (preset && preset.boxIn) || lastBox(r.movement);
    const box = usesBox(sk) || !!r.boxIn && !isNew; // an entry with a height can always be edited
    const movements = [...new Set(sk.movements.concat(sk.bestReps.map((x) => x.movement)))];
    const addedDisplay = r.addedKg ? round1(kgToDisplay(r.addedKg)) : '';

    openSheet(`
      <h2 id="sheetTitle">${isNew ? `Log ${esc(shortName(sk))}` : 'Edit entry'}</h2>
      ${isNew ? '' : `<p class="muted">${esc(sk.name)}</p>`}
      ${prev ? `<button type="button" class="btn block same-again" data-x="same"><span>Same as last time</span><small>${esc(fmtWork(prev) + fmtExtra(prev))} · ${esc(relDays(prev.date))}</small></button>` : ''}
      <label class="field"><span>Movement</span><input id="r-mov" value="${esc(r.movement)}" list="movList" autocomplete="off">
        <datalist id="movList">${movements.map((m) => `<option value="${esc(m)}">`).join('')}</datalist></label>
      <div class="field"><div class="sets-head"><span id="setsLbl">Reps in each set</span><span class="sets-step"><button type="button" class="icon-btn" data-x="set-less" aria-label="One set less">−</button><b id="setsN" aria-live="polite"></b><button type="button" class="icon-btn" data-x="set-more" aria-label="One more set">+</button></span></div>
        <div class="sets-grid" id="r-sets" role="group" aria-labelledby="setsLbl"></div></div>
      <label class="field"><span>Added weight (${unitLabel()}, optional)</span><input id="r-kg" type="number" inputmode="decimal" min="0" step="0.5" value="${esc(addedDisplay)}" placeholder="0"></label>
      ${box ? `<div class="field"><span id="boxLbl">Box height (inches)</span>
        <div class="box-row" role="group" aria-labelledby="boxLbl">${BOX_SIZES.map((n) => `<button type="button" class="btn" data-box="${n}" aria-pressed="false">${n}</button>`).join('')}
          <input id="r-box" type="number" inputmode="decimal" min="1" max="80" step="0.5" value="${esc(r.boxIn || '')}" placeholder="Other" aria-label="Box height in inches"></div></div>` : ''}
      <label class="field"><span>Date</span><input id="r-date" type="date" value="${esc(r.date)}" max="${todayISO()}"></label>
      ${feelField()}
      <label class="field"><span>Add Note (optional)</span><textarea id="r-note" class="note" rows="1" placeholder="e.g. go deeper, heels flat, go heavier" autocomplete="off">${esc(r.note)}</textarea></label>
      <div class="sheet-actions"><button class="btn" data-x="cancel">Cancel</button><button class="btn primary" data-x="save" ${isNew ? '' : 'data-edit'}>${isNew ? 'Save' : 'Save changes'}</button></div>
      ${isNew ? '' : `<div class="divider"></div><button class="btn danger block" data-x="delete">${I.trash} Delete entry</button>`}
      ${isNew && !preset && (!marked || markOnly) ? `<button type="button" class="btn ghost block mark-only" data-x="mark">${markOnly ? 'Remove today’s “trained” mark' : 'Just mark as trained today, no numbers'}</button>` : ''}
    `, (root) => {
      const feel = mountFeel(root, existing && existing.feel);
      // One box per set. A set copies the one before it until it is typed in.
      const grid = root.querySelector('#r-sets'); const boxes = () => [...grid.children];
      const setBox = (v, auto) => { const n = grid.children.length; const el = document.createElement('input');
        Object.assign(el, { type: 'number', inputMode: 'numeric', min: '0', step: '1', value: v || '', placeholder: '0' }); if (!n) el.id = 'r-reps'; if (auto) el.dataset.auto = '1';
        el.setAttribute('aria-label', `Set ${n + 1}`); grid.appendChild(el); };
      const count = () => { const n = grid.children.length; root.querySelector('#setsN').textContent = `${n} set${n === 1 ? '' : 's'}`; root.querySelector('[data-x=set-less]').disabled = n < 2; root.querySelector('[data-x=set-more]').disabled = n > 19;
        root.querySelector('#setsLbl').textContent = (() => { const u = unitOf(root.querySelector('#r-mov').value); return u ? `${u[0].toUpperCase()}${u.slice(1)} in each set` : 'Reps in each set'; })(); };
      const fillSets = (list, auto) => { grid.innerHTML = ''; list.forEach((v, i) => setBox(v, auto && i > 0)); count(); };
      fillSets(startSets, isNew);
      grid.addEventListener('input', (ev) => { const all = boxes(); delete ev.target.dataset.auto; for (let i = all.indexOf(ev.target) + 1; i < all.length && all[i].dataset.auto; i += 1) all[i].value = ev.target.value; });
      root.querySelector('[data-x=set-more]').onclick = () => { setBox(boxes().pop().value, true); count(); };
      root.querySelector('[data-x=set-less]').onclick = () => { if (grid.children.length > 1) { grid.lastElementChild.remove(); count(); } };
      root.querySelector('#r-mov').addEventListener('input', count);
      if (root.querySelector('[data-x=mark]')) root.querySelector('[data-x=mark]').onclick = () => { closeSheet(); trainedToday(sk.id); };
      const boxEl = root.querySelector('#r-box');
      if (boxEl) {
        let touched = false;
        const btns = [...root.querySelectorAll('[data-box]')];
        const mark = () => btns.forEach((b) => { const on = Number(boxEl.value) === Number(b.dataset.box); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
        btns.forEach((b) => { b.onclick = () => { boxEl.value = Number(boxEl.value) === Number(b.dataset.box) ? '' : b.dataset.box; touched = true; mark(); }; }); // tap again to clear
        boxEl.oninput = () => { touched = true; mark(); }; mark();
        root.querySelector('#r-mov').addEventListener('input', (ev) => { if (isNew && !touched) { boxEl.value = lastBox(ev.target.value) || ''; mark(); } });
      }
      let sameKg = null; // the exact stored weight behind the number shown by "Same as last time"
      if (prev) root.querySelector('[data-x=same]').onclick = () => {
        const mv = root.querySelector('#r-mov'); mv.value = prev.movement; mv.dispatchEvent(new Event('input'));
        fillSets(setsOf(prev), false);
        const shown = prev.addedKg ? round1(kgToDisplay(prev.addedKg)) : ''; root.querySelector('#r-kg').value = shown; sameKg = { shown: String(shown || 0), kg: prev.addedKg };
        if (boxEl) { boxEl.value = prev.boxIn || ''; boxEl.dispatchEvent(new Event('input')); }
        root.querySelector('[data-x=save]').focus({ preventScroll: true });
      };
      root.querySelector('[data-x=cancel]').onclick = closeSheet;
      root.querySelector('[data-x=save]').onclick = () => {
        const done = boxes().map((el) => Math.round(Number(el.value))).filter((n) => n > 0); const reps = done.length ? Math.max(...done) : 0;
        const mov = root.querySelector('#r-mov').value.trim();
        if (!mov) { root.querySelector('#r-mov').focus(); return; }
        if (!(reps > 0)) { root.querySelector('#r-reps').focus(); return; }
        const addedRaw = Number(root.querySelector('#r-kg').value) || 0;
        // Keep the stored kg value exactly when the displayed number wasn't changed.
        const addedKg = sameKg && String(addedRaw) === sameKg.shown ? sameKg.kg : !existing && preset && String(addedRaw) === String(addedDisplay || 0) ? preset.addedKg : existing && String(addedRaw) === String(addedDisplay || 0) ? existing.addedKg : Math.max(0, displayToKg(addedRaw));
        const boxIn = boxEl ? boxNum(boxEl.value) : null;
        if (boxEl && boxIn === null && (boxEl.value || boxEl.validity.badInput)) { boxEl.focus(); toast('Box height must be between 1 and 80 inches'); return; }
        const entry = existing || { id: uid() }; const oldDate = existing ? existing.date : '';
        Object.assign(entry, {
          movement: mov, reps, sets: cleanSets(done), addedKg, boxIn,
          date: root.querySelector('#r-date').value || todayISO(),
          note: root.querySelector('#r-note').value.trim(),
          feel: feel(),
        });
        const prevLog = sk.practiceLog.slice();
        if (isNew) sk.bestReps.push(entry);
        markPracticed(sk, entry.date); if (oldDate && oldDate !== entry.date) unmarkIfEmpty(sk, oldDate);
        if (preset) preset.onSaved(entry);
        save(); closeSheet();
        ui.tab[sk.id] = 'reps';
        render();
        const status = (rankedReps(sk).find((e) => e.id === entry.id) || {}).status;
        if (isNew) {
          const undo = () => { sk.bestReps = sk.bestReps.filter((x) => x !== entry); sk.practiceLog = prevLog; save(); render(); };
          if (status === 'pr') toast(`<span class="pr-badge big">PR</span> New best · ${reps} ${esc(mov)}${esc(fmtExtra(entry))}`, undo, 'pr');
          else toast(`Logged ${esc(fmtWork(entry))}`, undo);
        } else toast('Entry updated');
      };
      if (!isNew) root.querySelector('[data-x=delete]').onclick = () => {
        deleteRep(sk, existing);
      };
      if (isNew && !preset) setTimeout(() => root.querySelector('#r-reps')?.focus(), 50);
    });
  }

  /* ---------- Plan Today: today's movements, last results and a suggested target ---------- */
  const feelText = (v) => { const f = FEELS.find(([k]) => k === v); return f ? f[1].toLowerCase() : ''; };
  const feelField = () => `<div class="field"><span>How did it feel? (optional)</span><div class="seg feel-seg" role="group" aria-label="How did it feel">${FEELS.map(([k, l]) => `<button type="button" data-feel="${k}">${l}</button>`).join('')}</div></div>`;
  function mountFeel(root, start) {
    let feel = feelOf(start);
    const paint = () => root.querySelectorAll('[data-feel]').forEach((b) => { const on = b.dataset.feel === feel; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    root.querySelectorAll('[data-feel]').forEach((b) => { b.onclick = () => { feel = feel === b.dataset.feel ? '' : b.dataset.feel; paint(); }; });
    paint();
    return () => feel;
  }

  const planToday = () => { syncDay(); return state.plan; };
  // What is on today's list: whole sessions by type, then anything added on its own, e.g. "1 Pilates session + 2 lifts".
  function planLine() {
    const plan = state.plan; if (!plan || plan.date !== todayISO()) return '';
    const tally = new Map();
    const add = (one, many) => { const t = tally.get(one) || { n: 0, many }; t.n += 1; tally.set(one, t); };
    const type = (g) => {
      const from = g.from || ''; const name = g.name || '';
      if (/^pi:/.test(from) || /^Pilates/.test(name)) return ['Pilates session', 'Pilates sessions'];
      if (/^kb:/.test(from) || /^Kettlebell/.test(name)) return ['Kettlebell routine', 'Kettlebell routines'];
      if (/^tb:/.test(from) || /^Travel/.test(name)) return ['Travel Buddy session', 'Travel Buddy sessions'];
      if (/^Warm-up:/.test(name)) return ['warm-up', 'warm-ups'];
      if (/^st:/.test(from) || /^Stretch:/.test(name)) return ['Stretch routine', 'Stretch routines'];
      return ['routine', 'routines'];
    };
    const groups = plan.groups || []; const used = new Set();
    groups.forEach((g) => { if (g.wod || plan.items.some((x) => x.grp === g.id && planFind(x))) { used.add(g.id); add(...type(g)); } });
    const loose = { skills: ['skill', 'skills'], bodyweight: ['body exercise', 'body exercises'], stretches: ['stretch', 'stretches'], pilates: ['Pilates movement', 'Pilates movements'], lifts: ['lift', 'lifts'], machines: ['machine', 'machines'], wods: ['WOD', 'WODs'] };
    plan.items.forEach((it) => { const x = !used.has(it.grp) && planFind(it); if (x) add(...loose[viewOf(it.kind, x.id)]); });
    return [...tally].map(([one, t]) => `${t.n} ${t.n === 1 ? one : t.many}`.replace(/ /g, '\u00a0')).join(' + ');
  }
  const planFind = (it) => state[it.kind].find((x) => x.id === it.ref);
  const planItem = (id) => planToday().items.find((x) => x.id === id);

  // Weights move in plate-sized steps of the unit on screen.
  const plateStep = () => (unit() === 'lb' ? 5 : 2.5);
  const toPlates = (kg) => displayToKg(Math.max(0, Math.round(kgToDisplay(kg) / plateStep()) * plateStep()));
  const stepKg = () => displayToKg(plateStep());
  // After a long break, ease back in.
  const gapFactor = (days) => (days > 120 ? 0.8 : days > 42 ? 0.9 : 1);
  const agoText = (iso) => {
    const d = daysBetween(iso, todayISO());
    return d < 14 ? relDays(iso) : d < 60 ? `${Math.round(d / 7)} weeks ago` : d < 730 ? `${Math.round(d / 30.4)} months ago` : `${Math.floor(d / 365)} years ago`;
  };

  function liftPlan(l, it) {
    const past = rankedSessions(l).filter((s) => s.id !== it.logged);
    const last = past[past.length - 1];
    const sets = it.sets || (last ? last.sets.length : 3);
    const top = last ? last.sets.reduce((a, x) => (x.kg > a.kg ? x : a)) : null;
    const reps = it.reps || (top ? top.reps : 5);
    const out = { sets, reps, kg: null, last: null, best: null };
    if (!last) {
      out.why = 'No history yet. Work up gradually to a weight that leaves 2 or 3 reps in the tank, then log it.';
      return out;
    }
    const best = bestE1Of({ sessions: past });
    out.last = { date: last.date, text: fmtSets(last.sets) + handTxt(l), feel: last.feel };
    out.best = `Best estimated 1RM: ${fmtW(best.e1)}${handTxt(l)} (${fmtDate(best.date)})`;
    if (!(top.kg > 0)) { out.why = 'No added weight last time. Aim to match or beat your reps.'; return out; }
    // The latest session at this rep count (from the last six weeks of training) is the most honest guide.
    const recent = past.filter((s) => daysBetween(s.date, last.date) <= 42).slice(-3);
    const same = recent.slice().reverse().find((s) => s.sets.some((x) => x.reps === reps && x.kg > 0));
    let kg; let feel; let why;
    if (same) {
      kg = Math.max(...same.sets.filter((x) => x.reps === reps).map((x) => x.kg)); feel = same.feel;
      why = `You did ${reps} rep${reps === 1 ? '' : 's'} at ${fmtW(kg)}${same === last ? ' last time' : ` on ${fmtShort(same.date)}`}`;
    } else {
      const e1 = Math.max(...recent.map((s) => s.e1));
      kg = toPlates((reps <= 1 ? e1 : e1 / (1 + reps / 30)) * 0.95); feel = last.feel;
      why = `Estimated from your recent sessions for ${reps} rep${reps === 1 ? '' : 's'}, a little under your limit`;
    }
    const days = daysBetween(last.date, todayISO()); const gap = gapFactor(days);
    if (gap < 1) { kg = toPlates(kg * gap); why += `. It has been ${days} days, so this eases back about ${Math.round((1 - gap) * 100)}%.`; }
    else if (feel === 'easy' && !PAIN.test((same || last).note || '')) { kg = toPlates(kg + jumpFor(kg, 'easy')); why += ' and it felt easy, so go up.'; }
    else if (feel === 'hard') { kg = toPlates(kg - Math.max(stepKg(), kg * 0.05)); why += ' and it felt hard, so ease off slightly.'; }
    else if (feel === 'right' && same && !solidTwice(l, same, reps)) why += ' and it felt about right. Make it clean once more before moving up.';
    else if (feel === 'right' && same && !bigJump(kg)) { kg = toPlates(kg + stepKg()); why += ' and you have been solid, so go a little heavier.'; }
    else if (feel === 'right' && same) why += ' and it felt about right. The next jump is big, so add a rep or two first.';
    else why += '.';
    out.kg = kg; out.why = why;
    return out;
  }

  const skillMovements = (sk) => [...new Set(sk.movements.concat(sk.bestReps.map((r) => r.movement)).filter(Boolean))];
  function skillPlan(sk, it) {
    const past = rankedReps(sk).filter((r) => r.id !== it.logged);
    const movement = it.movement || (past.length ? past[past.length - 1].movement : (sk.movements[0] || shortName(sk)));
    const all = past.filter((r) => norm(r.movement) === norm(movement));
    const mine = all.filter((r) => repKey(r) === repKey(all[all.length - 1])); // compare at the box height used last
    const stage = isBodySkill(sk) ? null : nextStage(sk);
    const out = { movement, stage, reps: null, addedKg: 0, last: null, best: null };
    if (!mine.length) { out.why = `No reps logged for ${movement} yet. ${isBodySkill(sk) ? 'Do a comfortable set and log it.' : 'Practise your current stage and log your sets.'}`; return out; }
    const last = mine[mine.length - 1];
    const best = mine.reduce((a, r) => (r.reps > a.reps || (r.reps === a.reps && r.addedKg > a.addedKg) ? r : a));
    out.last = { date: last.date, text: `${fmtWork(last)}${fmtExtra(last)}`, feel: last.feel };
    out.best = `Best: ${best.reps} reps${fmtExtra(best)} (${fmtDate(best.date)})`;
    const top = mine.slice(-3).reduce((a, r) => (r.reps > a.reps ? r : a));
    const days = daysBetween(last.date, todayISO());
    out.addedKg = top.addedKg; out.boxIn = top.boxIn;
    if (it.sets > 1) {
      // Several sets: leave some reps in the tank, measured against the best of the last year.
      const base = Math.max(top.reps, ...mine.filter((r) => daysBetween(r.date, todayISO()) <= 365).map((r) => r.reps));
      out.reps = Math.max(1, Math.round(base * 0.75 * gapFactor(days))); out.why = `About three quarters of your best of ${base}, so you can repeat it for ${it.sets} sets.`;
    } else if (days > 42) { out.reps = Math.max(1, Math.round(top.reps * gapFactor(days))); out.why = `It has been ${days} days, so start a little under your recent ${top.reps} and build from there.`; }
    else if (last.feel === 'hard') { out.reps = top.reps; out.why = 'Last time felt hard, so match your recent best with clean reps.'; }
    else if (last.feel === 'right' && !solidTwice(sk, last)) { out.reps = top.reps; out.why = 'Last time was about right, so match your recent best with clean reps before adding more.'; }
    else { const up = last.feel === 'easy' ? 2 : 1; out.reps = top.reps + up; out.why = `${up === 2 ? 'Two' : 'One'} more than your recent best of ${top.reps}${last.feel === 'easy' ? ', since it felt easy' : ''}.`; }
    return out;
  }

  function wodPlan(w, it) {
    const past = rankedResults(w).filter((x) => x.id !== it.logged);
    const last = past[past.length - 1];
    const out = { target: null, last: null, best: null };
    if (!last) { out.why = 'First time logging this one. Pace it, finish it and set your baseline.'; return out; }
    const best = bestResult({ ...w, results: past }, last.rx);
    const kind = last.rx ? 'Rx' : 'scaled';
    out.last = { date: last.date, text: `${fmtScore(w, last, true)} (${kind})`, feel: last.feel };
    out.best = `Best ${kind}: ${fmtScore(w, best, true)} (${fmtDate(best.date)})`;
    const days = daysBetween(last.date, todayISO());
    const hold = w.type === 'load' && last.feel === 'right' && !solidTwice(w, last);
    if (days > 42 || last.feel === 'hard' || hold) {
      out.target = `Match ${fmtScore(w, last, true)}`;
      out.why = days > 42 ? `It has been ${days} days, so matching your last score is a solid goal.` : (hold ? 'Last time was about right, so own this weight once more before moving up.' : 'Last time felt hard, so aim to match it with better pacing.');
      return out;
    }
    if (w.type === 'time') out.target = `Under ${fmtTime(Math.max(1, Math.floor(last.seconds * (last.feel === 'easy' ? 0.95 : 0.98))))}`;
    else if (w.type === 'load') out.target = fmtW(toPlates(last.kg + stepKg()));
    else if (w.type === 'reps') out.target = `${last.reps + (last.feel === 'easy' ? 10 : 5)} reps`;
    else out.target = `Beat ${fmtScore(w, last, true)}`;
    out.why = `A small step on your last ${kind} score${last.feel === 'easy' ? ', which felt easy' : ''}.`;
    return out;
  }

  // One weight per set: level, or climbing from a starting weight to the suggested top set. Typed weights win.
  function planLoads(it, p) {
    const n = Math.max(1, Math.min(20, p.sets));
    const level = it.my ? Number(it.my) : p.kg;
    let first = level; let end = level;
    if (it.build) {
      end = p.kg;
      first = it.start ? Number(it.start) : end === null ? null : toPlates(end * 0.7);
      // No history, or a start at or above the suggestion: go up one step each set.
      if (first !== null && (end === null || end <= first)) end = first + stepKg() * (n - 1);
    }
    return Array.from({ length: n }, (_, i) => {
      const own = it.build && it.loads ? it.loads[i] : null;
      if (own !== null && own !== undefined) return own;
      if (first === null) return null;
      return i === 0 ? first : i === n - 1 ? end : it.build ? toPlates(first + ((end - first) * i) / (n - 1)) : level;
    });
  }
  const clock = (sec) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  const INTERVALS = [60, 75, 90, 105, 120, 135, 150, 180, 210, 240, 300];
  const RESTS = [30, 60, 90, 120, 150, 180, 240, 300];
  const timeSelect = (it, field, label, list) => `<label class="field"><span>${label}</span><select data-plan="${field}" data-id="${it.id}"><option value="0">Off</option>${[...new Set(list.concat(it[field] || []))].sort((a, b) => a - b).map((v) => `<option value="${v}" ${v === it[field] ? 'selected' : ''}>${clock(v)}</option>`).join('')}</select></label>`;
  const planNum = (it, field, val, label) => `<label class="field"><span>${label}</span><input type="number" inputmode="numeric" min="1" max="999" step="1" value="${val}" data-plan="${field}" data-id="${it.id}"></label>`;
  const planOpen = new Set(); // cards tapped open; they start closed
  function planCard(it) {
    const x = planFind(it); if (!x) return '';
    let p; let controls = ''; let target = '';
    const logged = it.logged && x[PLAN_LOG[it.kind]].find((e) => e.id === it.logged);
    if (it.kind === 'lifts') {
      p = liftPlan(x, it);
      const loads = planLoads(it, p);
      const first = it.build ? loads[0] : it.my ? Number(it.my) : p.kg;
      controls = `<div class="row">${planNum(it, 'sets', p.sets, 'Sets')}${it.secs ? '' : planNum(it, 'reps', p.reps, 'Reps')}
        <label class="field"><span>${it.build ? 'Starting ' : ''}${unitLabel()}${x.perHand ? ' each' : ''}</span><input type="number" inputmode="decimal" min="0" step="0.5" data-plan="my" data-id="${it.id}" value="${first === null ? '' : round1(kgToDisplay(first))}" placeholder="–"></label></div>
        <div class="row"><label class="field"><span>Weights</span><select data-plan="build" data-id="${it.id}"><option value="">Same</option><option value="1" ${it.build ? 'selected' : ''}>Build up</option></select></label>
        </div>
        <div class="row">${timeSelect(it, 'every', 'Interval: every', INTERVALS)}${timeSelect(it, 'rest', 'Rest timer', RESTS)}</div>`;
      if (it.build) controls += `<ol class="ladder">${loads.map((w, i) => `<li><span>Set ${i + 1} · ${p.reps} rep${p.reps === 1 ? '' : 's'}</span><input type="number" inputmode="decimal" min="0" step="0.5" data-plan="load" data-i="${i}" data-id="${it.id}" value="${w === null ? '' : round1(kgToDisplay(w))}" placeholder="–" aria-label="Set ${i + 1} weight in ${unitLabel()}"><em>${unitLabel()}</em></li>`).join('')}</ol>`;
      if (it.every) controls += `<button type="button" class="btn block timer-start" data-act="plan-timer" data-id="${it.id}">Start timer · every ${clock(it.every)}</button>`;
      if (it.rest) controls += `<button type="button" class="btn block timer-start" data-act="plan-timer" data-id="${it.id}">Start rest timer · ${clock(it.rest)}</button>`;
      const kg = it.my ? Number(it.my) : p.kg;
      const known = loads.filter((w) => w !== null);
      target = it.build && known.length > 1 ? `${p.sets} × ${p.reps}, ${round1(kgToDisplay(known[0]))} to ${fmtW(known[known.length - 1])}${handTxt(x)}`
        : kg !== null && kg !== undefined ? `${p.sets} × ${p.reps} @ ${fmtW(kg)}${handTxt(x)}` : `${p.sets} × ${p.reps}`;
    } else if (it.kind === 'skills') {
      p = skillPlan(x, it);
      const list = skillMovements(x); if (!list.includes(p.movement)) list.unshift(p.movement);
      controls = `${list.length > 1 ? `<label class="field"><span>Variation</span><select data-plan="movement" data-id="${it.id}">${list.map((m) => `<option ${m === p.movement ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select></label>` : ''}
        <div class="row">${planNum(it, 'sets', it.sets || 1, 'Sets')}<label class="field"><span>Target ${unitOf(p.movement) || 'reps'}</span><input type="number" inputmode="numeric" min="1" step="1" data-plan="my" data-id="${it.id}" value="${it.my || p.reps || ''}" placeholder="–"></label></div>
        <div class="row">${timeSelect(it, 'every', 'Interval: every', INTERVALS)}${timeSelect(it, 'rest', 'Rest timer', RESTS)}</div>`;
      if (it.every) controls += `<button type="button" class="btn block timer-start" data-act="plan-timer" data-id="${it.id}">Start timer · every ${clock(it.every)}</button>`;
      if (it.rest) controls += `<button type="button" class="btn block timer-start" data-act="plan-timer" data-id="${it.id}">Start rest timer · ${clock(it.rest)}</button>`;
      const reps = Number(it.my) || p.reps;
      target = reps ? `${it.sets > 1 ? `${it.sets} × ` : ''}${reps} ${unitOf(p.movement) || 'reps'}${fmtExtra(p)}` : `${it.sets > 1 ? `${it.sets} sets · ` : ''}${p.stage ? esc(p.stage.name) : 'Set a baseline'}`;
    } else {
      p = wodPlan(x, it);
      controls = `<label class="field"><span>Your own target (optional)</span><input data-plan="my" data-id="${it.id}" value="${esc(it.my)}" placeholder="e.g. under 6:00" autocomplete="off"></label>`;
      target = it.my ? esc(it.my) : p.target ? esc(p.target) : 'Set a baseline';
    }
    if (it.secs) { const kg = it.my && it.kind === 'lifts' ? Number(it.my) : p.kg; target = `${p.sets || it.sets || 1} × ${it.secs} seconds${it.kind === 'lifts' && kg ? ` @ ${fmtW(kg)}` : ''}`; }
    const own = it.kind === 'lifts' && it.build ? !!it.start : !!it.my;
    const done = logged ? (it.kind === 'lifts' ? fmtSets(logged.sets) + handTxt(x) : it.kind === 'skills' ? `${logged.movement}, ${fmtWork(logged)}${fmtExtra(logged)}` : fmtScore(x, logged, true)) : '';
    // Gold only when what you logged here is a new best.
    const ranked = logged && (it.kind === 'lifts' ? rankedSessions : it.kind === 'skills' ? rankedReps : rankedResults)(x).find((e) => e.id === logged.id);
    const isPR = !!ranked && (ranked.status === 'pr' || !!(ranked.repPRs && ranked.repPRs.length));
    return `<li class="prog-item plan-item" data-prog="${it.id}"><button type="button" class="prog-del" data-act="plan-remove" data-id="${it.id}" tabindex="-1" aria-hidden="true"><span>Remove</span></button><div class="prog-row card plan-card" tabindex="0" role="group" aria-label="${esc(shortName(x))}" aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown Delete">
      <div class="plan-head"><h2><button type="button" class="plan-toggle" data-act="plan-toggle" data-id="${it.id}" aria-expanded="${planOpen.has(it.id)}" aria-controls="plan-body-${it.id}"><img src="${figOf(x)}" alt="" width="48" height="48"><span><b>${esc(shortName(x))}${isPR ? ' <span class="pr-badge">PR</span>' : ''}</b><small class="${logged ? 'done' : ''}">${logged ? `${I.check} Logged: ${esc(done)}` : target}</small></span>${I.chev}</button></h2>${hasCoach(x) ? coachBtn(it.kind, x, 'coach-mini') : ''}${favBtn(favId(it.kind, x), shortName(x), 'fav')}</div>
      <div class="plan-body" id="plan-body-${it.id}" ${planOpen.has(it.id) ? '' : 'hidden'}>
      <button type="button" class="btn sm block plan-how" data-act="ex-how" data-kind="${it.kind}" data-id="${x.id}">How to do it</button>
      ${hasCoach(x) ? '' : coachBtn(it.kind, x, 'block')}
      ${coachBox(x)}
      <p class="plan-last">${p.last ? `<b>Last trained (${esc(agoText(p.last.date))}):</b> ${esc(p.last.text)}${p.last.feel ? ` · felt ${feelText(p.last.feel)}` : ''}` : '<b>No history yet</b>'}</p>
      ${p.best ? `<p class="plan-meta">${esc(p.best).replace('estimated 1RM', '<span class="ind-rm">estimated 1RM</span>')}</p>` : ''}
      <div class="plan-target"><span>${own ? 'Your target' : 'Aim for'}</span><strong>${target}</strong></div>
      <p class="plan-meta">${own ? 'You set this target.' : esc(p.why)}${!own && it.build && p.kg !== null ? ' That is your last set.' : ''}${it.kind === 'skills' && p.stage ? ` Current stage: ${esc(p.stage.name)}${p.stage.criterion ? ` (${esc(p.stage.criterion)})` : ''}.` : ''}</p>
      ${logged ? `<p class="plan-done">${I.check}<span>Logged: ${esc(done)}${logged.feel ? ` · felt ${feelText(logged.feel)}` : ''}</span></p>
        <button type="button" class="btn block" data-act="plan-log" data-id="${it.id}">Edit what you logged</button>`
      : `${controls}<button type="button" class="btn primary block" data-act="plan-log" data-id="${it.id}">Log what you did</button>`}
      </div>
    </div></li>`;
  }

  /* ---------- Week Plan ---------- */
  const filled = (p) => !!p && !!((p.items || []).length || (p.groups || []).length || p.wod);
  // A copy to put on another day: its own ids, and nothing marked as logged.
  function clonePlan(p) {
    const ids = new Map((p.groups || []).map((g) => [g.id, uid()]));
    return {
      items: (p.items || []).map((x) => Object.assign({}, x, { id: uid(), logged: '' }, x.grp ? { grp: ids.get(x.grp) || x.grp } : {}, x.loads ? { loads: x.loads.slice() } : {})),
      groups: (p.groups || []).map((g) => Object.assign({}, g, { id: ids.get(g.id) })),
      ...(p.wod ? { wod: Object.assign({}, p.wod) } : {}),
    };
  }
  // When the date changes, the old list is filed under its day and the new day's plan becomes today's.
  function syncDay() {
    const t = todayISO(); const p = state.plan;
    if (!state.week) state.week = {};
    if (p && p.date === t) return;
    if (p && p.date) {
      const note = (state.week[p.date] || {}).note || '';
      if (filled(p) || note) state.week[p.date] = { note, items: p.items, groups: p.groups || [], ...(p.wod ? { wod: p.wod } : {}) };
      else delete state.week[p.date];
    }
    const d = state.week[t];
    state.plan = Object.assign({ date: t, items: [] }, d ? clonePlan(d) : {});
    const old = addDays(t, -35); Object.keys(state.week).forEach((k) => { if (k < old) delete state.week[k]; });
    save();
  }
  const weekEntry = (d) => { if (!state.week[d]) state.week[d] = { note: '', items: [], groups: [] }; return state.week[d]; };
  // The list for one day: today's is the Plan Today list itself.
  const dayPlan = (d) => (d === todayISO() ? planToday() : weekEntry(d));
  const peekPlan = (d) => (d === todayISO() ? planToday() : state.week[d]) || { items: [], groups: [] };
  const noteFor = (d) => (state.week[d] || {}).note || '';
  const dayName = (d) => DAY_NAMES[weekdayOf(d)];
  // Routines and sessions by name, then single movements, then a loose workout.
  function dayParts(p) {
    const items = (p.items || []).filter(planFind); const used = new Set(); const out = [];
    (p.groups || []).forEach((g) => { if (g.wod || items.some((x) => x.grp === g.id)) { used.add(g.id); out.push({ type: 'group', id: g.id, name: g.name }); } });
    items.forEach((it) => { if (!used.has(it.grp)) out.push({ type: 'item', id: it.id, name: shortName(planFind(it)) }); });
    if (p.wod) out.push({ type: 'wod', id: 'wod', name: wodHead(p.wod) });
    return out;
  }
  const weekDays = () => { const today = todayISO(); const start = addDays(today, (ui.planW || 0) * 7 - weekdayOf(today)); return WEEKDAYS.map((_, i) => addDays(start, i)); };
  // Days in the week on screen that are still empty and have something to copy from seven days earlier.
  const copyable = () => weekDays().filter((d) => { const from = addDays(d, -7); return d >= todayISO() && !filled(peekPlan(d)) && !noteFor(d) && (filled(peekPlan(from)) || noteFor(from)); });
  function copyLastWeek() {
    const days = copyable(); if (!days.length) return;
    const before = days.map((d) => [d, state.week[d], d === todayISO() ? planToday() : null]);
    days.forEach((d) => {
      const from = addDays(d, -7); const copy = clonePlan(peekPlan(from)); const note = noteFor(from);
      if (d === todayISO()) { state.plan = Object.assign({ date: d }, copy); if (note) weekEntry(d).note = note; }
      else state.week[d] = Object.assign({ note }, copy);
    });
    save(); render();
    toast(`Copied ${days.length} day${days.length === 1 ? '' : 's'}`, () => {
      before.forEach(([d, entry, plan]) => { if (entry) state.week[d] = entry; else delete state.week[d]; if (plan) state.plan = plan; }); save(); render();
    });
  }
  // A missed day moves to today, on top of anything already there.
  function doToday(d) {
    const src = state.week[d]; if (!filled(src)) return;
    const today = todayISO(); const plan = planToday(); const entry = state.week[today];
    const oldPlan = Object.assign({}, plan, { items: plan.items.slice(), groups: (plan.groups || []).slice() }); const oldEntry = entry && Object.assign({}, entry);
    const copy = clonePlan(src);
    plan.items = plan.items.concat(copy.items); plan.groups = (plan.groups || []).concat(copy.groups);
    if (copy.wod) { if (!plan.wod) plan.wod = copy.wod; else plan.groups.push({ id: uid(), name: 'Workout', wod: copy.wod }); }
    if (src.note) { const e = weekEntry(today); e.note = [e.note, src.note].filter(Boolean).join('\n'); }
    delete state.week[d]; ui.planTab = 'today'; save(); render(); window.scrollTo(0, 0);
    toast(`Moved ${dayName(d)} to today`, () => { state.week[d] = src; state.plan = oldPlan; if (oldEntry) state.week[today] = oldEntry; else delete state.week[today]; save(); render(); });
  }
  function removeFromDay(d, type, id) {
    const p = dayPlan(d); const items = p.items.slice(); const groups = (p.groups || []).slice(); const w = p.wod;
    if (type === 'group') { p.items = items.filter((x) => x.grp !== id); p.groups = groups.filter((g) => g.id !== id); }
    else if (type === 'item') p.items = items.filter((x) => x.id !== id);
    else delete p.wod;
    save(); render();
    toast(`Removed from ${dayName(d)}`, () => { p.items = items; p.groups = groups; if (w) p.wod = w; save(); render(); });
  }
  function dayRoutineSheet(d) {
    openSheet(`<div class="sheet-head"><h2 id="sheetTitle">Add to ${dayName(d)}</h2><button type="button" class="btn sm ghost" data-x="close">Close</button></div>
      <ul class="wp-routines">${state.routines.filter((r) => r.items.length || r.wod).map((r) => `<li><button type="button" class="btn block" data-r="${r.id}">${esc(rtName(r))}</button></li>`).join('')}</ul>`, (root) => {
      root.onclick = (e) => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.x === 'close') { closeSheet(); return; }
        const r = findRoutine(b.dataset.r); if (!r) return;
        const { add, group } = routineParts(r);
        if (!add.length && !r.wod) { toast('Nothing to add'); return; }
        const p = dayPlan(d); p.items.push(...add); p.groups = (p.groups || []).concat(group);
        closeSheet(); save(); render(); toast(`Added ${esc(group.name)} to ${dayName(d)}`);
      };
    });
  }
  function weekRow(d, today, trained) {
    const past = d < today; const p = peekPlan(d); const parts = dayParts(p); const note = noteFor(d);
    const names = parts.map((x) => x.name).join(', ') || note.split('\n')[0];
    const canOpen = !past || !!(parts.length || note); const open = canOpen && ui.planDay === d;
    const body = () => `<div class="wp-body">
        ${parts.length ? `<ul class="wp-parts">${parts.map((x) => `<li><span>${esc(x.name)}</span>${past ? '' : `<button type="button" class="icon-btn" data-act="wp-x" data-d="${d}" data-type="${x.type}" data-id="${x.id}" aria-label="Remove ${esc(x.name)} from ${dayName(d)}">✕</button>`}</li>`).join('')}</ul>` : ''}
        ${past ? `${note ? `<p class="wp-note">${esc(note)}</p>` : ''}${parts.length ? `<button type="button" class="btn block" data-act="wp-today" data-d="${d}">Do today</button>` : ''}`
          : `<label class="field"><span>Note (optional)</span><textarea rows="2" maxlength="1000" data-week-note="${d}" placeholder="e.g. 5×5 back squat, then 12-minute AMRAP">${esc(note)}</textarea></label>
        <div class="wp-acts"><button type="button" class="btn sm primary" data-act="wp-add" data-d="${d}">${I.plus} Movement</button>${state.routines.some((r) => r.items.length || r.wod) ? `<button type="button" class="btn sm" data-act="wp-routine" data-d="${d}">${I.plus} Routine</button>` : ''}</div>`}
      </div>`;
    return `<li class="card wp-day ${d === today ? 'now' : ''} ${past ? 'past' : ''}">
      <button type="button" class="wp-head" data-act="wp-day" data-d="${d}" ${canOpen ? `aria-expanded="${open}"` : 'disabled'}>
        <span class="wp-date"><b>${dayName(d)}</b><small>${d === today ? 'Today' : fmtShort(d)}</small></span>
        <span class="wp-what">${names ? esc(names) : past ? (trained.has(d) ? '' : '–') : '<i>+ Add</i>'}${trained.has(d) ? `<em>${I.check} Trained</em>` : ''}</span></button>
      ${open ? body() : ''}</li>`;
  }
  function renderWeekPlan() {
    const today = todayISO(); const days = weekDays(); const w = ui.planW || 0; const trained = trainingByDay();
    const title = w === 0 ? 'This week' : w === 1 ? 'Next week' : `${fmtShort(days[0])} – ${fmtShort(days[6])}`;
    return `<div class="wp-nav"><button type="button" class="icon-btn wp-prev" data-act="wp-week" data-step="-1" aria-label="Earlier week" ${w === 0 ? 'disabled' : ''}>${I.chev}</button><b>${title}</b><button type="button" class="icon-btn wp-next" data-act="wp-week" data-step="1" aria-label="Later week" ${w === 3 ? 'disabled' : ''}>${I.chev}</button></div>
      <ul class="wp-list">${days.map((d) => weekRow(d, today, trained)).join('')}</ul>
      ${copyable().length ? '<button type="button" class="btn block" data-act="wp-copy">Copy last week</button>' : ''}`;
  }
  const planSwitch = () => `<div class="seg wp-switch" role="group" aria-label="Plan">${[['today', 'Today'], ['week', 'Week']].map(([k, l]) => `<button type="button" data-act="wp-tab" data-tab="${k}" class="${(ui.planTab || 'today') === k ? 'on' : ''}" aria-pressed="${(ui.planTab || 'today') === k}">${l}</button>`).join('')}</div>`;

  function renderPlanPage() {
    const back = `<button type="button" class="back-btn" data-act="nav" data-view="home">${I.chev}<span>Back</span></button>`;
    if (ui.planTab === 'week') return `${back}<div class="section-head"><div><div class="plan-title"><h1 class="page-title">Week Plan</h1></div></div></div>${planSwitch()}${renderWeekPlan()}`;
    const note = noteFor(todayISO());
    const items = planToday().items.filter(planFind); const sessions = planSessions();
    const loose = items.filter((x) => !sessions.some((g) => g.id === x.grp));
    const any = items.length || sessions.length || planToday().wod;
    return `${back}
      <div class="section-head"><div><div class="plan-title"><h1 class="page-title">Plan Today</h1>${any ? '<button type="button" class="btn sm" data-act="plan-clear">Clear List</button>' : ''}</div><p class="page-sub">${WEEKDAYS[weekdayOf(todayISO())]} ${esc(fmtDate(todayISO()))}</p></div><div class="head-actions"><button type="button" class="btn sm" data-act="timer">${I.timer} Timer</button></div></div>
      ${planSwitch()}
      ${note ? `<div class="card wp-todaynote"><p class="wp-note">${esc(note)}</p></div>` : ''}
      ${any ? '' : '<div class="card empty plan-empty">Add what’s on today’s workout agenda. You’ll see what you lifted last time, and a target for today’s effort.</div>'}
      <button type="button" class="btn primary block plan-add" data-act="plan-add">${I.plus} Add a movement</button>
      ${any || !state.routines.length ? '' : '<button type="button" class="btn block rt-save" data-act="nav" data-view="routines">Choose a routine</button>'}
      ${planToday().wod ? `<section class="card tb-card tb-planwod"><div class="tb-planhead"><h2 class="rec-title">Workout</h2><button type="button" class="icon-btn" data-act="plan-wod-x" aria-label="Remove workout">✕</button></div>
        <p class="tb-wodhead">${terms(wodHead(planToday().wod))}</p><p class="tb-wodlist">${esc(planToday().wod.text)}</p><p class="tb-note">${wodHow(planToday().wod)}</p>
        <button type="button" class="btn primary block" data-act="plan-wod">Start workout timer</button></section>` : ''}
      ${sessions.map(sessionCard).join('')}
      ${loose.length ? `<ul class="plan-list prog-list" data-hold="plan">${loose.map(planCard).join('')}</ul>` : ''}
      ${items.length ? `<p class="hint-line prog-hint">Tap to open. Hold to move. Star to save to Favourites. Swipe left to remove.</p><button type="button" class="btn block rt-save" data-act="plan-to-routine">Save as a routine</button><p class="footnote">Targets are starting points. Change them to match how you feel and what your coach says.</p>` : ''}
      ${renderFavs()}`;
  }

  // Search your own lifts, skills and workouts, plus the built-in library.
  // Built-in movements are remembered by their library key, your own by their id.
  const favId = (kind, x) => `${kind}:${x.key || x.id}`;
  // The star button. `act` is set on pages; sheets handle data-fav themselves.
  function favBtn(id, name, act) {
    const on = (state.settings.favs || []).includes(id);
    return `<button type="button" class="icon-btn fav-btn ${on ? 'on' : ''}" ${act ? `data-act="${act}" ` : ''}data-fav="${esc(id)}" aria-pressed="${on}" aria-label="${on ? 'Remove' : 'Add'} ${esc(name)} ${on ? 'from' : 'to'} Favourites">${on ? '★' : '☆'}</button>`;
  }
  // `redraw` refreshes an open sheet; `root` is where the star is, to keep keyboard focus on it.
  function toggleFav(id, root, redraw) {
    const list = state.settings.favs || []; const had = list.includes(id);
    state.settings.favs = had ? list.filter((x) => x !== id) : list.concat(id);
    save(); render(); if (redraw) redraw();
    toast(had ? 'Removed from Favourites' : 'Added to Favourites');
    const again = root.querySelector(`[data-fav="${CSS.escape(id)}"]`); if (again) again.focus({ preventScroll: true });
  }
  const KIND_LABEL = { lifts: 'Lifts', skills: 'Skills', wods: 'Workouts' };
  // Starred movements, whether they are in your lists or still only in the library.
  function favList() {
    return (state.settings.favs || []).map((id) => {
      const kind = id.split(':')[0]; if (!KIND_LABEL[kind]) return null;
      const x = state[kind].find((y) => favId(kind, y) === id);
      if (x) return { id, kind, x, machine: !!x.machine, name: shortName(x), fig: figOf(x), names: [x.name, ...((libItems[kind].find((i) => i.key === x.key) || {}).also || [])] };
      const i = libItems[kind].find((y) => favId(kind, y) === id);
      return i ? { id, kind, lib: i, machine: !!i.machine, name: i.name, fig: figOf(i), names: [i.name, ...(i.also || [])] } : null;
    }).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name));
  }
  // An item in the user's lists; one from the library is added (or put back) first.
  function ownItem(kind, ref, key) {
    if (!key) return state[kind].find((x) => x.id === ref);
    const lib = libItems[kind].find((i) => i.key === key); const old = removedMatch(kind, key, [lib.name, ...lib.also]);
    if (old) return restoreItem(kind, old);
    const item = lib.make(); state[kind].push(item); return item;
  }
  // The usual logging screen for any kind of exercise.
  function logItem(kind, x) { if (kind === 'lifts') sessionSheet(x.id, null); else if (kind === 'skills') repsSheet(x.id, null); else resultSheet(x.id, null); }
  // Adds to today's plan, or to a routine when one is given.
  function addToPlan(kind, ref, key, routine) {
    ref = ownItem(kind, ref, key).id;
    if (routine && routine.day) dayPlan(routine.day).items.push({ id: uid(), kind, ref, sets: null, reps: null, movement: '', my: '', logged: '' });
    else if (routine) routine.items.push(newRoutineItem(kind, state[kind].find((x) => x.id === ref)));
    else planToday().items.push({ id: uid(), kind, ref, sets: null, reps: null, movement: '', my: '', logged: '' });
    save(); render(); toast(`Added ${esc(shortName(state[kind].find((x) => x.id === ref)))}`);
  }
  function renderFavs() {
    const list = favList(); const closed = !!state.settings.favsClosed;
    const chosen = new Set(planToday().items.map((x) => x.ref));
    return `<section class="card dash-card fav-card" aria-labelledby="fav-t"><div class="dash-head ms-head"><div><h2 id="fav-t">★ Favourites</h2><p>${list.length ? `${list.length} saved · tap to add to today` : 'Nothing saved yet'}</p></div><button type="button" class="icon-btn ms-toggle" data-act="toggle-favs" aria-label="${closed ? 'Show' : 'Hide'} favourites" aria-expanded="${!closed}" aria-controls="fav-body">${I.chev}</button></div>
      <div id="fav-body" ${closed ? 'hidden' : ''}>${list.length ? `<ul class="fav-grid prog-list" data-hold="favs">${list.map((f) => {
        const added = !!f.x && chosen.has(f.x.id);
        return `<li class="prog-item" data-prog="${esc(f.id)}"><button type="button" class="prog-del" data-act="fav-remove" data-id="${esc(f.id)}" tabindex="-1" aria-hidden="true"><span>Remove</span></button><button type="button" class="prog-row fav-add" data-act="fav-add" data-id="${esc(f.id)}" aria-disabled="${added}" aria-keyshortcuts="Delete" aria-label="${added ? `${esc(f.name)} is in today’s plan` : `Add ${esc(f.name)} to today`}"><img src="${f.fig}" alt="" width="44" height="44"><b>${esc(f.name)}</b><small>${added ? `${I.check} Added` : `${I.plus} Add`}</small></button></li>`;
      }).join('')}</ul><p class="hint-line prog-hint">Swipe left to remove.</p>` : '<p class="hint-line">Tap the star on any exercise to keep it here.</p>'}</div>
    </section>`;
  }
  // Description, muscle map and how-to for one movement in the "Add a movement" list.
  function aboutHTML(kind, x, it, bare) {
    const own = GUIDE.muscles(x.key || (it && it.key));
    const howto = (title, body) => `<section class="howto" aria-label="${title}"><div class="howto-head"><h3>${title}</h3></div><div class="howto-body">${body}</div></section>`;
    const map = (g) => `<section class="howto mm" aria-label="Muscles used"><div class="howto-head"><h3>Muscles used</h3></div>${g.primary.length || g.secondary.length
      ? `${muscleMapSVG(g)}<dl class="mm-key"><div><dt><i class="k1"></i>Primary</dt><dd>${esc(muscleNames(g.primary) || 'None')}</dd></div><div><dt><i class="k2"></i>Secondary</dt><dd>${esc(muscleNames(g.secondary) || 'None')}</dd></div></dl>`
      : '<p class="howto-empty">No muscles listed yet.</p>'}</section>`;
    const notes = (t) => (t ? formatHowTo(t) : '<p class="howto-empty">No technique notes yet.</p>');
    let about; let body;
    if (kind === 'lifts') {
      const g = liftGuide(x);
      about = GUIDE.about(x.key) || (it ? it.info() : '') || x.notes;
      body = `${map(g)}${howto('How to do it', notes(g.howTo))}`;
    } else if (kind === 'skills' && isBodySkill(x)) {
      about = x.description;
      body = `${map(own)}${howto('How to do it', notes(exerciseHowTo(x)))}`;
    } else if (kind === 'skills') {
      const texts = new Set(x.stages.map((s) => s.howTo).filter(Boolean)); const one = texts.size === 1 ? [...texts][0] : '';
      const clip = x.stages.map((s) => demoOf(x, s)).find(Boolean);
      const label = (s) => `<span class="stage-text"><b>${esc(s.name)}</b>${s.criterion ? `<span>${esc(s.criterion)}</span>` : ''}</span>`;
      about = x.description;
      body = `${one && clip && !bare ? demoHTML(clip) : ''}${map(own)}${one || !texts.size ? howto('How to do it', notes(one)) : `<h3 class="sheet-sub">How to do it</h3><p class="hint-line">Tap a stage for its how-to.</p>
        <ol class="lib-stages">${x.stages.map((s) => `<li>${s.howTo || demoOf(x, s) ? `<details data-demo="${demoOf(x, s) || ''}"><summary class="lib-stage">${label(s)}</summary><div class="lib-demo"></div><div class="howto-body">${formatHowTo(s.howTo)}</div></details>` : `<div class="lib-stage">${label(s)}</div>`}</li>`).join('')}</ol>`}`;
    } else {
      about = x.rxKg && x.rxKg.length ? `Rx ${rxText(x)}` : 'Benchmark workout';
      body = `${map(own)}${howto('How to do it', `${x.workout ? x.workout.split('\n').map((l) => `<p>${esc(l)}</p>`).join('') : '<p class="howto-empty">No workout written yet.</p>'}`)}`;
    }
    // rxText already returns safe HTML.
    if (bare) return `${about ? `<p class="muted how-about">${kind === 'wods' ? about : esc(about)}</p>` : ''}${body}`;
    return `${infoHero(x, `<h2 tabindex="-1">${esc(shortName(x))}</h2><p>${kind === 'wods' ? about : esc(about || '')}</p>`)}${body}`;
  }
  // The How-to pop-up behind every exercise list: clip or moving picture where there is one, muscles and technique.
  function howSheet(kind, x) {
    const clip = kind === 'skills' ? x.stages.map((s) => demoOf(x, s)).find(Boolean) : '';
    const moving = MOVING.includes(x.key) && !reducedMotion();
    openSheet(`<div class="sheet-head"><h2 id="sheetTitle">${esc(shortName(x))}</h2><button type="button" class="icon-btn how-done" data-x="close" aria-label="Close">✕</button></div>
      ${clip ? demoHTML(clip) : `<img class="kb-fig" src="${moving ? `./figs/${x.key}_move.webp` : figOf(x)}" alt="">`}${aboutHTML(kind, x, null, true)}`, (root) => {
      root.closest('.sheet').scrollTop = 0; root.querySelector('[data-x=close]').onclick = closeSheet;
      if (clip) mountDemo(root);
      root.querySelectorAll('details').forEach((d) => { d.ontoggle = () => {
        const slot = d.querySelector('.lib-demo'); if (!d.open) { slot.innerHTML = ''; return; }
        root.querySelectorAll('details[open]').forEach((o) => { if (o !== d) o.open = false; });
        if (d.dataset.demo && d.dataset.demo !== clip) { slot.innerHTML = demoHTML(d.dataset.demo); mountDemo(slot); }
      }; });
    });
  }
  // Pick an exercise for today's plan, for a routine, or (toLog) to log it straight away.
  function planAddSheet(routine, toLog) {
    openSheet(`<div class="lib-head"><h2 id="sheetTitle">${toLog ? 'Log an exercise' : routine && routine.day ? `Add to ${dayName(routine.day)}` : routine ? `Add to ${routine.name ? esc(routine.name) : 'your routine'}` : 'Add to today'}</h2><button type="button" class="btn sm ghost" data-x="close">${toLog ? 'Cancel' : 'Done'}</button></div>
      <div class="find find-plan"><label class="field"><span class="sr">Search movements</span><input id="plan-q" type="text" inputmode="search" role="searchbox" placeholder="Search, e.g. bench or Fran" autocomplete="off" spellcheck="false"></label><button type="button" class="find-x" data-find-x aria-label="Clear search"><span aria-hidden="true">✕</span></button></div>
      <div id="plan-hits"></div>
      <div id="plan-page" hidden></div>`, (root) => {
      const q = root.querySelector('#plan-q'); const hits = root.querySelector('#plan-hits');
      const label = KIND_LABEL;
      const tabName = (kind, x) => (x.machine ? 'Machines' : kind === 'skills' && isBodySkill(x) ? SKILL_TABS[tabOfSkill(x)] : label[kind]);
      const draw = () => {
        const words = canon(q.value).split(' ').filter(Boolean);
        const chosen = new Set(toLog ? [] : (routine || planToday()).items.map((x) => x.ref));
        const favs = new Set(state.settings.favs || []);
        const row = (name, fig, sub, attrs, added, fav) => `<li class="lib-row"><span class="lib-info"><img src="${fig}" alt="" width="40" height="40" loading="lazy"><span class="lib-main"><b>${esc(name)}</b><span>${sub}</span></span></span>
          ${favBtn(fav, name)}
          <button type="button" class="btn sm ghost" data-about ${attrs} aria-label="Info about ${esc(name)}">Info</button>
          <button type="button" class="btn sm" ${attrs} ${added ? 'disabled' : ''} aria-label="${toLog ? 'Log' : 'Add'} ${esc(name)}">${toLog ? 'Log' : added ? `${I.check} Added` : `${I.plus} Add`}</button></li>`;
        const match = (names) => words.every((w) => ` ${canon(names.join(' '))}`.includes(` ${w}`));
        const group = (title, rows) => (rows.length ? `<h3 class="sheet-sub lib-g">${title}</h3><ul class="lib-list">${rows.join('')}</ul>` : '');
        // Favourites first, then your own items, then anything else from the built-in library.
        const also = (kind, x) => [x.name, ...((libItems[kind].find((i) => i.key === x.key) || {}).also || [])];
        const ownRow = (kind, x, sub) => row(shortName(x), figOf(x), sub, `data-kind="${kind}" data-ref="${x.id}"`, chosen.has(x.id), favId(kind, x));
        const libRow = (kind, i) => row(i.name, figOf(i), tabName(kind, i), `data-kind="${kind}" data-key="${i.key}"`, false, favId(kind, i));
        const starred = favList().filter((f) => match(f.names))
          .map((f) => (f.x ? ownRow(f.kind, f.x, tabName(f.kind, f.x)) : libRow(f.kind, f.lib)));
        // To log something: the movements trained most recently come first.
        const recent = toLog && !words.length ? ['skills', 'lifts', 'wods'].flatMap((kind) => state[kind].map((x) => ({ kind, x, d: lastTrained(kind, x) }))).filter((c) => c.d).sort((a, b) => (a.d < b.d ? 1 : a.d > b.d ? -1 : 0)).slice(0, 6) : [];
        const recentIds = new Set(recent.map((c) => c.x.id));
        const named = (x) => (words.length && canon(shortName(x)).startsWith(words.join(' ')) ? 1 : 0); // typed the name itself
        const top = group('Recent', recent.map((c) => ownRow(c.kind, c.x, `Last done ${relDays(c.d)}`))) + group('★ Favourites', starred);
        const mine = [['lifts', 'Lifts'], ['machines', 'Machines'], ['skills', 'Skills'], ['bodyweight', 'Body Exercises'], ['stretches', 'Stretches'], ['pilates', 'Pilates Studio'], ['wods', 'Workouts']].map(([g, title]) => { const kind = g === 'machines' ? 'lifts' : g === 'bodyweight' || g === 'stretches' || g === 'pilates' ? 'skills' : g; const own = state[kind]
          .filter((x) => !!x.machine === (g === 'machines') && (kind !== 'skills' || tabOfSkill(x) === g) && !favs.has(favId(kind, x)) && !recentIds.has(x.id) && match(also(kind, x)))
          .sort((a, b) => named(b) - named(a) || (b[PLAN_LOG[kind]].length > 0) - (a[PLAN_LOG[kind]].length > 0) || shortName(a).localeCompare(shortName(b)));
          return { hit: own.some(named) ? 1 : 0, html: group(title, own.map((x) => ownRow(kind, x, x[PLAN_LOG[kind]].length ? 'Has history' : 'Not logged yet'))) }; }).sort((a, b) => b.hit - a.hit).map((x) => x.html).join('');
        const lib = words.length ? group('From the library', Object.keys(label).flatMap((kind) => libSearch(kind, q.value)
          .filter((i) => !libOwned(i) && !favs.has(favId(kind, i))).map((i) => libRow(kind, i)))) : '';
        const hint = !favs.size && !words.length ? '<p class="hint-line">Tap a star to keep a movement at the top.</p>' : '';
        hits.innerHTML = top + mine + lib ? hint + top + mine + lib : '<p class="muted">Nothing matches. You can create your own in the Skills, Body Exercises, Lifts or WODs tab.</p>';
      };
      // Info page for one movement, shown in place of the list so the search and scroll position are kept.
      const sheet = $('.sheet'); const page = root.querySelector('#plan-page'); const listParts = [...root.children].filter((el) => el !== page); let listY = 0;
      const openAbout = (btn) => {
        const { kind, ref, key } = btn.dataset;
        const own = ref ? state[kind].find((x) => x.id === ref) : null; const it = libItems[kind].find((i) => i.key === (own ? own.key : key));
        const x = own || it.make(); listY = sheet.scrollTop;
        page.innerHTML = `<button type="button" class="back-btn sheet-back" data-x="about-back">${I.chev}<span>Back</span></button>${aboutHTML(kind, x, it)}`;
        listParts.forEach((el) => { el.hidden = true; }); page.hidden = false; sheet.scrollTop = 0;
        page.aboutId = btn.getAttribute('aria-label');
        mountDemo(page);
        page.querySelectorAll('details').forEach((d) => { d.ontoggle = () => {
          const slot = d.querySelector('.lib-demo'); if (!d.open) { slot.innerHTML = ''; return; }
          page.querySelectorAll('details[open]').forEach((o) => { if (o !== d) o.open = false; });
          if (d.dataset.demo) { slot.innerHTML = demoHTML(d.dataset.demo); mountDemo(slot); }
        }; });
        page.querySelector('h2').focus({ preventScroll: true });
      };
      const closeAbout = () => {
        page.hidden = true; page.innerHTML = ''; listParts.forEach((el) => { el.hidden = false; }); sheet.scrollTop = listY;
        const again = [...hits.querySelectorAll('[data-about]')].find((el) => el.getAttribute('aria-label') === page.aboutId); if (again) again.focus({ preventScroll: true });
      };
      root.onclick = (e) => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.x === 'close') { closeSheet(); return; }
        if (b.dataset.x === 'about-back') { closeAbout(); return; }
        if (b.closest('#plan-page')) return; // buttons on the Info page handle themselves
        if ('about' in b.dataset) { openAbout(b); return; }
        const { fav } = b.dataset;
        if (fav) {
          toggleFav(fav, hits, draw);
          return;
        }
        const { kind, key, ref } = b.dataset;
        if (!kind) return;
        if (toLog) { const x = ownItem(kind, ref, key); if (key) { save(); render(); toast(`${esc(shortName(x))} added to your list`); } closeSheet(); logItem(kind, x); return; }
        addToPlan(kind, ref, key, routine); draw();
      };
      q.oninput = draw;
      draw();
    });
  }

  /* ---------- Routines: saved workouts that load into Plan Today ---------- */
  // A name is optional and can come last; until then the routine shows as "Untitled routine".
  const rtName = (r) => r.name || 'Untitled routine';
  const findRoutine = (id) => state.routines.find((r) => r.id === id);
  // sets/reps null = Plan Today suggests them.
  function routineSummary(it) {
    if (it.kind === 'wods') return 'Workout';
    const bits = [it.sets && it.reps ? `${it.sets} × ${it.reps}` : it.sets ? `${it.sets} set${it.sets === 1 ? '' : 's'}, suggested reps` : it.reps ? `${it.reps} rep${it.reps === 1 ? '' : 's'}` : 'Suggested target'];
    const unit = it.kind === 'skills' && it.reps ? unitOf(it.movement || (((planFind(it) || {}).movements) || [])[0]) : '';
    if (unit) bits[0] = `${it.sets > 1 ? `${it.sets} × ` : ''}${it.reps} ${it.reps === 1 ? unit.replace(/s$/, '') : unit}`;
    if (it.secs) bits[0] = `${it.sets > 1 ? `${it.sets} × ` : ''}${it.secs} seconds`;
    if (it.movement) bits.unshift(it.movement);
    if (it.build) bits.push('build up');
    if (it.every) bits.push(`every ${clock(it.every)}`);
    if (it.rest) bits.push(`rest ${clock(it.rest)}`);
    return bits.join(' · ');
  }
  const routineName = (it) => { const x = planFind(it) || state.removed[it.kind].find((y) => y.id === it.ref); return x ? shortName(x) : it.name || 'Deleted exercise'; };
  const exCount = (n) => `${n} exercise${n === 1 ? '' : 's'}`;
  function renderRoutinesPage() {
    const r = findRoutine(ui.detail.routines);
    if (r) return renderRoutine(r);
    // Drop new routines that were left with nothing in them.
    if (state.routines.some((x) => !x.name && !x.note && !x.items.length)) { state.routines = state.routines.filter((x) => x.name || x.note || x.items.length); save(); }
    const tabs = `<div class="seg page-gear rt-tabs" role="group" aria-label="Routines">${[['mine', 'My Routines'], ['rec', 'Recommended'], ['kb', 'Kettlebell'], ['stretch', 'Stretches'], ['pilates', 'Pilates Studio'], ['travel', 'Travel Buddy']].map(([k, l]) => `<button type="button" data-act="rtab" data-rtab="${k}" class="${ui.rtab === k ? 'on' : ''}" aria-pressed="${ui.rtab === k}">${navIcon(`rt-${k}`)}<span>${l}</span></button>`).join('')}</div>`;
    if (ui.rtab === 'rec') return tabs + renderRecommended();
    if (ui.rtab === 'kb') return tabs + renderKettlebells();
    if (ui.rtab === 'stretch') return tabs + renderStretchRoutines();
    if (ui.rtab === 'pilates') return tabs + renderPilatesSessions();
    if (ui.rtab === 'travel') return tabs + renderTravel();
    const list = state.routines;
    return `${tabs}<div class="section-head"><div><h1 class="sr">My Routines</h1><p class="page-sub">${list.length ? `${list.length} saved · tap one to change it` : 'Your own workouts, ready to start'}</p></div>
        ${list.length ? `<button type="button" class="btn sm" data-act="routine-new">${I.plus} Routine</button>` : ''}</div>
      ${list.length ? `<ul class="rt-list">${list.map((x) => `<li class="card rt-card">
        <button type="button" class="rt-open" data-act="routine-open" data-id="${x.id}"><b>${esc(rtName(x))}</b>
          <small>${exCount(x.items.length)}${x.lastStarted ? ` · last started ${esc(relDays(x.lastStarted))}` : ''}</small>
          </button>
        ${topActs('routine-start', isGuided(x) ? 'routine-plan' : '', `data-id="${x.id}"`, rtName(x), !x.items.some(planFind))}
        ${x.items.length ? `<button type="button" class="rt-open rt-more" data-act="routine-open" data-id="${x.id}" aria-label="Open ${esc(rtName(x))}"><span class="rt-figs">${x.items.slice(0, 6).map((it) => `<img src="${figOf(planFind(it) || {})}" alt="" width="38" height="38">`).join('')}${x.items.length > 6 ? `<em>+${x.items.length - 6}</em>` : ''}</span><span class="rt-names">${esc(x.items.map(routineName).join(', '))}</span></button>` : ''}</li>`).join('')}</ul>`
      : `<div class="card empty">Build a workout from any of your skills, exercises, lifts, machines or WODs. Tap Start to go through it, or + Plan Today to keep it for later.
        <button type="button" class="btn primary block rt-first" data-act="routine-new">${I.plus} Create a routine</button></div>
        <p class="footnote">You can also save a day you liked from Plan Today.</p>`}`;
  }
  function renderRoutine(r) {
    const n = r.items.length;
    return `<div class="back-row"><button type="button" class="back-btn" data-act="overview">${I.chev}<span>My Routines</span></button></div>
      <div class="section-head"><div><h1 class="page-title">${r.name ? esc(r.name) : 'New routine'}</h1><p class="page-sub">${exCount(n)}${r.lastStarted ? ` · last started ${esc(relDays(r.lastStarted))}` : ''}</p></div>
        <button type="button" class="btn sm" data-act="routine-edit" data-id="${r.id}">Settings</button></div>
      ${r.note ? `<p class="lift-notes rt-note">${I.note}<span>${esc(r.note)}</span></p>` : ''}
      ${topActs('routine-start', isGuided(r) ? 'routine-plan' : '', `data-id="${r.id}"`, rtName(r), !r.items.some(planFind))}
      ${n ? `<ol class="rt-items prog-list" data-hold="routine">${r.items.map((it) => { const x = planFind(it); const name = routineName(it); return `<li class="prog-item ${x ? '' : 'gone'}" data-prog="${it.id}"><button type="button" class="prog-del" data-act="routine-remove" data-id="${it.id}" tabindex="-1" aria-hidden="true"><span>Remove</span></button>
        <button type="button" class="prog-row rt-item" aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown Delete" data-act="routine-item" data-id="${it.id}" aria-label="Change ${esc(name)}"><img src="${figOf(x || {})}" alt="" width="44" height="44"><span><b>${esc(name)}</b><small>${x ? esc(routineSummary(it)) : 'Not in your lists, so it will be skipped'}</small></span></button></li>`; }).join('')}</ol><p class="hint-line prog-hint rt-hint">Hold to move. Swipe left to remove.</p>` : '<div class="card empty plan-empty">Nothing here yet. Add your first exercise.</div>'}
      <button type="button" class="btn block" data-act="routine-add" data-id="${r.id}">${I.plus} Add an exercise</button>
      ${n && !r.name ? `<div class="card rt-namer"><label class="field"><span>Name this routine (optional)</span><input id="rt-inline" data-id="${r.id}" maxlength="60" placeholder="e.g. Upper body day" autocomplete="off" enterkeyhint="done"></label>
        <button type="button" class="btn primary block" data-act="routine-name">Save name</button></div>` : ''}
      ${n ? '<p class="footnote">Tap an exercise to set its sets, reps and rest. Leave them blank and Plan Today suggests a target from your log.</p>' : ''}`;
  }
  // Keep the name as it is typed, so tapping Start or going back never loses it.
  document.addEventListener('input', (e) => { if (e.target.id === 'rt-inline') { const x = findRoutine(e.target.dataset.id); if (x) { x.name = e.target.value.trim(); save(); } } });
  document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'rt-inline') { e.preventDefault(); $('[data-act="routine-name"]').click(); } });
  const newRoutineItem = (kind, x, over) => Object.assign({ id: uid(), kind, ref: x.id, name: shortName(x), sets: null, reps: null, movement: '', build: false, every: 0, rest: 0 }, over);
  // Name and note; also used to save today's plan (items given).
  function routineSheet(id, items) {
    const r = id ? findRoutine(id) : null;
    openSheet(`<h2 id="sheetTitle">${r ? 'Routine settings' : 'Save as a routine'}</h2>
      ${!r ? `<p class="muted">${exCount(items.length)} from today’s plan</p>` : ''}
      <label class="field" style="margin-top:12px"><span>Name (optional)</span><input id="rt-name" maxlength="60" value="${esc(r ? r.name : '')}" placeholder="e.g. Upper body day" autocomplete="off"></label>
      <label class="field"><span>Note (optional)</span><input id="rt-note" value="${esc(r ? r.note : '')}" placeholder="e.g. 45 minutes, home gym" autocomplete="off"></label>
      <div class="sheet-actions"><button type="button" class="btn" data-x="cancel">Cancel</button><button type="button" class="btn primary" data-x="save" ${r ? 'data-edit' : ''}>Save</button></div>
      ${r ? `<div class="divider"></div><button type="button" class="btn block rt-copy" data-x="copy">Make a copy</button>
        <button type="button" class="btn danger block" data-x="delete">${I.trash} Delete routine</button>` : ''}`, (root) => {
      const name = root.querySelector('#rt-name');
      const open = (x) => { ui.detail.routines = x.id; state.settings.view = 'routines'; save(); closeSheet(); render(); window.scrollTo(0, 0); };
      root.querySelector('[data-x=cancel]').onclick = closeSheet;
      root.querySelector('[data-x=save]').onclick = () => {
        const n = name.value.trim();
        const note = root.querySelector('#rt-note').value.trim();
        if (r) { r.name = n; r.note = note; save(); closeSheet(); render(); return; }
        const x = { id: uid(), name: n, note, lastStarted: '', items };
        state.routines.push(x); open(x); toast('Routine saved');
      };
      if (r) {
        root.querySelector('[data-x=copy]').onclick = () => {
          const names = state.routines.map((y) => y.name); let n = `${rtName(r)} copy`; for (let i = 2; names.includes(n); i += 1) n = `${rtName(r)} copy ${i}`;
          const x = Object.assign(JSON.parse(JSON.stringify(r)), { id: uid(), name: n, lastStarted: '' }); x.items.forEach((it) => { it.id = uid(); });
          state.routines.splice(state.routines.indexOf(r) + 1, 0, x); open(x); toast('Copied');
        };
        root.querySelector('[data-x=delete]').onclick = () => confirmSheet({ title: 'Delete this routine?', body: `“${esc(rtName(r))}” will be deleted. Your exercises and their history stay.`, confirmLabel: 'Delete', danger: true, onConfirm: () => {
          const i = state.routines.indexOf(r); state.routines.splice(i, 1); ui.detail.routines = null; save(); render(); window.scrollTo(0, 0);
          toast('Routine deleted', () => { state.routines.splice(i, 0, r); save(); render(); });
        } });
      } else setTimeout(() => name.focus(), 50);
    });
  }
  function routineItemSheet(r, it) {
    const x = planFind(it); const old = !x && state.removed[it.kind].find((y) => y.id === it.ref);
    const num = (id, label, v) => `<label class="field"><span>${label}</span><input id="${id}" type="number" inputmode="numeric" min="1" max="999" step="1" value="${v || ''}" placeholder="Suggested"></label>`;
    const time = (id, label, list, v) => `<label class="field"><span>${label}</span><select id="${id}"><option value="0">Off</option>${[...new Set(list.concat(v || []))].sort((a, b) => a - b).map((n) => `<option value="${n}" ${n === v ? 'selected' : ''}>${clock(n)}</option>`).join('')}</select></label>`;
    const moves = x && it.kind === 'skills' ? [...new Set(skillMovements(x).concat(it.movement || []))] : [];
    openSheet(`<h2 id="sheetTitle">${esc(routineName(it))}</h2>
      ${x ? '<button type="button" class="btn sm block plan-how" data-x="how">How to do it</button>' : ''}
      ${!x ? `<p class="muted">This isn’t in your lists now, so it’s skipped when you start the routine.</p>${old ? '<button type="button" class="btn block" data-x="restore">Add it back to my lists</button>' : ''}`
      : it.kind === 'wods' ? `<p class="wod-desc">${esc(x.workout || 'No description yet.')}</p>`
      : `${moves.length > 1 ? `<label class="field"><span>Movement</span><select id="ri-mov"><option value="">Last one I logged</option>${moves.map((m) => `<option ${m === it.movement ? 'selected' : ''}>${esc(m)}</option>`).join('')}</select></label>` : ''}
        <div class="row">${num('ri-sets', 'Sets', it.sets)}${num('ri-reps', it.secs ? 'Seconds' : 'Reps', it.secs || it.reps)}</div>
        ${it.kind === 'lifts' ? `<label class="field"><span>Weights</span><select id="ri-build"><option value="">Same every set</option><option value="1" ${it.build ? 'selected' : ''}>Build up</option></select></label>` : ''}
        <div class="row">${time('ri-every', 'Interval: every', INTERVALS, it.every)}${time('ri-rest', 'Rest timer', RESTS, it.rest)}</div>
        <p class="hint-line">Use an interval or a rest timer, not both.${it.kind === 'lifts' ? ' Plan Today suggests the weight from your log.' : ''}</p>`}
      <div class="sheet-actions"><button type="button" class="btn" data-x="cancel">${x && it.kind !== 'wods' ? 'Cancel' : 'Close'}</button>${x && it.kind !== 'wods' ? '<button type="button" class="btn primary" data-x="save" data-edit>Save</button>' : ''}</div>
      <div class="divider"></div><button type="button" class="btn danger block" data-x="remove">${I.trash} Remove from routine</button>`, (root) => {
      const q = (s) => root.querySelector(s);
      q('[data-x=cancel]').onclick = closeSheet;
      if (q('[data-x=how]')) q('[data-x=how]').onclick = () => howSheet(it.kind, x);
      if (q('[data-x=restore]')) q('[data-x=restore]').onclick = () => { restoreItem(it.kind, old); save(); closeSheet(); render(); toast(`Added ${esc(shortName(old))} back`); };
      if (q('#ri-every')) {
        q('#ri-every').onchange = () => { if (q('#ri-every').value !== '0') q('#ri-rest').value = '0'; };
        q('#ri-rest').onchange = () => { if (q('#ri-rest').value !== '0') q('#ri-every').value = '0'; };
        q('[data-x=save]').onclick = () => {
          const n = (s, max) => Math.min(max, Math.max(0, Math.round(Number(q(s).value) || 0))) || null;
          Object.assign(it, { sets: n('#ri-sets', 20), reps: n('#ri-reps', 999), every: Number(q('#ri-every').value), rest: Number(q('#ri-rest').value), build: !!(q('#ri-build') && q('#ri-build').value), movement: q('#ri-mov') ? q('#ri-mov').value : it.movement });
          if (it.secs) { it.secs = Math.min(900, it.reps || it.secs); it.reps = null; }
          save(); closeSheet(); render();
        };
      }
      q('[data-x=remove]').onclick = () => {
        const i = r.items.indexOf(it); r.items.splice(i, 1); save(); closeSheet(); render();
        toast('Removed from routine', () => { r.items.splice(i, 0, it); save(); render(); });
      };
    });
  }
  /* ---------- Recommended: workouts picked by fixed rules from the log (offline, nothing is sent anywhere) ---------- */
  const PATTERNS = { pull: 'pulling', push: 'pressing', squat: 'squats and legs', hinge: 'hinges and hips', core: 'core', cond: 'conditioning' };
  const GROUP_PATTERN = { Pulling: 'pull', Rows: 'pull', 'Back machines': 'pull', Pressing: 'push', Presses: 'push', 'Chest machines': 'push', 'Shoulder machines': 'push', Legs: 'squat', Squats: 'squat', 'Leg machines': 'squat', 'Smith machine': 'squat', 'Deadlifts and hinges': 'hinge', 'Olympic lifts and complexes': 'hinge', 'Dumbbell and kettlebell': 'hinge', Core: 'core', 'Core machines': 'core', 'Jumping and conditioning': 'cond', 'Cardio machines': 'cond' };
  // Exceptions to the library group. '' = a small isolation exercise, never picked.
  const KEY_PATTERN = { kbrlunge: 'squat', kbsquat1: 'squat', kbpushpress: 'push', kbfloorpress: 'push', kbhighpull: 'pull', kbgorilla: 'pull', glutebridge: 'hinge', nordic: 'hinge', mlegcurl: 'hinge', mlyingcurl: 'hinge', mkickback: 'hinge', mbackext: 'hinge', backext: 'hinge', superman: 'hinge', thruster: 'squat', cluster: 'squat', dbthruster: 'squat', msmithbench: 'push', shouldertap: 'core', mountainclimber: 'cond', curl: '', dbcurl: '', mcurl: '', mpreacher: '', mcablecurl: '', mpushdown: '', calfraise: '', mcalf: '', mabduct: '', madduct: '', mlateral: '', tgu: 'core' };
  // Good first picks when nothing in a group has been logged yet.
  const FIRST_PICKS = ['ringrow', 'scappullup', 'mpulldown', 'mrow', 'pushup', 'mchest', 'bench', 'ohp', 'airsquat', 'lunge', 'squat', 'goblet', 'glutebridge', 'superman', 'deadlift', 'plank', 'deadbug', 'hollow', 'situp', 'jumpingjack', 'highknees', 'mountainclimber', 'boxjump', 'su', 'pullup', 'du', 't2b'];
  const NAME_PATTERN = [['pull', /pull-?\s?up|chin-?\s?up|muscle-?\s?up|\brows?\b(?! \()|pulldown|rope climb/i], ['push', /push-?\s?up|press|\bdips?\b|handstand|jerk/i], ['squat', /squat|lunge|thruster|wall-?\s?ball|pistol|step-?\s?up/i], ['hinge', /deadlift|clean|snatch|swing|hip thrust|good ?morning/i], ['core', /sit-?\s?up|toes-to|plank|hollow|crunch|\bv-?up/i], ['cond', /\brun|burpee|double-under|jump|-meter row|\bbike|\bski/i]];
  function patternOf(kind, x) {
    if (kind === 'skills' && isStretch(x)) return ''; // stretches are never recommended as training
    if (x.key in KEY_PATTERN) return KEY_PATTERN[x.key];
    const lib = x.key && libItems[kind].find((i) => i.key === x.key);
    return (lib && GROUP_PATTERN[lib.group]) || (NAME_PATTERN.find(([, re]) => re.test(x.name)) || [''])[0];
  }
  const latest = (dates) => dates.filter(Boolean).reduce((a, d) => (d.slice(0, 10) > a ? d.slice(0, 10) : a), '');
  function lastTrained(kind, x) {
    if (kind !== 'skills') return latest(x[PLAN_LOG[kind]].map((e) => e.date));
    return latest([...x.bestReps.map((r) => r.date), ...x.stages.filter((s) => s.done).map((s) => s.completedAt), ...(x.practiceLog || []).map((d) => (typeof d === 'string' ? d : d && d.date))]);
  }
  const lastFeel = (kind, x) => { const e = x[PLAN_LOG[kind]].slice().sort((a, b) => a.date.localeCompare(b.date)).pop(); return e ? e.feel : ''; };
  // Days since each kind of movement was logged; benchmark workouts count for the movements they contain.
  function patternDays() {
    const last = Object.fromEntries(Object.keys(PATTERNS).map((k) => [k, '']));
    const add = (k, d) => { if (k && d > last[k]) last[k] = d; };
    ['skills', 'lifts'].forEach((kind) => state[kind].concat(state.removed[kind]).forEach((x) => add(patternOf(kind, x), lastTrained(kind, x))));
    state.wods.concat(state.removed.wods).forEach((w) => { const d = lastTrained('wods', w); if (!d) return; add('cond', d); NAME_PATTERN.forEach(([k, re]) => { if (re.test(w.workout)) add(k, d); }); });
    return Object.fromEntries(Object.entries(last).map(([k, d]) => [k, d ? Math.max(0, daysBetween(d, todayISO())) : null]));
  }
  // Every exercise in the lists, best first. `extra` = not logged, started, starred or a sensible first pick:
  // never picked by itself, only offered by Swap after the better choices.
  function recPool() {
    const favs = new Set(state.settings.favs || []); const pool = [];
    ['skills', 'lifts'].forEach((kind) => state[kind].forEach((x, i) => {
      const pattern = patternOf(kind, x); if (!pattern) return;
      const last = lastTrained(kind, x); const days = last ? Math.max(0, daysBetween(last, todayISO())) : null;
      const fav = favs.has(favId(kind, x)); const first = FIRST_PICKS.indexOf(x.key); const done = kind === 'skills' ? progressOf(x).done : 0;
      const extra = days === null && !fav && !done && first < 0;
      const feel = lastFeel(kind, x); const n = x[PLAN_LOG[kind]].length;
      let score = (days === null ? 0 : 2 + Math.min(days, 28) / 7) + Math.min(n, 4) * 0.5 + (fav ? 2 : 0) + (done ? 1 : 0) - (first < 0 ? 0 : first / 100) - i / 10000;
      if (days !== null && days <= 1) score -= 8;
      if (feel === 'hard' && days <= 3) score -= 4;
      if (feel === 'easy') score += 1;
      pool.push({ kind, x, pattern, days, fav, feel, score, extra, stage: kind === 'skills' && !isBodySkill(x) ? nextStage(x) : null });
    }));
    return pool.sort((a, b) => a.extra - b.extra || b.score - a.score);
  }
  const agoTxt = (n) => (n === 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`);
  function recWhy(c, wantStage) {
    const bits = [];
    if (wantStage && c.stage) bits.push(`Next stage: ${c.stage.name}`);
    bits.push(c.days === null ? 'Not logged yet' : `Last done ${agoTxt(c.days)}`);
    if (c.feel === 'easy') bits.push('felt easy'); else if (c.feel === 'hard') bits.push('felt hard');
    if (c.fav) bits.push('a favourite');
    return bits.join(' · ');
  }
  // Each workout is a list of slots: [who can be picked, who else Swap may offer when there are few of those].
  // ui.recSwap remembers the exercise chosen for a slot; swapping one never changes the others.
  // "What you're due for" can look at body regions, single muscle zones, or exercises.
  const DUE_BY = [['regions', 'Body Regions'], ['zones', 'Muscles'], ['exercises', 'Exercises']];
  const dueBy = () => (DUE_BY.some(([k]) => k === state.settings.dueBy) ? state.settings.dueBy : 'regions');
  const REGIONS = [['Upper body', ['chest', 'shoulders', 'reardelts', 'biceps', 'triceps', 'forearms', 'traps', 'upperback', 'lats']], ['Lower body', ['quads', 'glutes', 'hamstrings', 'adductors', 'calves']], ['Core', ['abs', 'obliques', 'lowerback']]];
  // Zones in the order they are offered when equally overdue, each with sensible exercises to start with.
  const ZONE_FIRST = { quads: ['airsquat', 'squat', 'goblet'], lats: ['ringrow', 'mpulldown', 'pullup'], chest: ['pushup', 'bench', 'mchest'], glutes: ['glutebridge', 'hipthrust'], abs: ['situp', 'plank', 'hollow'], shoulders: ['ohp', 'dbohp', 'pikepu'], hamstrings: ['rdl', 'mlegcurl', 'nordic'], upperback: ['ringrow', 'mrow', 'dbrow'], calves: ['calfraise', 'mcalf', 'su'], biceps: ['dbcurl', 'curl', 'chinup'], triceps: ['diamondpu', 'boxdip', 'mpushdown'], lowerback: ['superman', 'backext'], obliques: ['sideplank', 'russiantwist'], forearms: ['deadhang'], reardelts: ['ringrow'], traps: ['scappullup'], adductors: ['cossack', 'madduct'] };
  const primaryOf = (kind, x) => (kind === 'lifts' ? liftGuide(x).primary : GUIDE.muscles(x.key).primary) || [];
  // Days since each muscle zone was a main target of something you logged (null = never).
  function zoneDays() {
    const last = {};
    ['skills', 'lifts', 'wods'].forEach((kind) => state[kind].concat(state.removed[kind]).forEach((x) => {
      if (kind === 'skills' && isStretch(x)) return;
      const d = lastTrained(kind, x); if (d) primaryOf(kind, x).forEach((m) => { if (!last[m] || d > last[m]) last[m] = d; });
    }));
    return Object.fromEntries(Object.keys(ZONE_FIRST).map((m) => [m, last[m] ? Math.max(0, daysBetween(last[m], todayISO())) : null]));
  }
  // Like recPool, but keeps small single-muscle exercises such as curls.
  function duePool() {
    const favs = new Set(state.settings.favs || []); const pool = [];
    ['skills', 'lifts'].forEach((kind) => state[kind].forEach((x) => {
      if (kind === 'skills' && isStretch(x)) return;
      const last = lastTrained(kind, x); const days = last ? Math.max(0, daysBetween(last, todayISO())) : null;
      pool.push({ kind, x, days, fav: favs.has(favId(kind, x)), feel: lastFeel(kind, x), muscles: primaryOf(kind, x) });
    }));
    return pool;
  }
  function dueSlots(rec) {
    const by = dueBy(); const all = duePool(); const age = (n) => (n === null ? 999 : n);
    if (by === 'exercises') {
      // Your logged exercises, longest ago first; common starting exercises fill any gap.
      const logged = all.filter((c) => c.days !== null).sort((a, b) => b.days - a.days);
      const starters = ['squat', 'bench', 'deadlift', 'ringrow', 'dbcurl', 'ohp', 'pushup', 'airsquat'].map((k) => all.find((c) => c.days === null && c.x.key === k)).filter(Boolean);
      const from = logged.concat(starters.map((c) => ({ ...c, why: 'New to try' })));
      return { from, slots: from.slice(0, 4).map(() => [() => true]), why: logged.length ? 'The exercises you have gone longest without.' : 'Nothing logged yet, so these are all new to try.' };
    }
    // Used or starred exercises lead, then the suggested starting ones. Unused machines come last.
    const rank = (c, zones) => {
      const used = c.days !== null || c.fav; const first = Math.min(...zones.map((z) => { const i = ZONE_FIRST[z].indexOf(c.x.key); return i < 0 ? 99 : i; }));
      const main = rec.findIndex((r) => r.x.id === c.x.id);
      if (c.days !== null && c.days <= 1) return 2900; // done today or yesterday: offer something else first
      return used ? (main < 0 ? 500 : main) : first < 99 ? 1000 + first : c.kind === 'lifts' && c.x.machine ? 3000 : main < 0 || rec[main].extra ? 2500 : 2000 + main;
    };
    const z = zoneDays();
    const groups = by === 'zones' ? Object.keys(ZONE_FIRST).map((k) => ({ name: GUIDE.MUSCLES[k].replace(/ \(.*\)/, ''), zones: [k], days: z[k] }))
      : REGIONS.map(([name, zones]) => { const d = zones.map((m) => z[m]).filter((n) => n !== null); return { name, zones, days: d.length ? Math.min(...d) : null }; });
    groups.sort((a, b) => age(b.days) - age(a.days));
    const lists = groups.map((g) => ({ g, list: all.filter((c) => c.muscles.some((m) => g.zones.includes(m))).sort((a, b) => rank(a, g.zones) - rank(b, g.zones)) })).filter((l) => l.list.length);
    const want = by === 'zones' ? lists.slice(0, 4) : lists.concat(lists[0] || []);
    const from = []; const slots = [];
    want.forEach((l) => {
      // One copy of each candidate per group, so the line under it can name the group it was picked for.
      const own = l.list.map((c) => ({ ...c, group: l.g.name, groupDays: l.g.days, why: `${l.g.name} · ${c.days === null ? 'not logged yet' : `last done ${agoTxt(c.days)}`}` }));
      from.push(...own); slots.push([(c) => c.group === l.g.name]);
    });
    const why = by === 'zones' ? `Most overdue: ${want.map((l) => l.g.name).join(', ')}.`
      : groups.map((g) => `${g.name}: ${g.days === null ? 'not logged' : agoTxt(g.days)}`).join(' · ');
    return { from, slots, why };
  }
  function recommended() {
    const pool = recPool(); const days = patternDays();
    const due = (list) => list.slice().sort((a, b) => (days[b] === null ? 999 : days[b]) - (days[a] === null ? 999 : days[a]));
    const build = (id, title, why, slots, over, wantStage, from = pool) => {
      const picks = []; const taken = (c, n) => picks.some((o, i) => i !== n && o && o.x.id === c.x.id);
      slots.forEach(([ok], n) => { picks[n] = from.find((c) => !c.extra && ok(c) && !taken(c, n)) || null; });
      const rings = slots.map(([ok, also, wide]) => { const near = from.filter((c) => ok(c) || (also && also(c))); return near.length > 2 || !wide ? near : near.concat(from.filter((c) => wide(c) && !near.includes(c))); });
      slots.forEach((_, n) => { const c = picks[n] && rings[n].find((o) => o.x.id === ui.recSwap[`${id}:${n}`]); if (c && !taken(c, n)) picks[n] = c; });
      const items = picks.map((c, n) => {
        if (!c) return null;
        const ring = rings[n]; const at = ring.indexOf(c); const next = ring.slice(at + 1).concat(ring.slice(0, at)).find((o) => !taken(o, n));
        return { ...c, slot: n, next: next ? next.x.id : '', why: c.why || recWhy(c, wantStage) };
      }).filter(Boolean);
      return { id, title, why, items, over };
    };
    const least = dueSlots(pool);
    const out = [build('due', 'What you’re due for', least.why, least.slots, { sets: 3, rest: 90 }, false, least.from)];
    // Ordered by when each kind was last lifted. Machines count once they have been used or starred.
    const isLift = (c) => c.kind === 'lifts' && (!c.x.machine || c.days !== null || c.fav);
    const lifted = (p) => Math.min(...pool.filter((c) => isLift(c) && c.pattern === p).map((c) => (c.days === null ? 999 : c.days)));
    const lp = ['squat', 'push', 'hinge', 'pull'].filter((p) => pool.some((c) => isLift(c) && c.pattern === p)).sort((a, b) => lifted(b) - lifted(a)).slice(0, 3);
    out.push(build('strength', 'Strength', 'Lifts and machines, with weights suggested from your log.', lp.map((p) => [(c) => isLift(c) && c.pattern === p, (c) => c.kind === 'lifts' && c.pattern === p, (c) => c.kind === 'lifts']), { rest: 120 }));
    // Skills: the best candidate from three different kinds of movement.
    const isNext = (c) => c.kind === 'skills' && !isBodySkill(c.x) && !!c.stage;
    const sp = [...new Set(pool.filter((c) => isNext(c) && !c.extra).map((c) => c.pattern))].slice(0, 3);
    out.push(build('skills', 'Next skills', 'Skills you’re working on, with the next stage for each.', sp.map((p) => [(c) => isNext(c) && c.pattern === p, null, isNext]), { sets: 3, rest: 90 }, true));
    const noGear = (c) => c.kind === 'skills' && bodyKeys().includes(c.x.key) && !needsGear(c.x);
    out.push(build('none', 'No equipment', 'Works at home or when you travel.', due(['push', 'squat', 'hinge', 'core', 'cond']).map((p) => [(c) => noGear(c) && c.pattern === p, null, noGear]), { sets: 3, rest: 60 }));
    // A benchmark to repeat, once it has been four weeks. Swap goes through the other logged ones, then new ones.
    const wods = state.wods.map((x) => { const last = lastTrained('wods', x); const n = last ? daysBetween(last, todayISO()) : null; const e = rankedResults(x).pop();
      return { kind: 'wods', x, last, extra: n === null || n < 28, why: e ? `${fmtScore(x, e, true)} · last done ${agoTxt(Math.max(0, n))}` : 'Not logged yet' }; })
      .sort((a, b) => a.extra - b.extra || !a.last - !b.last || a.last.localeCompare(b.last));
    const wod = build('wod', 'Benchmark workout', '', [[() => true]], {}, false, wods);
    if (wod.items.length) { wod.why = wod.items[0].last ? 'Repeat it and try to beat your last result.' : 'A new one, to set your first result.'; out.push(wod); }
    return out.filter((r) => r.items.length);
  }
  const recItems = (r) => r.items.map((c) => newRoutineItem(c.kind, c.x, r.over));
  /* ---------- Kettlebells: your bells and ready-made routines (data in kettlebell.js) ---------- */
  const KB = window.NEXTREP_KETTLEBELL;
  function kbState() {
    const k = state.settings.kb || (state.settings.kb = {});
    k.bells = k.bells || {}; k.pick = k.pick || {}; k.pair = k.pair || {};
    return k;
  }
  const kbNum = (kg) => Math.round(kgToDisplay(kg));
  const kbIcon = (kg) => {
    const c = KB.COLOURS[kg] || '#9aa0a0';
    const stripe = kg === 10 || kg === 14 ? '<path d="M13.5 22.5l8 1.5M50.500 22.500l-8 1.500" stroke="#111" stroke-width="2"/>' : '';
    return `<svg class="kb-icon" viewBox="0 0 64 72" role="img" aria-label="${kbNum(kg)} ${unitLabel()} kettlebell"><path d="M18 34C14 20 16 7 32 7s18 13 14 27" fill="none" stroke="#565c58" stroke-width="9" stroke-linecap="round"/><path d="M11.5 22.500l11 2M52.500 22.500l-11 2" stroke="${c}" stroke-width="10"/>${stripe}<path d="M32 24c14 0 24 10 24 23 0 10-5 16-9 20H17c-4-4-9-10-9-20 0-13 10-23 24-23z" fill="#2c312e" stroke="#565c58" stroke-width="1.500"/><text x="32" y="54" text-anchor="middle" font-size="21" font-weight="800" fill="#fff">${kbNum(kg)}</text></svg>`;
  };
  const kbName = (r) => (r.level ? `Kettlebell${r.random ? ' Smart Workout' : ''}: ${KB.LEVELS.find(([k]) => k === r.level)[1]}, ${r.length} minutes` : `Kettlebell: ${r.title}`);
  // The Smart Workout stays until the next shuffle, and clears itself the next day.
  const kbRandom = () => { const x = (state.settings.kb || {}).random; return KB.valid(x) && x.day === todayISO() ? KB.surprise(x.level, x.length, x.keys) : null; };
  const kbFind = (id) => KB.ALL.find((x) => x.id === id) || [kbRandom()].find((x) => x && x.id === id);
  // The sets in use and the chosen weight for one routine.
  function kbPlan(r) {
    const k = kbState();
    const owned = (n) => KB.WEIGHTS.filter((w) => (k.bells[w] || 0) >= n);
    const pair = !r.single || (!!r.pair && !!k.pair[r.id]);
    const weights = owned(pair || r.needsPair ? 2 : 1);
    const kg = weights.includes(k.pick[r.pickId || r.id]) ? k.pick[r.pickId || r.id] : weights[0] || null;
    return { pair, weights, kg, rows: pair ? r.pair : r.single };
  }
  const kbItems = (r) => { const p = kbPlan(r); return p.rows.map(([key, sets, reps]) => { const lib = tbLib(key); const x = tbOwn(lib) || ownItem('lifts', null, key); return newRoutineItem('lifts', x, Object.assign({ sets, reps, rest: r.rest || 0, every: r.every || 0 }, p.kg ? { kg: p.kg } : {})); }); };
  /* ---------- Star a ready-made routine to keep a copy in My Routines ---------- */
  const starSig = (r) => JSON.stringify([r.name, r.items.map((i) => [i.ref, i.sets, i.reps, i.movement, i.kg || 0, i.rest, i.every, i.build])]);
  const starred = (from, name) => state.routines.find((x) => x.from === from || (from.startsWith('rec:') && !x.from && x.name === name)); // older saves had no tag
  const starBtn = (from, name, title, off) => { const on = !!starred(from, name); return `<button type="button" class="icon-btn fav-btn rt-star ${on ? 'on' : ''}" data-act="rt-star" data-from="${from}" aria-pressed="${on}" aria-label="${on ? 'Remove' : 'Save'} ${esc(title)} ${on ? 'from' : 'to'} My Routines" ${off && !on ? 'disabled' : ''}>${on ? '★' : '☆'}</button>`; };
  function toggleStar(from) {
    const [kind, id] = from.split(':');
    let name; let note = ''; let items;
    if (kind === 'kb') { const r = kbFind(id); if (!r) return; name = kbName(r); note = r.why; items = () => kbItems(r); }
    else if (kind === 'pi') { const r = piFind(id); if (!r) return; name = piName(r); note = r.why; items = () => stItems(r); }
    else if (kind === 'st') { const r = STS.find((x) => x.id === id); name = stName(r); note = r.why; items = () => stItems(r); }
    else { const r = recommended().find((x) => x.id === id); if (!r) return; name = r.title; items = () => recItems(r); }
    const redraw = () => { save(); render(); const b = document.querySelector(`[data-act="rt-star"][data-from="${from}"]`); if (b) b.focus({ preventScroll: true }); };
    const had = starred(from, name);
    if (!had) {
      const x = { id: uid(), name, note, lastStarted: '', items: items(), from };
      x.sig = starSig(x); state.routines.push(x); redraw();
      toast('Saved to My Routines', () => { state.routines = state.routines.filter((y) => y !== x); redraw(); });
      return;
    }
    const remove = () => { const i = state.routines.indexOf(had); state.routines.splice(i, 1); redraw(); toast('Removed from My Routines', () => { state.routines.splice(i, 0, had); redraw(); }); };
    if (had.sig === starSig(had)) { remove(); return; }
    confirmSheet({ title: `Remove ${had.name}?`, body: 'Your saved copy may have your own changes. Removing it takes it out of My Routines.', confirmLabel: 'Remove', danger: true, onConfirm: remove });
  }
  /* ---------- Drop-down categories: tap to open, hold to move (Kettlebell and Stretches) ---------- */
  const catOpen = new Set();
  const catOrder = (group, list) => {
    const saved = (state.settings.catOrder || {})[group] || [];
    const at = (r) => { const i = saved.indexOf(r.id); return i < 0 ? saved.length : i; };
    return [...list].sort((a, b) => at(a) - at(b)); // new routines go to the end
  };
  // Ready-made routines you swiped away are only hidden, so they can be restored.
  const CAT_DEL = '<button type="button" class="prog-del" data-act="swipe-del" data-id="ID" tabindex="-1" aria-hidden="true"><span>Remove</span></button>';
  const catOff = () => state.settings.catOff || [];
  const catList = (group, hold, items, card) => {
    const off = catOff(); const gone = items.filter((r) => off.includes(r.id));
    return `<ul class="rt-list prog-list" data-hold="${hold}">${catOrder(group, items.filter((r) => !off.includes(r.id))).map(card).join('')}</ul>${gone.length ? `<button type="button" class="btn block cat-restore" data-act="cat-restore" data-v="${gone.map((r) => r.id).join(' ')}">Restore removed routines (${gone.length})</button>` : ''}`;
  };
  function catRemove(id) {
    state.settings.catOff = [...new Set(catOff().concat(id))]; save(); render();
    toast('Routine removed', () => { state.settings.catOff = catOff().filter((x) => x !== id); save(); render(); });
  }
  function catRestore(ids) { const back = ids.split(' '); state.settings.catOff = catOff().filter((x) => !back.includes(x)); save(); render(); toast('Restored'); }
  function saveCatOrder(group, ids) { state.settings.catOrder = Object.assign({}, state.settings.catOrder, { [group]: ids }); save(); render(); }
  const topActs = (act, plan, id, name, off, more = '') => `<div class="top-acts"><button type="button" class="btn sm primary" data-act="${act}" ${id} ${off ? 'disabled' : ''} aria-label="Start ${esc(name)}">Start</button>${plan ? `<button type="button" class="btn sm" data-act="${plan}" ${id} ${off ? 'disabled' : ''}>+ Plan Today</button>` : ''}${more}</div>`;
  const catCard = (r, meta, body, acts = '') => { const open = catOpen.has(r.id); const kb = r.id.startsWith('kb-'); const kind = r.id.slice(0, 2); const title = kind === 'pi' ? piName(r) : kb ? kbName(r) : stName(r); const off = kb && kbPlan(r).pair && !kbPlan(r).weights.length; return `<li class="card rt-card prog-item cat-item has-acts ${open ? 'expanded' : ''}" data-prog="${r.id}">${CAT_DEL.replace('ID', r.id)}
      <button type="button" class="prog-row cat-head" data-act="cat-open" data-id="${r.id}" aria-expanded="${open}" aria-controls="${r.id}-body" aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"><span><b id="${r.id}">${esc(r.title)}</b><small>${meta}</small></span><span class="chev">${I.chev}</span></button>
      ${acts}
      ${starBtn(`${kind}:${r.id}`, title, r.title, off)}
      <div class="cat-body" id="${r.id}-body" ${open ? '' : 'hidden'}>${body}</div></li>`; };
  const catMap = (title, primary, secondary) => `<section class="kb-map" aria-label="${title}"><h3>${title}</h3>${muscleMapSVG({ primary, secondary })}<dl class="mm-key"><div><dt><i class="k1"></i>Primary</dt><dd>${esc(muscleNames(primary))}</dd></div><div><dt><i class="k2"></i>Secondary</dt><dd>${esc(muscleNames(secondary) || 'None')}</dd></div></dl></section>`;
  function renderKettlebells() {
    const k = kbState();
    const bells = KB.WEIGHTS.map((w) => { const n = k.bells[w] || 0; return `<button type="button" class="kb-bell ${n ? 'on' : ''}" data-act="kb-bell" data-v="${w}" aria-label="${kbNum(w)} ${unitLabel()}: ${['none', 'one', 'a pair'][n]}. Tap to change">${kbIcon(w)}<span>${['None', 'One', 'Pair'][n]}</span></button>`; }).join('');
    const pick = Object.assign({ level: 'b', len: 'all' }, k);
    const card = (r) => {
      const p = kbPlan(r); const ready = !p.pair || p.weights.length;
      const worked = { primary: [], secondary: [] };
      const rows = p.rows.map(([key, sets, reps, note], slot) => {
        const lib = tbLib(key); const x = tbPeek(lib); const g = liftGuide(x);
        worked.primary.push(...g.primary); worked.secondary.push(...g.secondary);
        return `<li${r.random ? ' class="st-row"' : ''}><button type="button" class="kb-row" data-act="kb-how" data-v="${key}" aria-label="How to do ${esc(shortName(x))}"><img src="${figOf(x)}" alt="" width="52" height="52"><span><b>${esc(shortName(x))}</b><small>${sets} × ${reps}${note ? ` · ${note}` : ''}</small></span>${p.kg ? `<span class="kb-two">${kbIcon(p.kg)}${p.pair || key === 'kbgorilla' ? kbIcon(p.kg) : ''}</span>` : ''}</button>${r.random ? `<button type="button" class="btn sm" data-act="kb-swap" data-v="${slot}" aria-label="Swap ${esc(shortName(x))} for another">Swap</button>` : ''}</li>`;
      }).join('');
      const primary = [...new Set(worked.primary)]; const secondary = [...new Set(worked.secondary)].filter((m) => !primary.includes(m));
      const actions = `<div class="rec-actions"><button type="button" class="btn" data-act="timer">${I.timer} Timer</button></div>`;
      return catCard(r, `${p.rows.length} exercise${p.rows.length === 1 ? '' : 's'}${r.length ? ` · about ${r.length} minutes` : ''}`, `<p class="rec-why">${esc(r.why)}</p>
        ${r.single && r.pair ? `<div class="tb-chips" role="group" aria-label="One or two kettlebells">${[['', 'Single'], ['1', 'Double']].map(([v, l]) => `<button type="button" class="tb-chip ${!!v === p.pair ? 'on' : ''}" data-act="kb-pair" data-id="${r.id}" data-v="${v}" aria-pressed="${!!v === p.pair}">${l}</button>`).join('')}</div>` : `<p class="kb-need">${p.pair ? 'Double: two matching kettlebells' : 'Single kettlebell'}</p>`}
        ${p.weights.length ? `<div class="kb-picks" role="group" aria-label="Weight">${p.weights.map((w) => `<button type="button" class="kb-pick ${w === p.kg ? 'on' : ''}" data-act="kb-pick" data-id="${r.pickId || r.id}" data-v="${w}" aria-pressed="${w === p.kg}">${kbIcon(w)}</button>`).join('')}</div>` : `<p class="hint-line">${p.pair ? 'Mark a pair above to use this one.' : 'Mark yours under My kettlebells to fill in the weight.'}</p>`}
        ${r.random ? actions : ''}
        <ul class="rec-items kb-items">${rows}</ul>
        ${catMap('Muscles used', primary, secondary)}
        ${r.random ? '' : actions}`, topActs('kb-start', 'kb-plan', `data-id="${r.id}"`, r.title, !ready));
    };
    const chips = (label, what, list) => `<h2 class="tb-h">${label}</h2><div class="tb-chips" role="group" aria-label="${label}">${list.map(([v, l]) => `<button type="button" class="tb-chip ${String(pick[what]) === v ? 'on' : ''}" data-act="kb-chip" data-id="${what}" data-v="${v}" aria-pressed="${String(pick[what]) === v}">${l}</button>`).join('')}</div>`;
    const sessions = catList('kbs', 'catkbs', KB.SESSIONS.filter((r) => r.level === pick.level && (pick.len === 'all' || String(r.length) === pick.len)), card);
    const classics = catList('kb', 'catkb', KB.ROUTINES, card);
    const found = kbRandom(); const random = found && found.level === pick.level && (pick.len === 'all' || String(found.length) === pick.len) ? found : null;
    const owned = KB.WEIGHTS.filter((w) => k.bells[w]).map((w) => `${kbNum(w)} ${unitLabel()}${k.bells[w] === 2 ? ' pair' : ''}`);
    const mine = catOpen.has('kb-mine');
    return `<div class="card rt-card cat-item kb-mine ${mine ? 'expanded' : ''}">
      <button type="button" class="cat-head" data-act="cat-open" data-id="kb-mine" aria-expanded="${mine}" aria-controls="kb-mine-body"><span><b>My kettlebells</b><small>${owned.length ? owned.join(', ') : 'None marked yet · tap to add yours'}</small></span><span class="chev">${I.chev}</span></button>
      <div class="cat-body" id="kb-mine-body" ${mine ? '' : 'hidden'}><p class="hint-line">Tap a bell to mark it: one, a pair, or none. Colours follow the competition code, so check the number if yours differ.</p><div class="kb-grid">${bells}</div></div></div>
      ${chips('Level', 'level', KB.LEVELS)}${chips('Length', 'len', [['all', 'All'], ...KB.LENGTHS.map((n) => [String(n), `${n} min`])])}
      <button type="button" class="btn primary block kb-surprise" data-act="kb-surprise">${random ? 'Smart Shuffle' : 'Smart Workout'}</button>
      ${random ? `<ul class="rt-list kb-random">${card(random)}</ul>` : `<p class="hint-line">A random, balanced workout for this level${pick.len === 'all' ? ', about 30 minutes' : ' and length'}.</p>`}
      ${ownSection('kb')}
      <p class="hint-line prog-hint">Tap to open. Hold to move. Swipe left to remove. Star to save to My Routines.</p>${sessions}
      <h2 class="tb-h">Classic routines</h2>${classics}
      <p class="footnote">Suggestions only. Times are estimates that include rests and a few minutes to get ready and cool down. Start light and learn each movement first. Start or the star adds these exercises to your Lifts list.</p>`;
  }
  const kbHow = (key) => howSheet('lifts', tbPeek(tbLib(key)));
  // Replace one move of the Smart Workout and leave the others where they are.
  function kbPut(slot, key) {
    const k = kbState(); const keys = k.random.keys.slice(); keys[slot] = key;
    k.random = Object.assign({}, k.random, { keys, day: todayISO() }); catOpen.add(kbRandom().id); save(); closeSheet(); render();
    const again = document.querySelector(`[data-act="kb-swap"][data-v="${slot}"]`); if (again) again.focus({ preventScroll: true });
    toast(`Swapped to ${shortName(tbPeek(tbLib(key)))}`);
  }
  function kbSwap(slot) {
    const x = kbState().random; const now = x.keys[slot]; const bells = kbState().bells;
    const { same, rest } = KB.choices(x.level, x.length, x.keys, slot, KB.WEIGHTS.some((w) => bells[w] === 2));
    const pick = (key) => { const m = tbPeek(tbLib(key)); return `<li class="st-row"><button type="button" class="kb-row ${key === now ? 'on' : ''}" data-pick="${key}" aria-pressed="${key === now}"><img src="${figOf(m)}" alt="" width="52" height="52" loading="lazy"><span><b>${esc(shortName(m))}</b>${key === now ? '<small>Selected now</small>' : ''}</span></button></li>`; };
    openSheet(`<div class="sheet-head"><h2 id="sheetTitle">Swap ${esc(shortName(tbPeek(tbLib(now))))}</h2><button type="button" class="icon-btn" data-x="close" aria-label="Close">✕</button></div>
      <h3 class="sheet-sub">For the same job</h3><ul class="rec-items kb-items">${[now, ...same].map(pick).join('')}</ul>
      ${rest.length && !same.length ? `<h3 class="sheet-sub">Other kettlebell movements</h3><ul class="rec-items kb-items">${rest.map(pick).join('')}</ul>` : ''}
      ${rest.length && same.length ? `<button type="button" class="btn block" data-x="all">Show all kettlebell movements</button><ul class="rec-items kb-items" data-x="rest" hidden>${rest.map(pick).join('')}</ul>` : ''}`, (root) => {
      root.querySelector('[data-x=close]').onclick = closeSheet;
      const all = root.querySelector('[data-x=all]'); if (all) all.onclick = () => { all.hidden = true; root.querySelector('[data-x=rest]').hidden = false; };
      root.querySelectorAll('[data-pick]').forEach((b) => { b.onclick = () => (b.dataset.pick === now ? closeSheet() : kbPut(slot, b.dataset.pick)); });
    });
  }
  // Moves logged recently come up less often in the Smart Workout.
  function kbWeight(key) {
    const lib = tbLib(key); const last = lastTrained(lib.kind, tbPeek(lib));
    if (!last) return 8;
    const days = daysBetween(last, todayISO());
    return days >= 14 ? 8 : days >= 7 ? 4 : days >= 3 ? 2 : 0.5;
  }
  function kbAct(b) {
    const k = kbState(); const { act, v, id } = b.dataset;
    if (act === 'kb-bell') k.bells[v] = ((k.bells[v] || 0) + 1) % 3;
    else if (act === 'kb-pick') k.pick[id] = Number(v);
    else if (act === 'kb-pair') k.pair[id] = !!v;
    else if (act === 'kb-chip') k[id] = v;
    else if (act === 'kb-how') { kbHow(v); return; }
    else if (act === 'kb-swap') { kbSwap(Number(v)); return; }
    else if (act === 'kb-surprise') {
      const level = k.level || 'b'; const length = Number(k.len) || 30; const before = kbRandom(); let keys; let next;
      const hasPair = KB.WEIGHTS.some((w) => k.bells[w] === 2);
      keys = KB.pick(level, length, before ? k.random.keys : [], hasPair, kbWeight); next = KB.surprise(level, length, keys);
      k.random = { level, length, keys, day: todayISO() }; catOpen.add(next.id);
    }
    else {
      const r = kbFind(id); if (!r) { render(); return; } // yesterday's workout, left on screen overnight
      const session = { items: kbItems(r), from: `kb:${r.id}`, id: r.id };
      if (act === 'kb-plan') startRoutine(session, kbName(r)); else { save(); startGuide(kbName(r), session.items, session); }
      return;
    }
    save(); render();
    const again = document.querySelector(`[data-act="${act}"][data-v="${v}"]${id ? `[data-id="${id}"]` : ''}`); if (again) again.focus({ preventScroll: true });
  }
  /* ---------- Stretch routines (sets in moves.js) ---------- */
  const STS = window.NEXTREP_STRETCH_SETS || [];
  const STP = window.NEXTREP_STRETCH_PLAN;
  const stName = (r) => (r.level ? `Stretch: ${STP.LEVELS.find(([k]) => k === r.level)[1]}, ${r.length} minutes` : r.warm ? `Warm-up: ${r.title}` : `Stretch: ${r.title}`);
  // Recommended stand-ins for a row (the original first), and everything that could replace it.
  const stArea = (r, key) => [key, ...((r.warm ? STP.WARMSWAPS : STP.SWAPS)[key] || [])].filter((k) => !(r.level === 'b' && k !== key && (k === 'stpigeon' || k === 'stworld')));
  const stPool = (r) => [...new Set(Object.entries(r.warm ? STP.WARMSWAPS : STP.SWAPS).flatMap(([k, list]) => [k, ...list]))];
  // Slots swiped off a routine (settings.stOff), and the rows that are left with your swaps applied.
  const stOff = (r) => ((STS.includes(r) || PI.SESSIONS.includes(r)) && (state.settings.stOff || {})[r.id]) || [];
  const stRows = (r) => { const off = stOff(r); return stAll(r).filter((row, i) => !off.includes(i)); };
  const stTime = (rows) => rows.reduce((n, [, sets, secs, note]) => n + sets * (secs + 5) * (note ? 2 : 1), 0);
  function stSetOff(r, slots) {
    state.settings.stOff = Object.assign({}, state.settings.stOff, { [r.id]: slots }); save(); render();
  }
  function stRemove(id, slot) {
    const r = STS.concat(PI.SESSIONS).find((x) => x.id === id); if (!r) return;
    const before = stOff(r);
    if (before.includes(slot)) return;
    if (stRows(r).length < 2) { render(); toast('A routine needs at least one movement'); return; }
    stSetOff(r, [...before, slot]);
    toast('Removed', () => stSetOff(r, before));
  }
  // Swapped rows in every slot. Sets are adjusted so the time stays about the same.
  function stAll(r) {
    if (PI.SESSIONS.includes(r)) return piAll(r);
    const swaps = STP && STS.includes(r) ? (state.settings.stSwap || {})[r.id] : null;
    if (!swaps) return r.rows;
    return r.rows.map((row, i) => {
      const key = swaps[i]; if (!key || !stPool(r).includes(key)) return row;
      const sided = (r.warm ? STP.WARMSIDED : [...STP.SIDED, 'stworld']).includes(key);
      return [key, Math.max(1, Math.round(row[1] * (row[3] ? 2 : 1) / (sided ? 2 : 1))), row[2], sided ? 'each side' : ''];
    });
  }
  function stPut(r, slot, key) {
    const all = Object.assign({}, state.settings.stSwap); const mine = Object.assign({}, all[r.id]);
    if (key === r.rows[slot][0]) delete mine[slot]; else mine[slot] = key;
    all[r.id] = mine; state.settings.stSwap = all; save(); closeSheet(); render();
    const again = document.querySelector(`[data-act="st-swap"][data-id="${r.id}"][data-v="${slot}"]`); if (again) again.focus({ preventScroll: true });
    toast(`Swapped to ${shortName(tbPeek(tbLib(key)))}`);
  }
  // A list with pictures: movements for the same area first, the rest on request.
  function stSwap(r, slot) {
    const orig = r.rows[slot][0]; const now = stAll(r)[slot][0]; const area = stArea(r, orig);
    const used = stRows(r).map((row) => row[0]);
    const pick = (key) => {
      const x = tbPeek(tbLib(key));
      const note = [key === now ? 'Selected now' : used.includes(key) ? 'Already in this routine' : '', key === orig && key !== now ? 'The original' : ''].filter(Boolean).join(' · ');
      return `<li class="st-row"><button type="button" class="kb-row ${key === now ? 'on' : ''}" data-pick="${key}" aria-pressed="${key === now}"><img src="${figOf(x)}" alt="" width="52" height="52" loading="lazy"><span><b>${esc(shortName(x))}</b>${note ? `<small>${note}</small>` : ''}</span></button></li>`;
    };
    const rest = stPool(r).filter((k) => !area.includes(k) && k !== now);
    const all = r.warm ? 'Show all warm-up movements' : 'Show all stretches';
    openSheet(`<div class="sheet-head"><h2 id="sheetTitle">Swap ${esc(shortName(tbPeek(tbLib(now))))}</h2><button type="button" class="icon-btn" data-x="close" aria-label="Close">✕</button></div>
      ${area.includes(now) ? '' : `<h3 class="sheet-sub">Your choice</h3><ul class="rec-items kb-items">${pick(now)}</ul>`}<h3 class="sheet-sub">For the same area</h3><ul class="rec-items kb-items">${area.map(pick).join('')}</ul>
      <button type="button" class="btn block" data-x="all">${all}</button>
      <ul class="rec-items kb-items" data-x="rest" hidden>${rest.map(pick).join('')}</ul>`, (root) => {
      root.querySelector('[data-x=close]').onclick = closeSheet;
      root.querySelector('[data-x=all]').onclick = (e) => { e.currentTarget.hidden = true; root.querySelector('[data-x=rest]').hidden = false; };
      root.querySelectorAll('[data-pick]').forEach((b) => { b.onclick = () => stPut(r, slot, b.dataset.pick); });
    });
  }
  const stItems = (r) => stRows(r).map(([key, sets, reps]) => { const lib = tbLib(key); const x = tbOwn(lib) || ownItem('skills', null, key); return newRoutineItem('skills', x, { sets, reps }); });
  function renderStretchRoutines() {
    const pick = Object.assign({ level: 'b', len: 'all' }, state.settings.stretch);
    const card = (r) => {
      const worked = { primary: [], secondary: [] };
      const off = stOff(r); const all = stAll(r); const kept = stRows(r);
      // Sessions keep their named length until something is removed, then shrink in proportion.
      const mins = Math.max(1, off.length ? Math.round((r.length || Math.ceil(stTime(all) / 60)) * stTime(kept) / stTime(all)) : r.length || Math.ceil(stTime(all) / 60));
      const rows = all.map(([key, sets, secs, note], slot) => {
        if (off.includes(slot)) return '';
        const x = tbPeek(tbLib(key)); const g = GUIDE.muscles(x.key);
        worked.primary.push(...g.primary); worked.secondary.push(...g.secondary);
        return `<li class="st-row st-item prog-item" data-prog="${slot}"><button type="button" class="prog-del" data-act="swipe-del" data-id="${slot}" tabindex="-1" aria-hidden="true"><span>Remove</span></button><div class="prog-row"><button type="button" class="kb-row" data-act="st-how" data-v="${key}" aria-label="How to do ${esc(shortName(x))}"><img src="${figOf(x)}" alt="" width="52" height="52"><span><b>${esc(shortName(x))}</b><small>${sets} × ${secs} seconds${note ? ` · ${note}` : ''}</small></span></button><button type="button" class="btn sm" data-act="st-swap" data-id="${r.id}" data-v="${slot}" aria-label="Swap ${esc(shortName(x))} for another">Swap</button></div></li>`;
      }).join('');
      const primary = [...new Set(worked.primary)]; const secondary = [...new Set(worked.secondary)].filter((m) => !primary.includes(m));
      return catCard(r, `${kept.length} ${r.warm ? (kept.length === 1 ? 'movement' : 'movements') : (kept.length === 1 ? 'stretch' : 'stretches')} · about ${mins} minute${mins === 1 ? '' : 's'}`, `<p class="rec-why">${esc(r.why)}</p>
        <ul class="rec-items kb-items prog-list" data-hold="strows" data-owner="${r.id}">${rows}</ul><p class="hint-line prog-hint">Swipe left to remove.</p>
        ${off.length ? `<button type="button" class="btn block" data-act="st-restore" data-id="${r.id}">Restore removed ${r.warm ? 'movements' : 'stretches'}</button>` : ''}
        ${catMap(r.warm ? 'Muscles used' : 'Muscles stretched', primary, secondary)}`, topActs('st-start', 'st-plan', `data-id="${r.id}"`, r.title));
    };
    const chips = (label, what, list) => `<h2 class="tb-h">${label}</h2><div class="tb-chips" role="group" aria-label="${label}">${list.map(([v, l]) => `<button type="button" class="tb-chip ${pick[what] === v ? 'on' : ''}" data-act="st-chip" data-id="${what}" data-v="${v}" aria-pressed="${pick[what] === v}">${l}</button>`).join('')}</div>`;
    const list = (group, hold, items) => catList(group, hold, items, card);
    const sessions = STP.SESSIONS.filter((r) => r.level === pick.level && (pick.len === 'all' || String(r.length) === pick.len));
    return `<p class="hint-line">Ease in without bouncing, and stop if anything hurts. Tap to open. Hold to move. Swipe left to remove. Star to save to My Routines.</p>
      <h2 class="tb-h">Warm up before runs and workouts</h2>${list('stretchw', 'catstw', STP.WARMUPS)}
      ${chips('Level', 'level', STP.LEVELS)}${chips('Length', 'len', [['all', 'All'], ...STP.LENGTHS.map((n) => [String(n), `${n} min`])])}
      ${ownSection('st')}
      ${list('stretchs', 'catsts', sessions)}
      <h2 class="tb-h">Classic routines</h2>${list('stretch', 'catst', STP.CLASSICS)}
      <button type="button" class="btn block" data-act="nav" data-view="stretches">All stretches</button>
      <p class="footnote">Suggestions only. All stretches is where you log, add or edit single ones.</p>`;
  }
  function stAct(b) {
    const { act, v, id } = b.dataset;
    if (act === 'st-how') { const lib = tbLib(v); howSheet(lib.kind, tbPeek(lib)); return; }
    if (act === 'st-swap') { const found = STS.find((x) => x.id === id); if (found) stSwap(found, Number(v)); return; }
    if (act === 'st-chip') {
      state.settings.stretch = Object.assign({}, state.settings.stretch, { [id]: v }); save(); render();
      const again = document.querySelector(`[data-act="st-chip"][data-id="${id}"][data-v="${v}"]`); if (again) again.focus({ preventScroll: true });
      return;
    }
    const r = STS.find((s) => s.id === id); if (!r) return;
    if (act === 'st-restore') { stSetOff(r, []); return; }
    if (act === 'st-start') startGuide(stName(r), stItems(r), r);
  }
  /* ---------- Follow-along player for stretch and Pilates routines ---------- */
  // Each set (and each side) is one step. Time comes from the clock; leaving the app pauses it.
  let guide = null;
  const GAPS = [3, 5, 10, 15];
  const guideGap = () => (GAPS.includes(state.settings.guideGap) ? state.settings.guideGap : 10);
  // Which built-in rows are done on each side.
  const eachSide = (key, from) => {
    const src = STS.concat(PI.SESSIONS); const own = src.find((r) => from && from.endsWith(`:${r.id}`));
    const row = own && stRows(own).find((x) => x[0] === key);
    return row ? !!row[3] : src.some((r) => r.rows.some((x) => x[0] === key && x[3]));
  };
  // Kettlebell sessions follow along set by set: you tap Done, and the rest counts down.
  const guideFrom = (r) => (!r ? '' : r.from ? r.from : r.own === 'kb' ? 'kb:' : /^Travel: /.test(r.name || '') ? 'tb:' : r.id ? `:${r.id}` : '');
  // Any routine with exercises or lifts plays through on its own.
  const isGuided = (r) => r.items.some((it) => it.kind !== 'wods' && planFind(it));
  function guideSteps(items, from, wodInfo) {
    const steps = []; const list = items.filter(planFind);
    const clocked = STS.some((r) => r.timed && from && from.endsWith(`:${r.id}`));
    // Kettlebell and Travel Buddy go set by set; Travel Buddy's timed workout is one countdown.
    const tb = /^tb:/.test(from || ''); const kb = tb || /^kb:/.test(from || ''); const ready = kb && !tb ? kbFind(from.slice(3)) : null;
    const timedWod = tb && wodInfo && list.some((it) => it.inwod) ? wodInfo : null; let wodIn = false;
    list.forEach((it, m) => {
      const own = planFind(it);
      // Stretch and Pilates movements are timed or counted slowly; everything else goes set by set.
      if (kb || it.kind !== 'skills' || !(/^((st|pi):|:(st|pi))/.test(from || '') || isStretch(own) || isPilates(own))) {
        const x = own;
        if (timedWod && it.inwod) {
          if (!wodIn) { const total = timedWod.minutes * 60; steps.push({ x, m, s: 0, sets: 1, side: '', note: '', kg: 0, rest: 0, every: 0, open: false, movement: '', timed: true, amount: total, secs: total, wod: timedWod, set: true, done: false }); wodIn = true; }
          return;
        }
        const wodItem = it.kind === 'wods';
        const movement = it.movement || (x.movements || [])[0] || shortName(x); const unit = unitOf(movement);
        const timed = !wodItem && (!!it.secs || unit === 'seconds' || (it.kind === 'skills' && isStretch(x))); const amount = Number(it.secs || it.reps) || (timed ? 30 : 8);
        const sets = wodItem ? 1 : Math.max(1, Math.min(20, it.sets || 1));
        const note = ready ? (kbPlan(ready).rows.find((row) => row[0] === x.key) || [])[3] || '' : '';
        const every = timed || wodItem ? 0 : it.every || 0;
        const rest = it.rest || (timed && it.every > amount ? it.every - amount : 0);
        // Time allowed for a set of reps.
        const pace = x.key === 'tgu' ? 40 : it.kind === 'lifts' ? 4 : 3;
        const secs = timed ? amount : every || Math.min(300, Math.max(20, amount * pace * (note ? 2 : 1)));
        for (let s = 0; s < sets; s += 1) {
          const kg = Number(it.loads && it.loads.length ? it.loads[s] : it.kg) || 0;
          const sides = it.kind === 'skills' && isStretch(x) && eachSide(x.key, '') ? ['Left side', 'Right side'] : [''];
          sides.forEach((side) => steps.push({ x, m, s, sets, side, note, kg, rest, every, open: wodItem, movement, unit: unit && unit !== 'seconds' ? unit : 'reps', pair: it.pair || 0, timed, amount, secs, set: true, done: false }));
        }
        return;
      }
      const x = planFind(it); let movement = it.movement || x.movements[0] || shortName(x);
      const timed = clocked || !!it.secs || unitOf(movement) === 'seconds' || isStretch(x);
      if ((clocked || it.secs) && unitOf(movement) !== 'seconds') movement = `${movement.replace(/\s*\([^)]*\)\s*$/, '')} (seconds)`;
      const amount = Number(it.secs || it.reps) || (timed ? 30 : 8);
      // A set of reps gets at least 50 seconds; the hundred is counted at a beat a second.
      const secs = timed ? amount : Math.max(50, x.key.endsWith('hundred') ? amount : amount * 5);
      const sides = eachSide(x.key, from) ? ['Left side', 'Right side'] : [''];
      const sets = Math.max(1, Math.min(20, it.sets || 1));
      for (let s = 0; s < sets; s += 1) sides.forEach((side) => steps.push({ x, m, s, sets, side, movement, timed, amount, secs, done: false }));
    });
    // Paired exercises take turns, set for set.
    for (let i = 0; i < steps.length; i += 1) {
      const p = steps[i].pair; if (!p) continue;
      let j = i; while (j < steps.length && steps[j].pair === p) j += 1;
      steps.splice(i, j - i, ...steps.slice(i, j).sort((a, b) => a.s - b.s || a.m - b.m)); i = j - 1;
    }
    return steps;
  }
  function startGuide(title, items, routine) {
    if (guide || timer || wod) return;
    // Anything left blank starts at your usual sets, reps and weight.
    const loaded = items.map((it) => {
      const x = planFind(it); if (!x) return it;
      if (it.kind === 'skills') { if (it.reps || it.secs || isStretch(x) || isPilates(x)) return it; const p = skillPlan(x, it); return Object.assign({}, it, { movement: it.movement || p.movement, reps: p.reps }); }
      if (it.kind !== 'lifts' || it.kg || (it.loads && it.loads.length)) return it;
      const base = Object.assign({ my: '', loads: [] }, it); const p = liftPlan(x, base);
      return Object.assign({}, it, { sets: it.sets || p.sets, reps: it.reps || p.reps, loads: planLoads(base, p) });
    });
    const steps = guideSteps(loaded, guideFrom(routine), routine && routine.wod);
    if (!steps.length) return;
    let audio = null;
    try { const AC = window.AudioContext || window.webkitAudioContext; audio = new AC(); audio.resume(); } catch (e) { /* silent */ }
    const el = document.createElement('div');
    el.className = 'timer guide'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', `Follow along: ${title}`);
    document.body.appendChild(el); document.body.style.overflow = 'hidden';
    guide = { el, title, routine, steps, audio, i: 0, phase: 'setup', left: 0, until: 0, paused: false, seen: '', lock: null };
    el.addEventListener('click', guideClick);
    el.addEventListener('change', (e) => { if (e.target.dataset.g === 'gap') { state.settings.guideGap = Number(e.target.value); save(); } });
    guideDraw(); guide.tick = setInterval(guideTick, 100); guideAwake();
    el.querySelector('[data-g=begin]').focus({ preventScroll: true });
  }
  async function guideAwake() {
    try { if (guide && navigator.wakeLock) guide.lock = await navigator.wakeLock.request('screen'); } catch (e) { /* not supported */ }
  }
  // The movements you finished, ready to correct before they are saved.
  function guideDone() {
    const moves = new Map();
    guide.steps.filter((s) => s.done && !s.wod && !s.open).forEach((s) => { const v = moves.get(s.m) || { s, sets: new Map() }; v.sets.set(s.s, s); moves.set(s.m, v); });
    return [...moves.values()];
  }
  function guideReview() {
    const list = guideDone(); if (!list.length) return '';
    return `<p class="hint-line">Change anything that was different.</p><ul class="guide-review">${list.map(({ s, sets }) => {
      const lift = state.lifts.some((y) => y.id === s.x.id);
      const box = (f, label, v, mode = 'numeric') => `<label><span>${label}</span><input type="number" min="0" step="any" inputmode="${mode}" data-r="${f}" value="${v}" data-was="${v}" aria-label="${label} for ${esc(shortName(s.x))}"></label>`;
      return `<li data-m="${s.m}"><b>${esc(shortName(s.x))}</b><div>${box('sets', 'Sets', sets.size)}${box('amount', s.timed ? 'Seconds' : 'Reps', s.amount)}${lift ? box('kg', unitLabel(), s.kg ? round1(kgToDisplay(s.kg)) : '', 'decimal') : ''}</div><input type="text" class="guide-note" data-r="note" maxlength="300" placeholder="Add Note (optional)" aria-label="Note for ${esc(shortName(s.x))}"></li>`;
    }).join('')}</ul>`;
  }
  function guideDraw() {
    const g = guide; if (!g) return;
    if (g.phase === 'setup') {
      const n = new Set(g.steps.map((s) => s.m)).size;
      g.el.innerHTML = `<p class="timer-set">${esc(g.title)}</p><p class="guide-sum">${n} ${n === 1 ? 'movement' : 'movements'}. It plays through by itself; pause whenever you like.</p>
        <p class="guide-what">Reset time between movements</p><div class="seg guide-gaps" role="group" aria-label="Reset time between movements">${GAPS.map((v) => `<button type="button" data-g="gap" data-v="${v}" class="${v === guideGap() ? 'on' : ''}" aria-pressed="${v === guideGap()}">${v} s</button>`).join('')}</div>
        <button type="button" class="btn primary block" data-g="begin">Begin</button><button type="button" class="btn block" data-g="discard">Cancel</button>
        ${[...new Map(g.steps.filter((st) => !st.wod && hasCoach(st.x)).map((st) => [st.x.id, st.x])).values()].map((x) => `<details class="coach-pre"><summary><b>Coach: ${esc(shortName(x))}</b>${I.chev}</summary>${coachBox(x)}${coachPast(x)}</details>`).join('')}`;
      g.el.classList.add('review');
      return;
    }
    if (g.phase === 'end') {
      const done = new Set(g.steps.filter((s) => s.done).map((s) => s.m)).size; const all = new Set(g.steps.map((s) => s.m)).size;
      g.el.classList.remove('go');
      g.el.innerHTML = `<p class="timer-name">${esc(g.title)}</p><p class="timer-set">${done === all ? 'Session complete' : 'Session ended'}</p><p class="guide-sum">${done} of ${all} movements done</p>
        ${guideReview()}
        ${guideDone().length ? `${feelField()}<button type="button" class="btn primary block" data-g="save">Save to my log</button>` : ''}
        <button type="button" class="btn block" data-g="discard">${done ? 'Close without saving' : 'Close'}</button>`;
      g.el.classList.add('review'); g.feel = mountFeel(g.el, '');
      return;
    }
    g.el.classList.remove('review');
    const step = g.steps[g.i]; const ready = g.phase === 'ready';
    const order = [...new Set(g.steps.map((s) => s.m))]; const moves = order.length;
    const cue = (/^- (.+)$/m.exec(step.x.stages ? exerciseHowTo(step.x) : liftGuide(step.x).howTo || '') || [])[1] || '';
    const next = g.steps[g.i + 1];
    const extra = [step.kg ? `${round1(kgToDisplay(step.kg))} ${unitLabel()}` : '', step.sets > 1 ? `Set ${step.s + 1} of ${step.sets}` : '', step.side, step.note].filter(Boolean).join(' · ');
    g.el.classList.toggle('go', !ready);
    g.el.innerHTML = `<div class="guide-bar" role="progressbar" aria-label="Session progress" aria-valuemin="0" aria-valuemax="${g.steps.length}" aria-valuenow="${g.i}"><i style="width:${(g.i / g.steps.length) * 100}%"></i></div>
      <p class="timer-name">Movement ${order.indexOf(step.m) + 1} of ${moves}</p>
      ${step.wod ? `<p class="timer-set">Timed workout</p><p class="guide-what">${ready ? (g.resting ? 'Rest · ' : 'Get ready · ') : ''}${terms(wodHead(step.wod))}</p><p class="tb-wodlist">${esc(step.wod.text)}</p>` : `<img class="guide-fig" src="${MOVING.includes(step.x.key) && !g.paused && !reducedMotion() ? `./figs/${step.x.key}_move.webp` : figOf(step.x)}" alt="">
      <p class="timer-set" aria-live="polite">${esc(shortName(step.x))}</p>
      <p class="guide-what">${ready ? (g.resting ? 'Rest · ' : 'Get ready · ') : ''}${step.timed ? `${isStretch(step.x) || isPilates(step.x) ? 'Hold ' : ''}${step.amount} seconds` : step.open ? esc(step.x.workout || 'Do the workout, then tap Done') : `${step.amount} ${step.x.key.endsWith('hundred') ? 'beats' : step.set ? (step.amount === 1 ? (step.unit || 'reps').replace(/s$/, '') : step.unit || 'reps') : 'slow reps'}${step.every ? ` every ${step.every} seconds` : ''}`}${extra ? ` · ${extra}` : ''}</p>
`}
      <p class="timer-clock"></p>
      <p class="timer-sub">${esc(step.wod ? wodHow(step.wod) : cue)}</p>
      ${!step.wod ? coachBox(step.x, 2) : ''}
      <p class="timer-next">${next ? `Next: ${next.wod ? 'Timed workout' : esc(next.m === step.m ? [next.side || shortName(next.x), next.side ? '' : `set ${next.s + 1}`].filter(Boolean).join(', ') : shortName(next.x))}` : 'Last one'}</p>
      ${ready ? '<button type="button" class="btn primary block" data-g="now">Start now</button>' : step.timed && !step.wod ? '' : `<div class="timer-actions">${step.open ? '' : '<button type="button" class="btn" data-g="more">+15 seconds</button>'}<button type="button" class="btn primary" data-g="done">Done, next</button></div>`}
      <div class="timer-actions"><button type="button" class="btn" data-g="back" ${g.i ? '' : 'disabled'}>Back</button><button type="button" class="btn" data-g="pause">${g.paused ? 'Resume' : 'Pause'}</button><button type="button" class="btn" data-g="skip">Skip</button></div>
      <div class="guide-foot"><label>Change-over <select data-g="gap" aria-label="Change-over time between steps">${GAPS.map((n) => `<option value="${n}" ${n === guideGap() ? 'selected' : ''}>${n} s</option>`).join('')}</select></label><button type="button" class="btn sm ghost" data-g="end">End session</button></div>`;
    guideClock();
  }
  // Movements with a slow moving picture for the follow-along screen.
  const MOVING = ['piblsidelift', 'pisidekick', 'pibnswan', 'piswim', 'pirollball', 'piblbridge', 'pirgbridge', 'pihundred', 'pirghundred', 'piblhundred', 'pilegcircle', 'pishoulderbridge', 'pilegpullfront', 'pilegpullback', 'pikneelkick', 'picorkscrew', 'piblswan', 'pirocking', 'pijackknife', 'pipushup', 'pisinglekick', 'pidoublekick', 'pihighscissors', 'pibltoetap', 'piteaser', 'piopenrocker', 'pihiptwist', 'pibnchest', 'pihalfroll', 'piswan', 'piblchest', 'pirgteaser', 'pispine', 'pisidebend', 'pibncircle', 'pirgpress', 'pirgoverhead', 'pirgrollup', 'piblcurl', 'pibnrollback', 'pirollover', 'pidoublestr', 'piboomerang', 'pirgsidepress', 'pirollup', 'picriss', 'piscissors', 'pisinglestr', 'pibnhundred', 'pibnsidekick'];
  function guideClock() {
    const g = guide; if (!g || g.phase === 'end') return;
    const ms = g.paused ? g.left : Math.max(0, g.until - Date.now());
    const n = g.el.querySelector('.timer-clock'); const v = g.phase === 'work' && g.steps[g.i].open ? '' : clock(Math.ceil(ms / 1000)); if (n.textContent !== v) n.textContent = v;
  }
  // Move to a phase of a step, keeping the pause state.
  function guideGo(i, phase) {
    const g = guide;
    if (i >= g.steps.length) { g.phase = 'end'; beep(1175, 0.8, g.audio); guideDraw(); return; }
    const step = g.steps[i]; const prev = g.steps[g.i];
    // Kettlebell rest comes after a finished set; "every minute" sets rest for what is left of the minute.
    let rest = 0;
    if (phase === 'ready' && g.phase !== 'setup' && prev !== step && prev.done) {
      const nextSet = prev.m === step.m ? prev.s !== step.s : !!prev.pair && prev.pair === step.pair && prev.s !== step.s;
      const spare = prev.every ? Math.max(0, Math.ceil((g.paused ? g.left : g.until - Date.now()) / 1000)) : 0;
      if (spare) rest = spare + guideGap(); else if (nextSet && !prev.every) rest = prev.rest || 0;
    }
    g.i = i; g.phase = phase; g.seen = ''; g.resting = rest > 0;
    // Swapping sides or repeating a set needs less time than a new movement.
    const wait = prev && prev !== step && prev.m === step.m ? Math.min(5, guideGap()) : guideGap();
    g.left = (phase === 'ready' ? rest || wait : step.every ? Math.max(10, step.every - guideGap()) : step.secs) * 1000; g.until = Date.now() + g.left;
    guideDraw();
  }
  function guideTick() {
    const g = guide; if (!g || g.paused || g.phase === 'end' || g.phase === 'setup') return;
    if (g.phase === 'work' && g.steps[g.i].open) return;
    const ms = g.until - Date.now(); const sec = Math.ceil(ms / 1000);
    if (ms <= 0) {
      if (g.phase === 'ready') { beep(1175, 0.5, g.audio); guideGo(g.i, 'work'); }
      else { g.steps[g.i].done = true; beep(660, 0.4, g.audio); guideGo(g.i + 1, 'ready'); }
      return;
    }
    if (sec <= 3 && g.seen !== String(sec)) { g.seen = String(sec); beep(880, 0.12, g.audio); }
    guideClock();
  }
  function guidePause(on) {
    const g = guide; if (!g || g.phase === 'end' || g.phase === 'setup' || g.paused === on) return;
    if (on) g.left = Math.max(0, g.until - Date.now()); else { g.until = Date.now() + g.left; if (g.audio) g.audio.resume(); guideAwake(); }
    g.paused = on;
    const b = g.el.querySelector('[data-g=pause]'); if (b) b.textContent = on ? 'Resume' : 'Pause';
    // A moving picture can't be paused, so swap it for the still one.
    const key = g.steps[g.i].x.key; const fig = g.el.querySelector('.guide-fig');
    if (fig && MOVING.includes(key) && !reducedMotion()) fig.src = on ? figOf(g.steps[g.i].x) : `./figs/${key}_move.webp`;
    guideClock();
  }
  function guideClick(e) {
    const b = e.target.closest('button[data-g]'); const g = guide; if (!b || !g) return;
    const t = b.dataset.g; const refocus = () => { const n = g.el.querySelector(`[data-g="${t}"]:not(:disabled)`) || g.el.querySelector('[data-g=pause]'); if (n) n.focus({ preventScroll: true }); };
    if (t === 'pause') { guidePause(!g.paused); return; }
    if (t === 'gap') { state.settings.guideGap = Number(b.dataset.v); save(); guideDraw(); return; }
    if (t === 'begin') { if (g.audio) g.audio.resume(); guideGo(0, 'ready'); return; }
    if (t === 'now') guideGo(g.i, 'work');
    else if (t === 'done') { g.steps[g.i].done = true; guideGo(g.i + 1, 'ready'); }
    else if (t === 'skip') guideGo(g.i + 1, 'ready');
    else if (t === 'back') guideGo(g.i - 1, 'ready');
    else if (t === 'more') { if (g.paused) g.left += 15000; else g.until += 15000; guideClock(); return; }
    else if (t === 'end') { if (g.steps.some((s) => s.done)) { g.phase = 'end'; guideDraw(); } else stopGuide(); return; }
    else if (t === 'discard') { stopGuide(); return; }
    else if (t === 'save') { saveGuide(); return; }
    if (guide && guide.phase !== 'end') refocus();
  }
  // One log entry per movement, with one number for each set you did.
  function saveGuide() {
    const g = guide; const added = []; const today = todayISO(); const feel = g.feel ? g.feel() : '';
    guideDone().forEach(({ s, sets }) => {
      const row = g.el.querySelector(`li[data-m="${s.m}"]`); const box = (f) => row && row.querySelector(`[data-r="${f}"]`);
      const num = (f, was, max) => (box(f) && box(f).value !== box(f).dataset.was ? Math.min(max, Math.max(0, Number(box(f).value) || 0)) : was);
      const n = Math.round(num('sets', sets.size, 20)); const amount = Math.round(num('amount', s.amount, 999));
      if (!n || !amount) return;
      const said = ((box('note') || {}).value || '').trim(); const noted = (auto) => [auto, said].filter(Boolean).join('. ');
      const done = [...sets.values()];
      const link = (ref, entry) => { const card = g.routine && g.routine.group && planToday().items.find((y) => y.grp === g.routine.group && y.ref === ref && !y.logged); if (card) card.logged = entry.id; };
      const lift = state.lifts.find((y) => y.id === s.x.id);
      if (lift) {
        const changed = box('kg') && box('kg').value !== box('kg').dataset.was; const typed = changed ? displayToKg(Math.max(0, Number(box('kg').value) || 0)) : 0;
        const entry = { id: uid(), date: today, note: said || (s.timed ? `${amount} seconds a set` : ''), sets: Array.from({ length: n }, (_, i) => ({ reps: s.timed ? 1 : amount, kg: changed ? typed : (done[Math.min(i, done.length - 1)].kg || 0) })), feel, routine: true };
        added.push({ lift, entry }); lift.sessions.push(entry); link(lift.id, entry);
        return;
      }
      const sk = state.skills.find((y) => y.id === s.x.id); if (!sk) return;
      const entry = { id: uid(), movement: s.movement, reps: amount, sets: cleanSets(Array(n).fill(amount)), addedKg: 0, boxIn: null, date: today, note: noted(s.side ? 'Each side' : ''), feel, routine: true };
      added.push({ sk, entry, log: sk.practiceLog.slice() });
      sk.bestReps.push(entry); markPracticed(sk, today); link(sk.id, entry);
    });
    const r = g.routine && (state.routines || []).find((y) => y.id === g.routine.id); const prev = r && r.lastStarted; if (r) r.lastStarted = today;
    save(); stopGuide(); render();
    toast(`Saved ${added.length} movement${added.length === 1 ? '' : 's'} to your log`, () => {
      added.forEach(({ sk, lift, entry, log }) => { if (lift) { lift.sessions = lift.sessions.filter((y) => y !== entry); return; } sk.bestReps = sk.bestReps.filter((y) => y !== entry); sk.practiceLog = log; });
      if (r) r.lastStarted = prev; save(); render();
    });
  }
  function stopGuide() {
    if (!guide) return;
    clearInterval(guide.tick);
    if (guide.lock) guide.lock.release().catch(() => {});
    if (guide.audio) guide.audio.close().catch(() => {});
    guide.el.remove(); guide = null; document.body.style.overflow = '';
  }
  // Away from the app the session waits, so nothing is counted that you did not do.
  document.addEventListener('visibilitychange', () => { if (!guide) return; if (document.hidden) guidePause(true); else guideAwake(); });

  /* ---------- Pilates mat sessions (in moves.js) ---------- */
  const PI = window.NEXTREP_PILATES;
  const piName = (r) => `${r.prop === 'mat' ? 'Pilates' : `Pilates ${r.prop.split('-').join(', ').replace(/, (\w+)$/, ' and $1')}`}${r.random ? ' Smart Routine' : ''}: ${PI.LEVELS.find(([k]) => k === r.level)[1]}, ${r.length} minutes`;
  const piPick = () => Object.assign({ props: [], level: 'b', len: 'all' }, state.settings.pilates);
  // The Smart Routine stays until the next shuffle, and clears itself the next day.
  const piRandom = () => { const x = (state.settings.pilates || {}).random; return PI.valid(x) && x.day === todayISO() ? PI.surprise(x.level, x.length, x.prop, x.keys) : null; };
  const piFind = (id) => PI.SESSIONS.find((x) => x.id === id) || [piRandom()].find((x) => x && x.id === id);
  // The warm-up rows come first, so a movement's place in the list is its row less those.
  const piWarm = (r) => r.rows.findIndex((row) => row[0] === state.settings.pilates.random.keys[0]);
  function piPut(slot, key) {
    const was = state.settings.pilates.random; const keys = was.keys.slice(); keys[slot] = key;
    state.settings.pilates.random = Object.assign({}, was, { keys, day: todayISO() }); catOpen.add(piRandom().id); save(); closeSheet(); render();
    const again = document.querySelector(`[data-act="pi-swap"][data-v="${slot}"]`); if (again) again.focus({ preventScroll: true });
    toast(`Swapped to ${shortName(tbPeek(tbLib(key)))}`);
  }
  // Ready-made sessions: your swaps applied, with sets adjusted so the time stays about the same.
  const piMain = (key) => !['breathing', 'pelvictilt'].includes(key) && !key.startsWith('st');
  function piAll(r) {
    const swaps = (state.settings.stSwap || {})[r.id];
    if (!swaps) return r.rows;
    return r.rows.map((row, i) => {
      const key = swaps[i]; if (!key || !tbLib(key)) return row;
      const sided = PI.EACH.includes(key);
      const reps = key.endsWith('hundred') ? (r.level === 'b' ? 50 : 100) : r.level === 'b' ? 6 : 8;
      return [key, Math.max(1, Math.round(row[1] * (row[3] ? 2 : 1) / (sided ? 2 : 1))), reps, sided ? 'each side' : ''];
    });
  }
  const piTime = (rows) => rows.reduce((n, [key, sets, , note]) => n + sets * (note ? 2 : 1) * (key.startsWith('st') ? 0.6 : 1), 0);
  function piSwapRow(r, row) {
    const all = stAll(r); const off = stOff(r); const now = all[row][0];
    const mains = all.map((x, i) => i).filter((i) => piMain(all[i][0]) && (i === row || !off.includes(i)));
    piSwapSheet(r.level, r.prop, mains.map((i) => all[i][0]), mains.indexOf(row), (key) => {
      const swaps = Object.assign({}, state.settings.stSwap); const mine = Object.assign({}, swaps[r.id]);
      if (key === r.rows[row][0]) delete mine[row]; else mine[row] = key;
      swaps[r.id] = mine; state.settings.stSwap = swaps; save(); closeSheet(); render();
      const again = document.querySelector(`[data-act="pi-swap"][data-id="${r.id}"][data-v="${row}"]`); if (again) again.focus({ preventScroll: true });
      toast(`Swapped to ${shortName(tbPeek(tbLib(key)))}`);
    });
  }
  function piSwap(slot) {
    if (!piRandom()) { render(); return; }
    const x = state.settings.pilates.random;
    piSwapSheet(x.level, x.prop, x.keys, slot, (key) => piPut(slot, key));
  }
  function piSwapSheet(level, prop, keys, slot, put) {
    const now = keys[slot];
    const { same, rest } = PI.choices(level, prop, keys, slot);
    const pick = (key) => { const m = tbPeek(tbLib(key)); return `<li class="st-row"><button type="button" class="kb-row ${key === now ? 'on' : ''}" data-pick="${key}" aria-pressed="${key === now}"><img src="${figOf(m)}" alt="" width="52" height="52" loading="lazy"><span><b>${esc(shortName(m))}</b>${key === now ? '<small>Selected now</small>' : ''}</span></button></li>`; };
    openSheet(`<div class="sheet-head"><h2 id="sheetTitle">Swap ${esc(shortName(tbPeek(tbLib(now))))}</h2><button type="button" class="icon-btn" data-x="close" aria-label="Close">✕</button></div>
      <h3 class="sheet-sub">For the same job</h3><ul class="rec-items kb-items">${[now, ...same].map(pick).join('')}</ul>
      ${rest.length ? `<button type="button" class="btn block" data-x="all">Show all Pilates movements</button><ul class="rec-items kb-items" data-x="rest" hidden>${rest.map(pick).join('')}</ul>` : ''}`, (root) => {
      root.querySelector('[data-x=close]').onclick = closeSheet;
      const all = root.querySelector('[data-x=all]'); if (all) all.onclick = () => { all.hidden = true; root.querySelector('[data-x=rest]').hidden = false; };
      root.querySelectorAll('[data-pick]').forEach((b) => { b.onclick = () => (b.dataset.pick === now ? closeSheet() : put(b.dataset.pick)); });
    });
  }
  function piSurprise() {
    const p = piPick(); const length = Number(p.len) || 30; const prop = p.props.join('-') || 'mat'; const before = piRandom();
    const keys = PI.pick(p.level, length, prop, before ? p.random.keys : [], kbWeight);
    state.settings.pilates = Object.assign(p, { random: { level: p.level, length, prop, keys, day: todayISO() } });
    catOpen.add(piRandom().id); save(); render();
    const again = document.querySelector('[data-act="pi-surprise"]'); if (again) again.focus({ preventScroll: true });
  }
  function renderPilatesSessions() {
    const pick = piPick();
    const chips = (label, what, list) => `<h2 class="tb-h">${label}</h2><div class="tb-chips" role="group" aria-label="${label}">${list.map(([k, l]) => `<button type="button" class="tb-chip ${pick[what] === k ? 'on' : ''}" data-act="pi-pick" data-what="${what}" data-v="${k}" aria-pressed="${pick[what] === k}">${l}</button>`).join('')}</div>`;
    const shown = PI.SESSIONS.filter((r) => r.prop === (pick.props.join('-') || 'mat') && r.level === pick.level && (pick.len === 'all' || String(r.length) === pick.len));
    const piCard = (r) => {
      const worked = { primary: [], secondary: [] };
      const first = r.random ? piWarm(r) : 0; const count = r.random ? state.settings.pilates.random.keys.length : 0;
      const off = r.random ? [] : stOff(r); const all = r.random ? r.rows : stAll(r); const kept = r.random ? r.rows : stRows(r);
      const mins = off.length ? Math.max(1, Math.round(r.minutes * piTime(kept) / piTime(all))) : r.minutes;
      const rows = all.map(([key, sets, reps, note], i) => {
        if (off.includes(i)) return '';
        const x = tbPeek(tbLib(key)); const g = GUIDE.muscles(x.key);
        worked.primary.push(...g.primary); worked.secondary.push(...g.secondary);
        const swap = r.random && i >= first && i < first + count;
        if (!r.random) return `<li class="st-row st-item prog-item" data-prog="${i}"><button type="button" class="prog-del" data-act="swipe-del" data-id="${i}" tabindex="-1" aria-hidden="true"><span>Remove</span></button><div class="prog-row"><button type="button" class="kb-row" data-act="st-how" data-v="${key}" aria-label="How to do ${esc(shortName(x))}"><img src="${figOf(x)}" alt="" width="52" height="52" loading="lazy"><span><b>${esc(shortName(x))}</b><small>${sets} × ${reps}${key.startsWith('st') ? ' seconds' : ''}${note ? ` · ${note}` : ''}</small></span></button>${piMain(key) ? `<button type="button" class="btn sm" data-act="pi-swap" data-id="${r.id}" data-v="${i}" aria-label="Swap ${esc(shortName(x))} for another">Swap</button>` : ''}</div></li>`;
        return `<li${swap ? ' class="st-row"' : ''}><button type="button" class="kb-row" data-act="st-how" data-v="${key}" aria-label="How to do ${esc(shortName(x))}"><img src="${figOf(x)}" alt="" width="52" height="52" loading="lazy"><span><b>${esc(shortName(x))}</b><small>${sets} × ${reps}${key.startsWith('st') ? ' seconds' : ''}${note ? ` · ${note}` : ''}</small></span></button>${swap ? `<button type="button" class="btn sm" data-act="pi-swap" data-v="${i - first}" aria-label="Swap ${esc(shortName(x))} for another">Swap</button>` : ''}</li>`;
      }).join('');
      const primary = [...new Set(worked.primary)]; const secondary = [...new Set(worked.secondary)].filter((m) => !primary.includes(m));
      return catCard(r, `${kept.length} movement${kept.length === 1 ? '' : 's'} · about ${mins} minute${mins === 1 ? '' : 's'}`, `<p class="rec-why">${esc(r.why)}</p>
        ${r.random ? `<ul class="rec-items kb-items">${rows}</ul>` : `<ul class="rec-items kb-items prog-list" data-hold="strows" data-owner="${r.id}">${rows}</ul><p class="hint-line prog-hint">Swipe left to remove.</p>`}
        ${off.length ? `<button type="button" class="btn block" data-act="pi-restore" data-id="${r.id}">Restore removed movements</button>` : ''}
        ${catMap('Muscles used', primary, secondary)}`, topActs('pi-start', 'pi-plan', `data-id="${r.id}"`, piName(r)));
    };
    const found = piRandom(); const random = found && found.prop === (pick.props.join('-') || 'mat') && found.level === pick.level && (pick.len === 'all' || String(found.length) === pick.len) ? found : null;
    const cards = catList('pilates', 'catpi', shown, piCard);
    const propChips = `<h2 class="tb-h">Props you have</h2><div class="tb-chips" role="group" aria-label="Props you have">${PI.PROPS.map(([k, l]) => `<button type="button" class="tb-chip ${pick.props.includes(k) ? 'on' : ''}" data-act="pi-prop" data-v="${k}" aria-pressed="${pick.props.includes(k)}">${l}</button>`).join('')}</div>`;
    return `${propChips}${chips('Level', 'level', PI.LEVELS)}${chips('Length', 'len', [['all', 'All'], ...PI.LENGTHS.map((n) => [String(n), `${n} min`])])}
      <button type="button" class="btn primary block kb-surprise" data-act="pi-surprise">${random ? 'Smart Shuffle' : 'Smart Routine'}</button>
      ${random ? `<ul class="rt-list kb-random">${piCard(random)}</ul>` : `<p class="hint-line">A random, balanced routine for this level${pick.len === 'all' ? ', about 30 minutes' : ' and length'}.</p>`}
      ${ownSection('pi')}
      <p class="hint-line">${pick.props.length ? 'Uses the props you picked, plus mat movements.' : 'Mat only. Tap any props you have to add them.'} Check with a professional first if you are pregnant or have neck, back or bone concerns, and stop if anything hurts.</p>${cards}
      <button type="button" class="btn block" data-act="nav" data-view="pilates">All Pilates movements</button>
      <p class="footnote">Suggestions only, not instructor-approved programmes. Tap to open. Hold to move. Swipe left to remove. Star to save to My Routines.</p>`;
  }
  /* ---------- Your own stretch, kettlebell and Pilates routines ---------- */
  // Saved with the other routines (own: 'st' | 'kb' | 'pi'), so they also show in My Routines.
  const OWN = {
    st: { one: 'stretch', many: 'stretches', title: 'stretch routine', name: 'My stretches', sets: 2, secs: 30 },
    kb: { one: 'movement', many: 'movements', title: 'kettlebell routine', name: 'My kettlebell workout', sets: 3, reps: 10 },
    pi: { one: 'movement', many: 'movements', title: 'Pilates routine', name: 'My Pilates', sets: 1, secs: 30 },
  };
  const ownRoutines = (type) => state.routines.filter((r) => r.own === type);
  // The picture library for one type: built-in movements, then any you added yourself.
  function ownLibrary(type) {
    const L = window.NEXTREP_LIBRARY || {};
    const keys = type === 'st' ? [...stretchKeys(), ...STP.WARMUPS.flatMap((r) => r.rows.map((x) => x[0]))]
      : type === 'pi' ? [...(L.PILATES || []), ...PI.SESSIONS.flatMap((r) => r.rows.map((x) => x[0]))]
      : [...KB.keys, ...KB.ALL.flatMap((r) => (r.single || []).concat(r.pair || []).map((x) => x[0]))];
    const list = [...new Set(keys)].map((key) => { const lib = tbLib(key); return lib ? { val: key, kind: lib.kind, key, x: tbPeek(lib) } : null; }).filter(Boolean);
    const have = new Set(list.map((c) => c.x.id));
    if (type !== 'kb') state.skills.filter((x) => !have.has(x.id) && (type === 'st' ? isStretch(x) : isPilates(x))).forEach((x) => list.push({ val: `id:${x.id}`, kind: 'skills', x }));
    return list.sort((a, b) => shortName(a.x).localeCompare(shortName(b.x)));
  }
  const ownUse = (c) => (c.key ? ownItem(c.kind, null, c.key) : c.x);
  const inRoutine = (r, c) => r.items.some((it) => { const x = planFind(it); return x && (x.id === c.x.id || (c.key && x.key === c.key)); });
  function ownNewItem(type, c) {
    const d = OWN[type]; const x = ownUse(c);
    const over = { sets: d.sets, reps: d.reps || null };
    if (d.secs) over.secs = d.secs;
    if (type === 'kb') {
      if (c.key === 'tgu') over.reps = 1;
      over.rest = 60;
      const bell = KB.WEIGHTS.find((w) => kbState().bells[w]); if (bell) over.kg = bell;
    }
    return newRoutineItem(c.kind, x, over);
  }
  const ownDose = (it) => `${it.sets || 1} × ${it.secs ? `${it.secs} seconds` : it.reps || 'your reps'}${it.kg ? ` · ${fmtW(it.kg)}` : ''}`;
  function ownCard(r) {
    const d = OWN[r.own]; const open = catOpen.has(r.id); const n = r.items.length;
    const mins = Math.max(1, Math.ceil(r.items.reduce((t, it) => { const x = planFind(it); const two = x && x.key && eachSide(x.key, `:${r.id}`); return t + (it.sets || 1) * ((it.secs || 30) + 5) * (two ? 2 : 1); }, 0) / 60));
    const rows = r.items.map((it) => {
      const x = planFind(it); const name = routineName(it);
      return `<li class="st-row st-item prog-item" data-prog="${it.id}"><button type="button" class="prog-del" data-act="swipe-del" data-id="${it.id}" tabindex="-1" aria-hidden="true"><span>Remove</span></button><div class="prog-row"><button type="button" class="kb-row" data-act="own-dose" data-id="${r.id}" data-v="${it.id}" aria-label="Change ${esc(name)}"><img src="${figOf(x || {})}" alt="" width="52" height="52" loading="lazy"><span><b>${esc(name)}</b><small>${x ? ownDose(it) : 'Not in your lists, so it will be skipped'}</small></span></button><button type="button" class="btn sm" data-act="own-swap" data-id="${r.id}" data-v="${it.id}" aria-label="Swap ${esc(name)} for another">Swap</button></div></li>`;
    }).join('');
    return `<li class="card rt-card prog-item cat-item has-acts own-item ${open ? 'expanded' : ''}" data-prog="${r.id}">
      <button type="button" class="prog-row cat-head" data-act="cat-open" data-id="${r.id}" aria-expanded="${open}" aria-controls="${r.id}-body" aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"><span><b>${esc(rtName(r))}</b><small>${n} ${n === 1 ? d.one : d.many}${r.own !== 'kb' && n ? ` · about ${mins} minute${mins === 1 ? '' : 's'}` : ''}</small></span><span class="chev">${I.chev}</span></button>
      ${topActs('own-start', 'routine-plan', `data-id="${r.id}"`, rtName(r), !r.items.some(planFind))}
      <div class="cat-body" id="${r.id}-body" ${open ? '' : 'hidden'}>
        ${n ? `<ul class="rec-items kb-items prog-list" data-hold="ownrows" data-owner="${r.id}">${rows}</ul><p class="hint-line prog-hint">Tap to set ${r.own === 'kb' ? 'reps or time and weight' : 'sets and seconds'}. Swipe left to remove.</p>` : '<p class="hint-line">Nothing in it yet.</p>'}
        <button type="button" class="btn block" data-act="own-add" data-id="${r.id}">${I.plus} Add ${d.many}</button>
        <div class="rec-actions"><button type="button" class="btn" data-act="routine-edit" data-id="${r.id}">Settings</button></div></div></li>`;
  }
  // A "Create your own" box styled like the routine cards, with your saved routines under it.
  function ownSection(type) {
    const list = ownRoutines(type);
    return `<div class="card rt-card cat-item own-create"><button type="button" class="cat-head" data-act="own-new" data-v="${type}"><span><b>Create your own</b><small>Pick your own movements</small></span><span class="own-plus" aria-hidden="true">${I.plus}</span></button></div>
      ${list.length ? `<ul class="rt-list prog-list" data-hold="own${type}" aria-label="Your routines">${list.map(ownCard).join('')}</ul>` : ''}`;
  }
  function saveOwnOrder(type, ids) {
    const mine = ownRoutines(type).sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)); let i = 0;
    state.routines = state.routines.map((r) => (r.own === type ? mine[i++] : r)); save(); render();
  }
  function ownRemove(rid, id) {
    const r = findRoutine(rid); const i = r ? r.items.findIndex((x) => x.id === id) : -1; if (i < 0) return;
    const [gone] = r.items.splice(i, 1); save(); render();
    toast('Removed from routine', () => { r.items.splice(i, 0, gone); save(); render(); });
  }
  function saveOwnRows(rid, ids) { const r = findRoutine(rid); if (!r) return; r.items.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)); save(); render(); }
  const ownPickRow = (c, attrs, note) => `<li class="st-row" data-name="${esc(shortName(c.x).toLowerCase())}"><button type="button" class="kb-row" ${attrs}><img src="${figOf(c.x)}" alt="" width="52" height="52" loading="lazy"><span><b>${esc(shortName(c.x))}</b>${note ? `<small>${note}</small>` : ''}</span><i class="own-tick" aria-hidden="true"></i></button></li>`;
  const ownSearch = '<input type="search" class="own-search" data-x="search" placeholder="Search" aria-label="Search movements" autocomplete="off">';
  const ownFilter = (root) => { const s = root.querySelector('[data-x=search]'); s.oninput = () => { const q = s.value.trim().toLowerCase(); root.querySelectorAll('[data-name]').forEach((li) => { li.hidden = !li.dataset.name.includes(q); }); }; };
  // Tick any number of movements. With no routine given, this also names and creates one.
  function ownPick(type, r) {
    const d = OWN[type]; const chosen = new Set();
    const list = ownLibrary(type).filter((c) => !r || !inRoutine(r, c));
    let n = 1; while (!r && state.routines.some((x) => x.name === (n > 1 ? `${d.name} ${n}` : d.name))) n += 1;
    const suggested = n > 1 ? `${d.name} ${n}` : d.name;
    openSheet(`<div class="sheet-head"><h2 id="sheetTitle">${r ? `Add ${d.many}` : `New ${d.title}`}</h2><button type="button" class="icon-btn" data-x="close" aria-label="Close">✕</button></div>
      ${r ? '' : `<label class="field"><span>Name</span><input data-x="name" maxlength="60" placeholder="${esc(suggested)}" autocomplete="off" enterkeyhint="done"></label>`}
      ${ownSearch}<ul class="rec-items kb-items own-list">${list.map((c) => ownPickRow(c, `data-pick="${c.val}" aria-pressed="false"`)).join('')}</ul>
      <div class="own-done"><button type="button" class="btn primary block" data-x="save" disabled>Tap the ${d.many} you want</button></div>`, (root) => {
      const done = root.querySelector('[data-x=save]');
      root.querySelector('[data-x=close]').onclick = closeSheet; ownFilter(root);
      root.querySelectorAll('[data-pick]').forEach((b) => { b.onclick = () => {
        const v = b.dataset.pick; const on = !chosen.has(v); chosen[on ? 'add' : 'delete'](v); b.setAttribute('aria-pressed', on); b.classList.toggle('on', on);
        done.disabled = !chosen.size; done.textContent = chosen.size ? `${r ? 'Add' : 'Create with'} ${chosen.size} ${chosen.size === 1 ? d.one : d.many}` : `Tap the ${d.many} you want`;
      }; });
      done.onclick = () => {
        let to = r;
        if (!to) { to = { id: uid(), name: root.querySelector('[data-x=name]').value.trim() || suggested, note: '', lastStarted: '', own: type, items: [] }; state.routines.push(to); }
        const byVal = new Map(list.map((c) => [c.val, c]));
        chosen.forEach((v) => to.items.push(ownNewItem(type, byVal.get(v)))); // in the order you tapped them
        catOpen.add(to.id); save(); closeSheet(); render(); toast(r ? 'Added' : 'Saved. It is also in My Routines.');
      };
    });
  }
  function ownSwap(r, it) {
    const list = ownLibrary(r.own).filter((c) => !inRoutine(r, c));
    openSheet(`<div class="sheet-head"><h2 id="sheetTitle">Swap ${esc(routineName(it))}</h2><button type="button" class="icon-btn" data-x="close" aria-label="Close">✕</button></div>
      ${ownSearch}<ul class="rec-items kb-items own-list">${list.map((c) => ownPickRow(c, `data-pick="${c.val}"`)).join('')}</ul>`, (root) => {
      root.querySelector('[data-x=close]').onclick = closeSheet; ownFilter(root);
      root.querySelectorAll('[data-pick]').forEach((b) => { b.onclick = () => {
        const c = list.find((y) => y.val === b.dataset.pick); const x = ownUse(c);
        Object.assign(it, { kind: c.kind, ref: x.id, name: shortName(x), movement: '' }); save(); closeSheet(); render(); toast(`Swapped to ${shortName(x)}`);
      }; });
    });
  }
  function ownDoseSheet(r, it) {
    const x = planFind(it); const kb = r.own === 'kb';
    const num = (id, label, v, max, step = 1) => `<label class="field"><span id="${id}-t">${label}</span><input id="${id}" type="number" inputmode="${step === 1 ? 'numeric' : 'decimal'}" min="0" max="${max}" step="${step}" value="${v || ''}"></label>`;
    openSheet(`<h2 id="sheetTitle">${esc(routineName(it))}</h2>
      ${x ? '<button type="button" class="btn sm block plan-how" data-x="how">How to do it</button>' : ''}
      ${kb ? `<label class="field"><span>Count by</span><select id="own-mode"><option value="reps">Reps</option><option value="secs" ${it.secs ? 'selected' : ''}>Time</option></select></label>` : ''}
      <div class="row">${num('own-sets', 'Sets', it.sets, 20)}${num('own-amt', it.secs ? 'Seconds' : 'Reps', it.secs || it.reps, 900)}</div>
      ${kb ? num('own-kg', `Weight (${unitLabel()})`, it.kg ? round1(kgToDisplay(it.kg)) : '', 400, 0.5) : ''}
      <div class="sheet-actions"><button type="button" class="btn" data-x="cancel">Cancel</button><button type="button" class="btn primary" data-x="save" data-edit>Save</button></div>`, (root) => {
      const q = (s) => root.querySelector(s);
      q('[data-x=cancel]').onclick = closeSheet;
      if (x) q('[data-x=how]').onclick = () => howSheet(it.kind, x);
      if (kb) q('#own-mode').onchange = () => { const t = q('#own-mode').value === 'secs'; q('#own-amt-t').textContent = t ? 'Seconds' : 'Reps'; q('#own-amt').value = t ? it.secs || 30 : it.reps || 10; };
      q('[data-x=save]').onclick = () => {
        const n = (s, max, or) => Math.min(max, Math.max(0, Math.round(Number(q(s).value) || 0))) || or;
        const timed = kb ? q('#own-mode').value === 'secs' : true;
        it.sets = n('#own-sets', 20, it.sets || 1);
        const amt = n('#own-amt', 900, timed ? it.secs || 30 : it.reps || 10);
        if (timed) { it.secs = amt; it.reps = null; } else { delete it.secs; it.reps = amt; }
        if (kb) {
          // Timed sets get an interval timer (work plus 30 seconds); counted sets get a rest timer.
          it.every = timed ? Math.min(900, amt + 30) : 0; it.rest = timed ? 0 : 60;
          const w = Number(q('#own-kg').value); if (w > 0) it.kg = displayToKg(w); else delete it.kg;
        }
        save(); closeSheet(); render();
      };
    });
  }
  function ownAct(b) {
    const { act, v, id } = b.dataset;
    if (act === 'own-new') { ownPick(v, null); return; }
    const r = findRoutine(id); if (!r) return;
    if (act === 'own-add') { ownPick(r.own, r); return; }
    if (act === 'own-start') { startGuide(rtName(r), r.items, r); return; }
    const it = r.items.find((x) => x.id === v); if (!it) return;
    if (act === 'own-swap') ownSwap(r, it); else ownDoseSheet(r, it);
  }
  // Rows inside a Recommended card. The Body Regions and Muscles views put a heading over each area.
  function recRows(r) {
    const headed = r.id === 'due' && dueBy() !== 'exercises';
    const row = (c) => `<li><button type="button" class="ex-how" data-act="ex-how" data-kind="${c.kind}" data-id="${c.x.id}" aria-label="How to do ${esc(shortName(c.x))}"><img src="${figOf(c.x)}" alt="" width="44" height="44"><span><b>${esc(shortName(c.x))}</b>${headed ? '' : `<small>${esc(c.why)}</small>`}</span></button>${c.next ? `<button type="button" class="btn sm" data-act="rec-swap" data-id="${r.id}:${c.slot}" data-next="${c.next}" aria-label="Swap ${esc(shortName(c.x))} for another">Swap</button>` : ''}</li>`;
    if (!headed) return r.items.map(row).join('');
    return [...new Set(r.items.map((c) => c.group))].map((name) => {
      const list = r.items.filter((c) => c.group === name); const n = list[0].groupDays;
      return `<li class="due-head"><h3>${esc(name)}</h3><small>${n === null ? 'not logged yet' : `last done ${agoTxt(n)}`}</small></li>${list.map(row).join('')}`;
    }).join('');
  }
  function renderRecommended() {
    const order = recOrder(state.settings.recOrder);
    const list = recommended().sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    const logged = ['skills', 'lifts', 'wods'].some((k) => state[k].some((x) => lastTrained(k, x)));
    return `<div class="section-head"><div><h1 class="sr">Recommended</h1><p class="page-sub">${logged ? 'Picked from your log, and updated as you train' : 'Starting points until you log some training'}</p></div></div>
      ${list.length ? `<p class="hint-line prog-hint">Tap to open. Hold to move. Star to save to My Routines.</p><ul class="rt-list prog-list" data-hold="rec">${list.map((r) => { const id = `rec-${r.id}`; const open = catOpen.has(id); return `<li class="card rt-card prog-item cat-item has-acts ${open ? 'expanded' : ''}" data-prog="${r.id}">
        <button type="button" class="prog-row cat-head" data-act="cat-open" data-id="${id}" aria-expanded="${open}" aria-controls="${id}-body" aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"><span><b>${esc(r.title)}</b><small>${esc(r.why)}</small></span><span class="chev">${I.chev}</span></button>
        ${topActs('rec-start', r.id === 'wod' ? '' : 'rec-plan', `data-id="${r.id}"`, r.title)}
        ${r.id === 'wod' ? '' : starBtn(`rec:${r.id}`, r.title, r.title)}
        <div class="cat-body" id="${id}-body" ${open ? '' : 'hidden'}>${r.id === 'due' ? `<div class="due-by" role="group" aria-label="Look at">${DUE_BY.map(([k, l]) => `<button type="button" class="btn sm ${k === dueBy() ? 'on' : ''}" data-act="due-by" data-v="${k}" aria-pressed="${k === dueBy()}">${l}</button>`).join('')}</div>` : ''}<ul class="rec-items">${recRows(r)}</ul></div></li>`; }).join('')}</ul>
        <p class="footnote">Suggestions only. They use simple rules built into the app: how long since you trained each movement, how it felt, your next stages and your favourites. Star one to keep it in My Routines, where you can change its sets, reps and rest.</p>`
      : '<div class="card empty">Add some skills, body exercises or lifts to your lists to get recommendations.</div>'}`;
  }
  /* ---------- Travel Buddy: a workout for the equipment where you are (rules in travelbuddy.js) ---------- */
  const TB = window.NEXTREP_TRAVEL;
  function travel() {
    const t = state.settings.travel || (state.settings.travel = {});
    if (!TB.FOCUS.some(([k]) => k === t.focus)) t.focus = 'full';
    if (!TB.LENGTHS.some(([k]) => k === t.length)) t.length = 30;
    if (!Array.isArray(t.gear)) t.gear = [];
    if (!TB.STYLES.some(([k]) => k === t.style)) t.style = 'strength';
    if (!TB.LEVELS.some(([k]) => k === t.level)) t.level = 2;
    t.extras = Object.assign({ cool: true, low: false, pelvic: false, bone: false }, t.extras);
    if (t.draft && !Array.isArray(t.draft.items)) t.draft = null;
    return t;
  }
  const tbLib = (key) => libItems.skills.find((i) => i.key === key) || libItems.lifts.find((i) => i.key === key);
  // The user's own copy if there is one, otherwise a throwaway copy just for its name and picture.
  const tbOwn = (lib) => state[lib.kind].find((x) => x.key === lib.key) || libOwned(lib);
  const tbPeek = (lib) => tbOwn(lib) || state.removed[lib.kind].find((x) => x.key === lib.key) || lib.make();
  const tbKnown = (key) => {
    const lib = tbLib(key); if (!lib) return 0;
    const x = tbOwn(lib); const favs = state.settings.favs || [];
    if (favs.includes(`${lib.kind}:${key}`)) return 2;
    return x && x[PLAN_LOG[lib.kind]].length ? 1 : 0;
  };
  const tbUnit = (x) => unitOf((x.movements || [])[0]) || 'reps';
  const tbChip = (op, v, label, on) => `<button type="button" class="tb-chip ${on ? 'on' : ''}" data-act="tb" data-op="${op}" data-v="${v}" aria-pressed="${on}">${label}</button>`;
  const tbTitle = (d) => `${{ crossfit: 'CrossFit, ', pilates: 'Pilates, ', stretch: 'Stretch, ' }[d.style] || ''}${d.style === 'stretch' ? '' : `${TB.LEVELS.find(([k]) => k === (d.level || 2))[1]}, `}${TB.FOCUS.find(([k]) => k === d.focus)[1]}, ${TB.LENGTHS.find(([k]) => k === d.length)[1]}`;
  const TB_BLOCKS = [['warm', 'Warm-up'], ['skill', 'Strength and skill'], ['wod', 'Workout'], ['main', 'Main workout'], ['flow', 'Mat work'], ['end', 'Finisher'], ['bone', 'Impact for bone strength'], ['pelvic', 'Pelvic floor and core'], ['cool', 'Stretch cool-down']];
  const wodHead = (w) => ({ amrap: `As many rounds as possible in ${w.minutes} minutes`, emom: `Every minute on the minute for ${w.minutes} minutes`, time: `${w.rounds} rounds for time, ${w.minutes}-minute limit` })[w.format];
  const wodHow = (w) => ({ amrap: 'Do the list in order, then start again until time is up.', emom: 'Start the next exercise in the list at the top of each minute and rest for what’s left of it.', time: 'Finish every round as quickly as you can with good form.' })[w.format];
  const wodCfg = (w) => Object.assign(wodSettings(), w.format === 'amrap' ? { mode: 'amrap', amrap: w.minutes } : w.format === 'emom' ? { mode: 'emom', every: 60, rounds: w.minutes } : { mode: 'forTime', cap: w.minutes });
  // The workout in words, kept with a saved routine or today's plan.
  const tbWod = (d) => (d.wod && d.items.some((it) => it.block === 'wod') ? Object.assign({}, d.wod, { text: d.items.filter((it) => it.block === 'wod' && tbLib(it.key)).map((it) => { const lib = tbLib(it.key); const x = tbPeek(lib); const unit = lib.kind === 'skills' ? tbUnit(x) : 'reps'; return `${it.reps} ${it.reps === 1 ? unit.replace(/s$/, '') : unit} · ${shortName(x)}`; }).join('\n') }) : null);
  function renderTravel() {
    const t = travel(); const d = t.draft;
    if (!d) {
      return `<div class="section-head"><div><h1 class="sr">Travel Buddy</h1><p class="page-sub">A workout for wherever you are</p></div></div>
        <div class="card tb-form">
          <h2 class="tb-h">Style</h2><div class="tb-chips" role="group" aria-label="Style">${TB.STYLES.map(([k, l]) => tbChip('style', k, l, t.style === k)).join('')}</div>
          ${t.style === 'stretch' ? '' : `<h2 class="tb-h">Level</h2><div class="tb-chips" role="group" aria-label="Level">${TB.LEVELS.map(([k, l]) => tbChip('level', k, l, t.level === k)).join('')}</div>
          <p class="hint-line">${TB.LEVEL_NOTE[t.level]}</p>`}
          <h2 class="tb-h">Focus</h2><div class="tb-chips" role="group" aria-label="Focus">${TB.FOCUS.map(([k, l]) => tbChip('focus', k, l, t.focus === k)).join('')}</div>
          <h2 class="tb-h">Time</h2><div class="tb-chips" role="group" aria-label="Time">${TB.LENGTHS.map(([k, l]) => tbChip('length', k, l, t.length === k)).join('')}</div>
          ${t.style === 'stretch' ? '' : `<h2 class="tb-h">Extras</h2><div class="tb-chips" role="group" aria-label="Extras">${TB.EXTRAS.filter(([, , styles]) => styles.includes(t.style)).map(([k, l]) => tbChip('extra', k, l, t.extras[k])).join('')}</div>`}
          ${t.style === 'stretch' || t.style === 'pilates' ? `<p class="hint-line">No equipment needed, just a little floor space.</p>` : `${TB.GEAR.map(([title, list]) => `<h2 class="tb-h">${title}</h2><div class="tb-chips" role="group" aria-label="${title}">${list.map(([k, l]) => tbChip('gear', k, l, t.gear.includes(k))).join('')}</div>`).join('')}
          <p class="hint-line">Pick everything you can use. Bodyweight exercises are always included.</p>
          <div class="tb-quick"><button type="button" class="btn sm" data-act="tb" data-op="none">Bodyweight only</button><button type="button" class="btn sm" data-act="tb" data-op="all">Full gym</button></div>`}
          <button type="button" class="btn primary block" data-act="tb" data-op="make">Suggest a workout</button>
        </div>`;
    }
    let pair = 0;
    const row = (it, i) => {
      const lib = tbLib(it.key); if (!lib) return '';
      const x = tbPeek(lib); const name = shortName(x); const unit = lib.kind === 'skills' ? tbUnit(x) : 'reps';
      const num = (f, label, v) => `<label class="tb-num"><input type="number" inputmode="numeric" min="1" max="999" step="1" value="${v}" data-tb="${f}" data-i="${i}" aria-label="${label} for ${esc(name)}"><span>${f === 'sets' ? (v === 1 ? 'set' : 'sets') : v === 1 ? unit.replace(/s$/, '') : unit}</span></label>`;
      return `<li class="tb-item"><button type="button" class="tb-pic" data-act="ex-how" data-lib="${it.key}" tabindex="-1" aria-hidden="true"><img src="${figOf(x)}" alt="" width="48" height="48"></button><div class="tb-body"><button type="button" class="ex-how tb-name" data-act="ex-how" data-lib="${it.key}" aria-label="How to do ${esc(name)}"><b>${esc(name)}</b></button>
        <div class="tb-row">${it.area === 'cardio' || it.block === 'wod' ? '' : num('sets', 'Sets', it.sets)}${num('reps', unit, it.reps)}
        <span class="tb-btns"><button type="button" class="btn sm" data-act="tb" data-op="swap" data-v="${i}" aria-label="Swap ${esc(name)}">Swap</button><button type="button" class="icon-btn" data-act="tb" data-op="remove" data-v="${i}" aria-label="Remove ${esc(name)}">✕</button></span></div></div></li>`;
    };
    const blocks = TB_BLOCKS.map(([b, title]) => {
      const rows = d.items.map((it, i) => ({ it, i })).filter((o) => o.it.block === b); if (!rows.length) return '';
      let body = '';
      if (b === 'main') for (let i = 0; i < rows.length; i += 2) { const two = rows.slice(i, i + 2); pair += 1; body += `<h3 class="tb-pair">${two.length > 1 ? `Pair ${pair} · take turns` : `Exercise on its own`}</h3><ul class="tb-list">${two.map((o) => row(o.it, o.i)).join('')}</ul>`; }
      else body = `<ul class="tb-list">${rows.map((o) => row(o.it, o.i)).join('')}</ul>`;
      let top = '';
      if (b === 'wod' && d.wod) {
        const w = d.wod; const box = (f, label, v) => `<label class="tb-num"><input type="number" inputmode="numeric" min="1" max="${f === 'rounds' ? 50 : 180}" step="1" value="${v}" data-tbw="${f}" aria-label="${label}"><span>${label.toLowerCase()}</span></label>`;
        top = `<div class="tb-chips tb-formats" role="group" aria-label="Workout format">${TB.FORMATS.map(([k, l]) => tbChip('format', k, l, w.format === k)).join('')}</div>
          <p class="tb-wodhead">${terms(wodHead(w))}</p><p class="tb-note">${wodHow(w)}</p>
          <div class="tb-row">${w.format === 'time' ? box('rounds', 'Rounds', w.rounds) : ''}${box('minutes', 'Minutes', w.minutes)}<button type="button" class="btn sm tb-timer" data-act="tb" data-op="timer">Start workout timer</button></div>`;
      }
      return `<section class="card tb-card"><h2 class="rec-title">${b === 'flow' && d.style === 'stretch' ? 'Stretches' : title}</h2>${top}${body}</section>`;
    }).join('');
    return `<div class="section-head"><div><h1 class="sr">Travel Buddy</h1><p class="page-sub">${esc(tbTitle(d))} · change anything you like</p></div>
        <button type="button" class="btn sm" data-act="tb" data-op="back">Options</button></div>
      <div class="top-acts">${[['start', 'Start', ' primary'], ['plan', '+ Plan Today', ''], ['save', 'Save', '']].map(([op, l, c]) => `<button type="button" class="btn sm${c}" data-act="tb" data-op="${op}" ${d.items.length ? '' : 'disabled'}>${l}</button>`).join('')}</div>
      ${d.notes.map((n) => `<p class="tb-note">${esc(n)}</p>`).join('')}
      ${blocks || '<div class="card empty">No exercises left. Add one, or try a new mix.</div>'}
      <div class="tb-quick"><button type="button" class="btn" data-act="tb" data-op="add">${I.plus} Add an exercise</button><button type="button" class="btn" data-act="tb" data-op="make">New mix</button></div>
      <p class="footnote">Suggestions only. Start takes you through them now; + Plan Today keeps them for later. Exercises you don’t have yet are added to your lists when you start or save.</p>`;
  }
  // Turn the draft into routine items, adding anything that isn't in the user's lists yet.
  function tbItems(d) {
    let main = 0;
    return d.items.filter((it) => tbLib(it.key)).map((it) => {
      const lib = tbLib(it.key); const x = tbOwn(lib) || ownItem(lib.kind, null, lib.key);
      const extra = it.block === 'main' ? { pair: Math.floor(main++ / 2) + 1 } : it.block === 'wod' ? { inwod: true } : {};
      return newRoutineItem(lib.kind, x, { ...extra, sets: it.sets, reps: it.reps, rest: it.block === 'main' || it.block === 'bone' ? TB.REST[d.level || 2] : it.block === 'skill' ? TB.REST[d.level || 2] + 30 : 0 });
    });
  }
  function tbAddSheet(d) {
    const t = travel(); const have = new Set(d.items.map((it) => it.key)); const seen = new Set();
    const cf = d.style === 'crossfit'; const low = !!(d.extras && d.extras.low);
    const mat = d.style === 'pilates' ? [['pilates', 'Pilates']] : [];
    const AREAS = cf ? [['cfm', 'Conditioning'], ['cfw', 'Weights'], ['cfg', 'Bodyweight'], ['cfs', 'Strength'], ['cfk', 'Skill']] : [['squat', 'Legs'], ['hinge', 'Hips and back of the legs'], ['push', 'Pushing'], ['pull', 'Pulling'], ['core', 'Core'], ['bi', 'Biceps'], ['tri', 'Triceps'], ['calf', 'Calves'], ['cond', 'Conditioning']];
    const shown = d.style === 'stretch' ? [] : d.style === 'pilates' ? mat.concat([['pelvic', 'Pelvic floor and core']]) : AREAS.concat([['glute', 'Glutes'], ['pelvic', 'Pelvic floor and core'], ['impact', 'Impact']]);
    const groups = shown.concat([['stretch', 'Stretches']]).map(([a, title]) => [a, title, TB.candidates(a, t.gear, d.level || 2, low)])
      .concat(d.style === 'strength' || cf ? [['cardio', 'Cardio equipment', Object.entries(TB.CARDIO).filter(([g]) => t.gear.includes(g)).map(([, key]) => ({ key, reps: 10 }))]] : []);
    const html = groups.map(([area, title, list]) => {
      const rows = list.filter((c) => !have.has(c.key) && !seen.has(c.key) && tbLib(c.key)).map((c) => { seen.add(c.key); const x = tbPeek(tbLib(c.key));
        return `<li class="lib-row"><span class="lib-info"><img src="${figOf(x)}" alt="" width="40" height="40" loading="lazy"><span class="lib-main"><b>${esc(shortName(x))}</b></span></span><button type="button" class="btn sm" data-add="${c.key}" data-area="${area}" data-reps="${c.reps}" aria-label="Add ${esc(shortName(x))}">${I.plus} Add</button></li>`; });
      return rows.length ? `<h3 class="sheet-sub lib-g">${title}</h3><ul class="lib-list">${rows.join('')}</ul>` : '';
    }).join('');
    openSheet(`<div class="lib-head"><h2 id="sheetTitle">Add an exercise</h2><button type="button" class="btn sm ghost" data-x="close">Cancel</button></div>${html}`, (root) => {
      root.onclick = (e) => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.x === 'close') { closeSheet(); return; }
        const { add, area, reps } = b.dataset; if (!add) return;
        const block = area === 'stretch' ? (d.style === 'stretch' ? 'flow' : 'cool') : area === 'pilates' ? 'flow' : area === 'pelvic' ? 'pelvic' : area === 'impact' ? 'bone' : !cf ? 'main' : area === 'cfs' || area === 'cfk' ? 'skill' : 'wod';
        const order = TB_BLOCKS.map(([k]) => k);
        const at = d.items.findIndex((it) => order.indexOf(it.block) > order.indexOf(block));
        const n = block === 'wod' && area === 'cardio' ? 1 : Number(reps);
        d.items.splice(at < 0 ? d.items.length : at, 0, { key: add, area, block, sets: area === 'cardio' || block === 'cool' ? 1 : block === 'flow' || block === 'pelvic' ? 2 : 3, reps: n, base: block === 'wod' ? n : 0 });
        if (block === 'wod') TB.shape(d.wod, d.items, d.level);
        save(); closeSheet(); render(); toast('Added');
      };
    });
  }
  function travelAct(b) {
    const t = travel(); const { op, v } = b.dataset; let d = t.draft;
    const again = (sel) => { const el = document.querySelector(sel); if (el) el.focus({ preventScroll: true }); };
    if (op === 'focus' || op === 'length' || op === 'gear' || op === 'style' || op === 'level') {
      if (op === 'gear') t.gear = t.gear.includes(v) ? t.gear.filter((g) => g !== v) : t.gear.concat(v);
      else t[op] = op === 'length' || op === 'level' ? Number(v) : v;
      save(); render(); again(`[data-op="${op}"][data-v="${v}"]`); return;
    }
    if (op === 'extra') { t.extras[v] = !t.extras[v]; save(); render(); again(`[data-op="extra"][data-v="${v}"]`); return; }
    if (op === 'all' || op === 'none') { t.gear = op === 'all' ? TB.GEAR.flatMap(([, list]) => list.map(([k]) => k)) : []; save(); render(); again(`[data-op="${op}"]`); return; }
    if (op === 'make') { t.draft = TB.build(t, tbKnown); save(); render(); window.scrollTo(0, 0); return; }
    if (op === 'back') { t.draft = null; save(); render(); window.scrollTo(0, 0); return; }
    if (!d) return;
    if (op === 'add') { tbAddSheet(d); return; }
    if (op === 'format') { d.wod.format = v; TB.shape(d.wod, d.items, d.level); save(); render(); again(`[data-op="format"][data-v="${v}"]`); return; }
    if (op === 'timer') { startWod(wodCfg(d.wod)); return; }
    if (op === 'remove') {
      const i = Number(v); const [gone] = d.items.splice(i, 1); const reshape = () => { if (gone.block === 'wod') TB.shape(d.wod, d.items, d.level); save(); render(); };
      reshape();
      toast('Removed', () => { d.items.splice(i, 0, gone); reshape(); }); return;
    }
    if (op === 'swap') {
      const it = d.items[Number(v)]; if (!it) return;
      const all = it.area === 'cardio' ? Object.entries(TB.CARDIO).filter(([g]) => t.gear.includes(g)).map(([, key]) => ({ key, reps: it.reps }))  : TB.candidates(it.area, t.gear, d.level || 2, !!(d.extras && d.extras.low));
      // Stay with the chosen body area when there is something for it.
      const part = { upper: 'u', lower: 'l', core: 'c', arms: 'u', glutes: it.area.startsWith('cf') ? 'l' : 'g' }[d.focus];
      const fit = all.filter((c) => !part || !c.parts || c.parts.includes(part) || c.key === it.key);
      const list = fit.length > 1 ? fit : all;
      const used = new Set(d.items.map((x) => x.key)); const at = list.findIndex((c) => c.key === it.key);
      const ring = list.slice(at + 1).concat(list.slice(0, Math.max(0, at)));
      const next = ring.find((c) => !used.has(c.key)) || (it.area === 'cardio' ? ring[0] : null);
      if (!next) { toast('Nothing else to swap in with this equipment'); return; }
      it.key = next.key; it.reps = next.reps; if (it.block === 'wod') { it.base = next.reps; TB.shape(d.wod, d.items, d.level); } save(); render(); again(`[data-op="swap"][data-v="${v}"]`); return;
    }
    if (op === 'plan') { startRoutine({ items: tbItems(d), wod: tbWod(d), from: 'tb:' }, 'Travel Buddy'); return; }
    if (op === 'start') {
      const items = tbItems(d);
      save(); startGuide('Travel Buddy', items, { from: 'tb:', wod: tbWod(d) }); return;
    }
    if (op === 'save') {
      const names = state.routines.map((y) => y.name); const base = `Travel: ${tbTitle(d)}`; let n = base; for (let i = 2; names.includes(n); i += 1) n = `${base} ${i}`;
      const w = tbWod(d);
      const x = { id: uid(), name: n, note: d.style === 'crossfit' ? (w ? `Workout: ${wodHead(w).toLowerCase()}.` : '') : d.style === 'strength' ? 'Take turns between each pair of exercises in the main workout.' : '', lastStarted: '', items: tbItems(d), wod: w, from: 'tb:saved', sig: '' };
      state.routines.push(x); ui.rtab = 'mine'; ui.detail.routines = x.id; save(); render(); window.scrollTo(0, 0); toast('Saved to My Routines');
    }
  }
  // Keep typed sets and reps.
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset && el.dataset.tbw) {
      const d = travel().draft; if (!d || !d.wod) return;
      d.wod[el.dataset.tbw] = Math.min(el.dataset.tbw === 'rounds' ? 50 : 180, Math.max(1, Math.round(Number(el.value) || 1)));
      TB.shape(d.wod, d.items, d.level); save(); render(); return;
    } if (!el.dataset || !el.dataset.tb) return;
    const d = travel().draft; const it = d && d.items[Number(el.dataset.i)]; if (!it) return;
    if (el.dataset.tb === 'reps' && it.block === 'wod') it.base = 0;
    it[el.dataset.tb] = Math.min(el.dataset.tb === 'sets' ? 20 : 999, Math.max(1, Math.round(Number(el.value) || 1))); el.value = it[el.dataset.tb]; if (el.dataset.tb === 'reps' && it.block === 'wod') it.base = d.wod.format === 'emom' && it.area !== 'cardio' ? Math.round(it.reps / 0.8) : it.reps; save();
  });
  // The cards for one routine or session, ready to add to any day.
  function routineParts(r, name) {
    const title = name || rtName(r); const gid = uid(); let gone = 0;
    const add = [];
    r.items.forEach((it) => {
      if (!planFind(it)) { gone += 1; return; }
      add.push({ id: uid(), grp: gid, kind: it.kind, ref: it.ref, sets: it.sets, reps: it.kind === 'lifts' ? it.reps : null, movement: it.movement, my: it.kind === 'skills' && it.reps ? String(it.reps) : it.kind === 'lifts' && it.kg ? String(it.kg) : '', logged: '', build: it.build, start: '', every: it.every, rest: it.rest, loads: [], routine: true, ...(it.secs ? { secs: it.secs } : {}), ...(it.pair ? { pair: it.pair } : {}), ...(it.inwod ? { inwod: true } : {}) });
    });
    const group = { id: gid, name: title };
    if (r.wod) group.wod = r.wod;
    if (add.length && isGuided(r)) { group.guided = true; group.from = guideFrom(r); if (r.id) group.source = r.id; }
    return { add, group, gone };
  }
  // A routine or session goes into today's plan whole, as one card that can be removed on its own.
  function startRoutine(r, name) {
    if (!r) return;
    const plan = planToday(); const before = plan.items.slice(); const groups = (plan.groups || []).slice(); const prev = r.lastStarted;
    const { add, group, gone } = routineParts(r, name); const title = group.name;
    if (!add.length && !r.wod) { toast('Nothing to add'); return; }
    const sig = (list) => list.map((x) => x.ref).join();
    const same = groups.find((g) => g.name === title && sig(before.filter((x) => x.grp === g.id)) === sig(add) && (add.length || g.wod));
    const show = () => { state.settings.view = 'plan'; ui.planTab = 'today'; save(); render(); window.scrollTo(0, 0); };
    if (same) { show(); toast('Already on today’s list'); return; }
    plan.items.push(...add); plan.groups = groups.concat(group); r.lastStarted = todayISO();
    show();
    toast(`Added ${esc(title)}${gone ? ` (${gone} skipped)` : ''}`, () => { plan.items = before; plan.groups = groups; r.lastStarted = prev; save(); render(); });
  }
  const planSessions = () => { const plan = planToday(); return (plan.groups || []).filter((g) => g.wod || plan.items.some((x) => x.grp === g.id && planFind(x))); };
  function removeSession(gid) {
    const plan = planToday(); const g = (plan.groups || []).find((x) => x.id === gid); if (!g) return;
    const before = plan.items.slice(); const at = plan.groups.indexOf(g);
    plan.items = plan.items.filter((x) => x.grp !== gid); plan.groups.splice(at, 1); save(); render();
    toast(`Removed ${esc(g.name)}`, () => { plan.items = before.concat(plan.items.filter((x) => !before.includes(x))); plan.groups.splice(at, 0, g); save(); render(); });
  }
  function followSession(gid) {
    const g = planSessions().find((x) => x.id === gid); if (!g) return;
    const items = planToday().items.filter((x) => x.grp === gid).map((it) => {
      const x = planFind(it);
      if (it.kind !== 'lifts' || !x) return Object.assign({}, it, { reps: Number(it.my) || it.reps || null });
      const p = liftPlan(x, it); return Object.assign({}, it, { sets: p.sets, reps: it.reps || p.reps, kg: Number(it.my) || p.kg || 0, loads: planLoads(it, p) });
    });
    startGuide(g.name, items, { from: g.from, group: gid, id: g.source, wod: g.wod });
  }
  const planOpenSessions = new Set();
  function sessionCard(g) {
    const items = planToday().items.filter((x) => x.grp === g.id && planFind(x)); const open = planOpenSessions.has(g.id);
    const done = items.filter((x) => x.logged && planFind(x)[PLAN_LOG[x.kind]].some((e) => e.id === x.logged)).length;
    const meta = [items.length ? exCount(items.length) : '', g.wod ? 'timed workout' : '', done ? `${done} logged` : ''].filter(Boolean).join(' · ');
    return `<ul class="sess-list prog-list" data-hold="plansess"><li class="card prog-item cat-item plan-session ${open ? 'expanded' : ''}" data-prog="${g.id}"><button type="button" class="prog-del" data-act="swipe-del" data-id="${g.id}" tabindex="-1" aria-hidden="true"><span>Remove</span></button>
      <button type="button" class="prog-row cat-head sess-toggle" data-act="plan-sess" data-id="${g.id}" aria-expanded="${open}" aria-keyshortcuts="Delete"><span><b>${esc(g.name)}</b><small>${meta}</small></span><span class="chev">${I.chev}</span></button>
      <div class="sess-body" ${open ? '' : 'hidden'}>
        ${isGuided({ items }) ? `<button type="button" class="btn primary block" data-act="plan-follow" data-id="${g.id}">Start</button>` : ''}
        ${g.wod ? `<div class="sess-wod"><p class="tb-wodhead">${terms(wodHead(g.wod))}</p><p class="tb-wodlist">${esc(g.wod.text)}</p><p class="tb-note">${wodHow(g.wod)}</p><button type="button" class="btn block" data-act="plan-wod" data-id="${g.id}">Start workout timer</button></div>` : ''}
        ${items.length ? `<ul class="plan-list prog-list" data-hold="plan">${items.map(planCard).join('')}</ul>` : ''}
      </div></li></ul>`;
  }
  function planToRoutine() {
    const items = planToday().items.filter(planFind).map((it) => { const x = planFind(it); const p = it.kind === 'lifts' ? liftPlan(x, it) : null;
      return newRoutineItem(it.kind, x, { sets: p ? p.sets : it.sets || null, reps: p ? p.reps : it.kind === 'skills' ? Number(it.my) || null : null, movement: it.movement || '', build: !!it.build, every: it.every || 0, rest: it.rest || 0, ...(it.secs ? { secs: it.secs } : {}) }); });
    if (items.length) routineSheet(null, items);
  }

  // Open the usual logging screen, filled in with the plan, and link the saved entry to the card.
  function planLog(id) {
    const it = planItem(id); const x = it && planFind(it); if (!x) return;
    const existing = it.logged && x[PLAN_LOG[it.kind]].find((e) => e.id === it.logged);
    const link = (entry) => { it.logged = entry.id; if (it.routine) entry.routine = true; };
    if (it.kind === 'lifts') {
      const p = liftPlan(x, it);
      sessionSheet(x.id, existing ? existing.id : null, { sets: planLoads(it, p).map((kg) => ({ reps: p.reps, kg })), onSaved: link });
    } else if (it.kind === 'skills') {
      const p = skillPlan(x, it);
      repsSheet(x.id, existing ? existing.id : null, { movement: p.movement, sets: it.sets || 1, reps: Number(it.my) || p.reps || '', addedKg: p.addedKg, boxIn: p.boxIn, onSaved: link });
    } else resultSheet(x.id, existing ? existing.id : null, { onSaved: link });
  }

  /* ---------- WOD timer ---------- */
  // Set the timer up for a benchmark workout; it opens ready to check before starting.
  function wodTimerFor(w) {
    if (!w) return;
    const text = w.workout || ''; const mins = Number((text.match(/(\d+)[ -]?min/i) || [])[1]) || 0;
    let patch = null;
    if (w.key === 'fgb' && /each station/i.test(text)) patch = { mode: 'emom', every: 60, rounds: 17 };
    else if (/tabata/i.test(`${w.name} ${text}`)) patch = { mode: 'tabata' };
    else if (/\bemom\b|every minute/i.test(text)) patch = Object.assign({ mode: 'emom', every: 60 }, mins ? { rounds: mins } : {});
    else if (w.type === 'time') patch = { mode: 'forTime', cap: Number((text.match(/cap\D{0,10}(\d+)/i) || [])[1]) || 0 };
    else if (w.type === 'rounds' || w.type === 'reps') patch = Object.assign({ mode: 'amrap' }, mins ? { amrap: mins } : {});
    if (patch) { state.settings.wod = Object.assign(wodSettings(), patch); save(); }
    wodTimerSheet();
  }
  // For Time, AMRAP, EMOM and Tabata. Like the interval timer, times come from the clock.
  const WOD_MODES = { forTime: 'For Time', amrap: 'AMRAP', emom: 'EMOM', tabata: 'Tabata' };
  function wodSettings() {
    const s = state.settings.wod || {};
    const n = (v, d, min, max) => (v !== '' && v !== null && Number.isFinite(Number(v)) ? Math.min(max, Math.max(min, Math.round(Number(v)))) : d);
    return {
      mode: Object.prototype.hasOwnProperty.call(WOD_MODES, s.mode) ? s.mode : 'forTime',
      cap: n(s.cap, 0, 0, 180), amrap: n(s.amrap, 12, 1, 180),
      every: n(s.every, 60, 10, 900), rounds: n(s.rounds, 10, 1, 200),
      work: n(s.work, 20, 5, 600), rest: n(s.rest, 10, 0, 600), sets: n(s.sets, 8, 1, 100),
    };
  }
  const wodTotal = (c) => ({ forTime: c.cap * 60, amrap: c.amrap * 60, emom: c.every * c.rounds, tabata: c.sets * c.work + (c.sets - 1) * c.rest })[c.mode];

  function wodTimerSheet() {
    const field = (key, label, value) => `<label class="wod-field"><span>${label}</span><input type="number" inputmode="numeric" min="0" step="1" data-w="${key}" value="${value}"></label>`;
    openSheet(`<div class="sheet-head"><h2 id="sheetTitle">WOD timer</h2><button type="button" class="icon-btn" data-x="close" aria-label="Close">✕</button></div>
      <div class="seg wod-modes" role="group" aria-label="Timer type">${Object.keys(WOD_MODES).map((k) => `<button type="button" data-mode="${k}">${WOD_MODES[k]}</button>`).join('')}</div>
      <div id="wod-fields"></div><p class="hint-line" id="wod-sum" aria-live="polite"></p>
      <button type="button" class="btn primary block wod-go" data-x="start">Start</button>`, (root) => {
      const q = (x) => root.querySelector(x);
      const sum = () => {
        const c = wodSettings();
        q('#wod-sum').textContent = `${{ forTime: c.cap ? `Counts up and stops at ${clock(c.cap * 60)}.` : 'Counts up until you tap Finish.', amrap: `Counts down from ${clock(c.amrap * 60)}. Tap to count rounds.`, emom: `${c.rounds} rounds of ${clock(c.every)}, ${clock(wodTotal(c))} in total.`, tabata: `${c.sets} rounds, ${clock(wodTotal(c))} in total.` }[c.mode]} 10-second countdown first.`;
      };
      const draw = () => {
        const c = wodSettings();
        root.querySelectorAll('[data-mode]').forEach((b) => { const on = b.dataset.mode === c.mode; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
        q('#wod-fields').innerHTML = `<div class="wod-fields">${{
          forTime: field('cap', 'Time cap (minutes, 0 for none)', c.cap),
          amrap: field('amrap', 'Minutes', c.amrap),
          emom: field('everyM', 'Every: minutes', Math.floor(c.every / 60)) + field('everyS', 'and seconds', c.every % 60) + field('rounds', 'Rounds', c.rounds),
          tabata: field('work', 'Work (seconds)', c.work) + field('rest', 'Rest (seconds)', c.rest) + field('sets', 'Rounds', c.sets),
        }[c.mode]}</div>`;
        sum();
      };
      const put = (patch) => { state.settings.wod = Object.assign(wodSettings(), patch); save(); };
      q('[data-x=close]').onclick = closeSheet;
      q('.wod-modes').onclick = (e) => { const b = e.target.closest('[data-mode]'); if (!b) return; put({ mode: b.dataset.mode }); draw(); };
      q('#wod-fields').oninput = (e) => {
        const key = e.target.dataset.w; const v = e.target.value; if (!key || v === '') return;
        if (key === 'everyM' || key === 'everyS') put({ every: (Number(q('[data-w=everyM]').value) || 0) * 60 + (Number(q('[data-w=everyS]').value) || 0) });
        else put({ [key]: v });
        sum();
      };
      q('#wod-fields').onchange = draw; // show the value actually used
      q('[data-x=start]').onclick = () => { const c = wodSettings(); closeSheet(); startWod(c); };
      draw();
    });
  }

  let wod = null;
  async function wodAwake() {
    try { if (wod && navigator.wakeLock) wod.lock = await navigator.wakeLock.request('screen'); } catch (e) { /* not supported */ }
  }
  function startWod(c) {
    if (wod || timer) return;
    let audio = null;
    try { const AC = window.AudioContext || window.webkitAudioContext; audio = new AC(); audio.resume(); } catch (e) { /* silent */ }
    const el = document.createElement('div');
    el.className = 'timer wod'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'WOD timer');
    el.innerHTML = `<p class="timer-name">${WOD_MODES[c.mode]}</p><p class="timer-set" aria-live="polite"></p><p class="timer-clock"></p><p class="timer-sub"></p>
      <button type="button" class="btn primary block wod-round" data-t="round" hidden>+ Round</button>
      <button type="button" class="btn sm ghost" data-t="unround" hidden>Undo round</button>
      <button type="button" class="btn primary block wod-round" data-t="finish" hidden>Finish</button>
      <div class="timer-actions"><button type="button" class="btn" data-t="pause">Pause</button><button type="button" class="btn" data-t="reset">Reset</button><button type="button" class="btn" data-t="end">Close</button></div>`;
    document.body.appendChild(el); document.body.style.overflow = 'hidden';
    // start is when the countdown ends; pausedAt freezes the clock.
    wod = { el, c, audio, start: Date.now() + LEAD * 1000, pausedAt: 0, ready: false, done: 0, rounds: 0, seen: '', sure: '', sureT: 0, lock: null };
    wod.tick = setInterval(wodTick, 100);
    el.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-t]'); if (!b || !wod) return;
      const t = b.dataset.t; const running = !wod.ready && !wod.done;
      // Closing or resetting mid-workout takes a second tap.
      if ((t === 'end' || t === 'reset') && running && wod.sure !== t) {
        wodUnsure(); wod.sure = t; b.textContent = t === 'end' ? 'Tap again to close' : 'Tap again to reset';
        wod.sureT = setTimeout(wodUnsure, 3000); return;
      }
      wodUnsure();
      if (t === 'end') { stopWod(); return; }
      if (t === 'reset') { Object.assign(wod, { ready: true, done: 0, rounds: 0, pausedAt: 0, seen: '' }); }
      else if (t === 'pause') {
        if (wod.audio) wod.audio.resume();
        if (wod.ready) Object.assign(wod, { ready: false, start: Date.now() + LEAD * 1000 });
        else if (wod.pausedAt) { wod.start += Date.now() - wod.pausedAt; wod.pausedAt = 0; }
        else wod.pausedAt = Date.now();
        wodAwake();
      } else if (t === 'round') wod.rounds += 1;
      else if (t === 'unround') wod.rounds = Math.max(0, wod.rounds - 1);
      else if (t === 'finish') { wod.done = Math.max(1, (wod.pausedAt || Date.now()) - wod.start); wod.pausedAt = 0; beep(1175, 0.7, wod.audio); }
      wodTick();
    });
    wodAwake(); wodTick(); el.querySelector('[data-t=pause]').focus({ preventScroll: true });
  }
  function wodUnsure() {
    if (!wod) return; clearTimeout(wod.sureT); wod.sure = '';
    wod.el.querySelector('[data-t=end]').textContent = 'Close'; wod.el.querySelector('[data-t=reset]').textContent = 'Reset';
  }
  function wodTick() {
    if (!wod) return;
    const { c, el } = wod; const q = (x) => el.querySelector(x);
    const total = wodTotal(c);
    let ms = wod.ready ? 0 : wod.done || (wod.pausedAt || Date.now()) - wod.start;
    const lead = !wod.ready && !wod.done && ms < 0;
    if (!wod.done && !wod.ready && total && ms >= total * 1000) { wod.done = ms = total * 1000; wod.pausedAt = 0; beep(1175, 0.9, wod.audio); }
    const sec = Math.floor(Math.max(0, ms) / 1000);
    let head = ''; let big = ''; let sub = ''; let go = false; let key = ''; let left = 0;
    if (c.mode === 'forTime') { big = clock(sec); head = 'Go'; sub = c.cap ? `Time cap ${clock(c.cap * 60)}` : ''; key = 'on'; left = c.cap ? total - sec : 0; }
    else if (c.mode === 'amrap') { left = total - sec; big = clock(left); head = `Rounds: ${wod.rounds}`; sub = 'Time remaining'; key = 'on'; }
    else if (c.mode === 'emom') {
      const i = Math.min(c.rounds - 1, Math.floor(sec / c.every)); left = (i + 1) * c.every - sec; big = clock(left);
      head = `Round ${i + 1} of ${c.rounds}`; sub = `Total ${clock(sec)} of ${clock(total)}`; key = String(i);
    } else {
      const span = c.work + c.rest; const i = Math.min(c.sets - 1, Math.floor(sec / span)); const into = sec - i * span;
      const work = into < c.work; left = (work ? c.work : span) - into; big = clock(left);
      head = `${work ? 'Work' : 'Rest'} · round ${i + 1} of ${c.sets}`; sub = `Total ${clock(sec)} of ${clock(total)}`; key = `${i}${work}`; go = work;
    }
    if (lead) { left = Math.ceil(-ms / 1000); big = String(left); head = 'Get ready'; sub = ''; key = 'lead'; go = false; }
    if (wod.ready) { big = clock(c.mode === 'forTime' ? 0 : c.mode === 'emom' ? c.every : c.mode === 'tabata' ? c.work : total); head = 'Ready'; sub = ''; go = false; }
    if (wod.done) {
      big = clock(Math.floor(wod.done / 1000)); go = false;
      head = c.mode === 'forTime' ? (c.cap && wod.done >= total * 1000 ? 'Time cap' : 'Finished') : c.mode === 'amrap' ? `Done · ${wod.rounds} round${wod.rounds === 1 ? '' : 's'}` : 'Done';
      sub = c.mode === 'forTime' ? 'Your time' : 'Total time';
    }
    if (wod.pausedAt) sub = 'Paused';
    // Beeps: the last three seconds, then each start of work, rest or round.
    if (!wod.ready && !wod.done && !wod.pausedAt) {
      const mark = `${key}:${left}`;
      if (mark !== wod.seen) {
        const changed = key !== wod.seen.split(':')[0];
        if (changed && key !== 'lead') beep(1175, 0.5, wod.audio);
        else if (left >= 1 && left <= 3) beep(880, 0.12, wod.audio);
        wod.seen = mark;
      }
    }
    el.classList.toggle('go', go);
    const set = (x, v) => { const n = q(x); if (n.textContent !== v) n.textContent = v; };
    set('.timer-set', head); set('.timer-clock', big); set('.timer-sub', sub);
    const live = !wod.ready && !wod.done && !lead;
    q('[data-t=round]').hidden = !(live && c.mode === 'amrap');
    q('[data-t=unround]').hidden = !(c.mode === 'amrap' && wod.rounds && (live || wod.done));
    q('[data-t=finish]').hidden = !(live && c.mode === 'forTime');
    q('[data-t=pause]').hidden = !!wod.done;
    set('[data-t=pause]', wod.ready ? 'Start' : wod.pausedAt ? 'Resume' : 'Pause');
  }
  function stopWod() {
    if (!wod) return;
    clearInterval(wod.tick); clearTimeout(wod.sureT);
    if (wod.lock) wod.lock.release().catch(() => {});
    if (wod.audio) wod.audio.close().catch(() => {});
    wod.el.remove(); wod = null; document.body.style.overflow = '';
    const b = $('[data-act=timer]'); if (b) b.focus({ preventScroll: true });
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && wod) { if (wod.audio) wod.audio.resume(); wodAwake(); wodTick(); } });

  /* ---------- Interval timer ---------- */
  // Times come from the clock, not from counting ticks, so it stays right if the phone pauses the app.
  let timer = null;
  const LEAD = 10;
  function beep(freq, len, audio) {
    const a = audio || (timer && timer.audio); if (!a) return;
    const o = a.createOscillator(); const g = a.createGain();
    o.frequency.value = freq; o.type = 'square'; g.gain.value = 0.25;
    o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + len);
  }
  async function keepAwake() {
    try { if (timer && navigator.wakeLock) timer.lock = await navigator.wakeLock.request('screen'); } catch (e) { /* not supported */ }
  }
  // Skills have no weights: every set shows its reps instead.
  const timerLoads = (it, p) => (it.kind === 'lifts' ? planLoads(it, p) : Array(Math.max(1, Math.min(20, it.sets || 1))).fill(null));
  const setText = (it, p, w) => (it.kind === 'lifts' ? `${p.reps} × ${w === null ? '–' : fmtW(w)}` : Number(it.my) || p.reps ? `${Number(it.my) || p.reps} reps` : 'Your set');
  function startTimer(id) {
    const it = planItem(id); const x = it && planFind(it); if (!x || !(it.every || it.rest) || timer) return;
    const p = it.kind === 'lifts' ? liftPlan(x, it) : skillPlan(x, it);
    let audio = null;
    try { const AC = window.AudioContext || window.webkitAudioContext; audio = new AC(); audio.resume(); } catch (e) { /* silent */ }
    const el = document.createElement('div');
    el.className = 'timer'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Interval timer');
    el.innerHTML = `<p class="timer-name">${esc(shortName(x))}</p><p class="timer-set" aria-live="polite"></p><p class="timer-clock"></p><p class="timer-sub"></p>
      <div class="timer-load"><button type="button" class="btn" data-t="down" aria-label="Lighter" ${it.kind === 'lifts' ? '' : 'hidden'}>−</button><strong></strong><button type="button" class="btn" data-t="up" aria-label="Heavier" ${it.kind === 'lifts' ? '' : 'hidden'}>+</button></div>
      <p class="timer-next"></p>
      <button type="button" class="btn primary block" data-t="set" hidden></button>
      <div class="timer-actions"><button type="button" class="btn" data-t="pause">Pause</button><button type="button" class="btn" data-t="skip">${it.rest ? 'Skip rest' : 'Skip ahead'}</button><button type="button" class="btn" data-t="end">Close</button></div>
      <button type="button" class="btn primary block" data-t="log">Log these sets</button>`;
    document.body.appendChild(el); document.body.style.overflow = 'hidden';
    timer = { el, it, p, audio, every: it.every, rest: it.rest, start: Date.now() + LEAD * 1000, paused: 0, seen: '', lock: null, set: 0, until: 0 };
    if (timer.rest) el.querySelector('[data-t=log]').classList.remove('primary');
    el.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-t]'); if (!b || !timer) return;
      const t = b.dataset.t;
      if (t === 'end') stopTimer();
      else if (t === 'log') { stopTimer(); planLog(it.id); }
      else if (t === 'set') {
        // Rest mode: a set is finished, so start the rest before the next one.
        timer.set += 1; timer.paused = 0; el.querySelector('[data-t=pause]').textContent = 'Pause';
        timer.until = timer.set < timerLoads(it, p).length ? Date.now() + timer.rest * 1000 : 0;
        if (timer.audio) timer.audio.resume();
        tick();
      } else if (t === 'pause') {
        if (timer.paused) { const gap = Date.now() - timer.paused; timer.start += gap; if (timer.until) timer.until += gap; timer.paused = 0; } else timer.paused = Date.now();
        b.textContent = timer.paused ? 'Resume' : 'Pause'; tick();
      } else if (t === 'skip' && timer.rest) {
        timer.until = Date.now(); timer.paused = 0; el.querySelector('[data-t=pause]').textContent = 'Pause'; tick();
      } else if (t === 'skip') {
        const now = timer.paused || Date.now();
        const into = (now - timer.start) / 1000;
        const next = into < 0 ? 0 : (Math.floor(into / timer.every) + 1) * timer.every;
        timer.start = now - next * 1000; tick();
      } else {
        const i = Number(el.dataset.set); const loads = planLoads(it, p);
        const kg = toPlates((loads[i] || 0) + (t === 'up' ? stepKg() : -stepKg()));
        // Changing one set keeps the others as they are.
        it.loads = loads; it.build = true; it.loads[i] = kg; save(); tick();
      }
    });
    timer.id = setInterval(tick, 200);
    keepAwake(); beep(660, 0.1); tick();
    el.querySelector('[data-t=pause]').focus();
  }
  function tick() {
    if (!timer) return;
    if (timer.rest) { restTick(); return; }
    const { el, it, p, every } = timer;
    const loads = timerLoads(it, p); const n = loads.length;
    const into = ((timer.paused || Date.now()) - timer.start) / 1000;
    const lead = into < 0;
    const done = into >= n * every;
    const i = lead ? 0 : Math.min(n - 1, Math.floor(into / every));
    const left = lead ? Math.ceil(-into) : done ? 0 : Math.ceil((i + 1) * every - into);
    el.dataset.set = i;
    el.classList.toggle('go', !lead && !done && into - i * every < 2);
    const q = (s) => el.querySelector(s);
    const text = (node, v) => { if (node.textContent !== v) node.textContent = v; };
    text(q('.timer-set'), done ? 'All sets done' : lead ? `Get ready · set 1 of ${n}` : `Set ${i + 1} of ${n}`);
    text(q('.timer-clock'), clock(left));
    text(q('.timer-sub'), done ? 'Nice work. Log your sets below.' : lead ? 'until the first set' : i === n - 1 ? 'left in the last set' : `until set ${i + 2}`);
    text(q('.timer-load strong'), setText(it, p, loads[i]));
    text(q('.timer-next'), done || i === n - 1 || loads[i + 1] === null ? '' : lead ? `Then ${fmtW(loads[i + 1])}` : `Next: ${p.reps} × ${fmtW(loads[i + 1])}`);
    q('.timer-load').hidden = done; q('[data-t=pause]').hidden = done; q('[data-t=skip]').hidden = done;
    const phase = done ? 'done' : lead ? 'lead' : String(i);
    if (timer.paused) return;
    if (phase !== timer.seen) {
      if (timer.seen) { if (done) { beep(660, 0.8); if (timer.lock) timer.lock.release().catch(() => {}); } else beep(990, 0.6); }
      timer.seen = phase; timer.count = 0;
    }
    if (!done && left <= 3 && left > 0 && timer.count !== left) { timer.count = left; beep(660, 0.12); }
  }
  // Rest mode counts down only between sets; you tap when each set is done.
  function restTick() {
    const { el, it, p, rest, set } = timer;
    const loads = timerLoads(it, p); const n = loads.length;
    const done = set >= n;
    const i = Math.min(set, n - 1);
    const left = done || !timer.until ? 0 : Math.max(0, Math.ceil((timer.until - (timer.paused || Date.now())) / 1000));
    const resting = left > 0;
    el.dataset.set = i;
    el.classList.toggle('go', !done && set > 0 && !resting && Date.now() - timer.until < 2000);
    const q = (s) => el.querySelector(s);
    const text = (node, v) => { if (node.textContent !== v) node.textContent = v; };
    text(q('.timer-set'), done ? 'All sets done' : resting ? `Rest · next is set ${i + 1} of ${n}` : `Set ${i + 1} of ${n}`);
    text(q('.timer-clock'), clock(done ? 0 : resting ? left : set === 0 ? rest : 0));
    text(q('.timer-sub'), done ? 'Nice work. Log your sets below.' : resting ? 'rest left' : set === 0 ? `Do your set, then tap below to start your ${clock(rest)} rest` : 'Rest over. Go.');
    text(q('.timer-load strong'), setText(it, p, loads[i]));
    text(q('.timer-next'), done || resting || i === n - 1 || loads[i + 1] === null ? '' : `Next: ${p.reps} × ${fmtW(loads[i + 1])}`);
    text(q('[data-t=set]'), `Done set ${i + 1}`);
    q('[data-t=set]').hidden = done || resting;
    q('.timer-load').hidden = done; q('[data-t=pause]').hidden = !resting; q('[data-t=skip]').hidden = !resting;
    q('[data-t=log]').classList.toggle('primary', done);
    if (done && timer.seen !== 'done') { timer.seen = 'done'; beep(660, 0.8); if (timer.lock) timer.lock.release().catch(() => {}); return; }
    if (timer.paused || done || !timer.until) return;
    if (resting) {
      timer.seen = 'rest';
      if (left <= 3 && timer.count !== left) { timer.count = left; beep(660, 0.12); }
    } else if (timer.seen === 'rest') { timer.seen = 'go'; timer.count = 0; beep(990, 0.6); }
  }
  function stopTimer() {
    if (!timer) return;
    clearInterval(timer.id); timer.el.remove(); document.body.style.overflow = '';
    if (timer.lock) timer.lock.release().catch(() => {});
    if (timer.audio) setTimeout((a) => a.close().catch(() => {}), 300, timer.audio);
    timer = null; render();
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && timer) { if (timer.audio) timer.audio.resume(); keepAwake(); tick(); } });

  /* ---------- Export / import ---------- */
  async function deliverFile(filename, mime, content) {
    const blob = new Blob([content], { type: mime });
    try {
      const file = new File([blob], filename, { type: mime });
      if (navigator.canShare && navigator.canShare({ files: [file] }) && /Mobi|iPhone|iPad|Android/i.test(navigator.userAgent)) {
        await navigator.share({ files: [file], title: filename });
        return true;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return false;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.rel = 'noopener';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return true;
  }

  async function exportJSON() {
    const ok = await deliverFile(`rep-life-backup-${todayISO()}.json`, 'application/json', JSON.stringify(state, null, 2));
    if (ok) {
      state.settings.lastExportAt = todayISO();
      state.settings.backupSnoozeUntil = null;
      save(); render();
      toast('Backup exported');
    }
  }

  const STAGE_HEADERS = ['skill', 'stage_order', 'group', 'stage', 'criterion', 'done', 'completed_date', 'notes', 'how_to', 'demo_clip'];
  const REPS_HEADERS = ['skill', 'date', 'movement', 'reps', 'added_kg', 'note', 'box_in', 'sets', 'metres', 'seconds', 'interval_metres', 'splits'];
  const csvCell = (v) => {
    const s = String(v ?? '');
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  async function exportStagesCSV() {
    const rows = [STAGE_HEADERS.join(',')];
    state.skills.forEach((sk) => sk.stages.forEach((s, i) => {
      rows.push([sk.name, i + 1, s.group, s.name, s.criterion, s.done ? 'yes' : 'no', s.completedAt || '', s.notes, s.howTo, s.demo === null ? 'auto' : (s.demo || 'none')].map(csvCell).join(','));
    }));
    await deliverFile(`rep-life-stages-${todayISO()}.csv`, 'text/csv', rows.join('\r\n'));
  }
  async function exportRepsCSV() {
    const rows = [REPS_HEADERS.join(',')];
    state.skills.forEach((sk) => rankedReps(sk).forEach((r) => {
      rows.push([sk.name, r.date, r.movement, r.reps, Math.round(r.addedKg * 100) / 100, r.note, r.boxIn || '', r.sets ? r.sets.join('/') : '', r.metres || '', r.secs || '', r.ints ? r.ints.dist : '', r.ints ? r.ints.splits.join('/') : ''].map(csvCell).join(','));
    }));
    await deliverFile(`rep-life-best-reps-${todayISO()}.csv`, 'text/csv', rows.join('\r\n'));
  }

  const LIFT_HEADERS = ['lift', 'date', 'set', 'reps', 'weight_kg', 'est_1rm_kg', 'note', 'per_hand'];
  async function exportLiftsCSV() {
    const rows = [LIFT_HEADERS.join(',')];
    const r2 = (n) => Math.round(n * 100) / 100;
    state.lifts.forEach((l) => rankedSessions(l).forEach((s) => s.sets.forEach((x, i) => {
      rows.push([l.name, s.date, i + 1, x.reps, r2(x.kg), r2(e1rm(x.kg, x.reps)), i === 0 ? s.note : '', l.perHand ? 'yes' : 'no'].map(csvCell).join(','));
    })));
    await deliverFile(`rep-life-lift-log-${todayISO()}.csv`, 'text/csv', rows.join('\r\n'));
  }

  function parseCSV(text) {
    const rows = []; let row = []; let cell = ''; let q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) {
        if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (c === '"') q = false;
        else cell += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(cell); cell = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(cell); rows.push(row); row = []; cell = '';
      } else cell += c;
    }
    if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
    return rows.filter((r) => r.some((c) => c.trim() !== ''));
  }

  function findOrCreateSkill(name) {
    revive('skills', name);
    let sk = state.skills.find((s) => norm(s.name) === norm(name));
    if (!sk) { sk = blankSkill({ name }); state.skills.push(sk); }
    return sk;
  }

  function importCSV(text) {
    const rows = parseCSV(text.replace(/^\uFEFF/, ''));
    if (!rows.length) throw new Error('The CSV file is empty.');
    const head = rows[0].map((h) => h.trim().toLowerCase());
    const col = (n) => head.indexOf(n);
    const getter = (r) => (n) => (col(n) >= 0 ? (r[col(n)] || '').trim() : '');
    if (col('wod') >= 0) {
      const items = [];
      rows.slice(1).forEach((r) => {
        const get = getter(r); const name = get('wod'); const d = get('date');
        if (!name || !/^\d{4}-\d{2}-\d{2}/.test(d)) return;
        const type = WOD_TYPES.some(([k]) => k === get('scored_by')) ? get('scored_by') : 'time';
        const entry = { id: uid(), date: d.slice(0, 10), seconds: wholeNum(get('time_seconds')), rounds: wholeNum(get('rounds')), reps: wholeNum(get('reps')),
          kg: posNum(get('weight_kg'), 1000), rx: !/^(no|n|false|0|scaled)$/i.test(get('rx')), note: get('note') };
        const have = state.wods.find((w) => norm(w.name) === norm(name));
        if ((have && have.type !== type) || !wodValid(have || { type }, entry)) return;
        items.push({ name, type, entry });
      });
      if (!items.length) throw new Error('No valid workout results found (dates must be YYYY-MM-DD, and scoring must match the workout in the app).');
      return { kind: 'wods', items, skipped: rows.length - 1 - items.length };
    }
    if (col('lift') >= 0 && col('target_ratio') >= 0) {
      const targets = [];
      rows.slice(1).forEach((r) => {
        const get = getter(r); const name = get('lift'); if (!name) return;
        const raw = get('target_ratio');
        targets.push({ name, t: raw === '' ? null : posNum(raw, 5) });
      });
      if (!targets.length) throw new Error('No lift targets found in this file.');
      return { kind: 'ratios', targets };
    }
    if (col('date') >= 0 && (col('bodyweight_kg') >= 0 || col('waist_cm') >= 0 || col('body_fat_pct') >= 0)) {
      const entries = [];
      rows.slice(1).forEach((r) => {
        const get = getter(r);
        const date = get('date');
        if (!/^\d{4}-\d{2}-\d{2}/.test(date)) return;
        const e = { id: uid(), date: date.slice(0, 10), kg: posNum(get('bodyweight_kg'), 700), waistCm: posNum(get('waist_cm'), 400), bodyFat: posNum(get('body_fat_pct'), 80), note: get('note') };
        if (e.kg !== null || e.waistCm !== null || e.bodyFat !== null) entries.push(e);
      });
      if (!entries.length) throw new Error('No valid body-metric rows found (dates must be YYYY-MM-DD).');
      return { kind: 'body', entries };
    }
    if (col('lift') >= 0 && col('reps') >= 0 && col('weight_kg') >= 0) {
      // Lift log: consecutive rows with the same lift + date (and set numbers going up) form one session.
      const sessions = []; let cur = null;
      rows.slice(1).forEach((r) => {
        const get = getter(r);
        const reps = Math.round(Number(get('reps')));
        if (!get('lift') || !(reps > 0)) return;
        const d = get('date'); const date = /^\d{4}-\d{2}-\d{2}/.test(d) ? d.slice(0, 10) : todayISO();
        const setNo = Number(get('set')) || 0;
        if (!cur || norm(cur.lift) !== norm(get('lift')) || cur.session.date !== date || (setNo && setNo <= cur.lastSet)) {
          cur = { lift: get('lift'), perHand: /^(yes|y|true|1)$/i.test(get('per_hand')), session: { id: uid(), date, note: '', sets: [] }, lastSet: 0 };
          sessions.push(cur);
        }
        cur.lastSet = setNo || cur.lastSet + 1;
        cur.session.sets.push({ reps, kg: Math.max(0, Number(get('weight_kg')) || 0) });
        if (get('note') && !cur.session.note) cur.session.note = get('note');
      });
      return { kind: 'lifts', sessions };
    }
    if (col('skill') < 0) throw new Error('CSV needs a “skill” column (skills files) or “lift, reps, weight_kg” columns (lift log).');

    if (col('reps') >= 0 && col('stage') < 0) {
      const items = rows.slice(1).map((r) => {
        const get = getter(r);
        const reps = Math.round(Number(get('reps')));
        if (!get('skill') || !(reps > 0)) return null;
        const date = get('date');
        return { skill: get('skill'), entry: { id: uid(), date: /^\d{4}-\d{2}-\d{2}/.test(date) ? date.slice(0, 10) : todayISO(),
          movement: get('movement') || get('skill'), reps, addedKg: Math.max(0, Number(get('added_kg')) || 0), boxIn: boxNum(get('box_in')), sets: cleanSets(get('sets').split('/')), note: get('note'), ...(Number(get('metres')) > 0 ? { metres: Math.round(Number(get('metres'))) } : {}), ...(Number(get('seconds')) > 0 ? { secs: Math.round(Number(get('seconds'))) } : {}), ...(get('splits') ? { ints: cleanInts({ dist: get('interval_metres'), splits: get('splits').split('/') }) } : {}) } };
      }).filter(Boolean);
      return { kind: 'reps', items };
    }
    if (col('stage') < 0) throw new Error('CSV not recognised. Use a file exported from Rep Life: stages, best reps, lift log, body metrics, strength ratios or workout results.');
    const bySkill = new Map();
    rows.slice(1).forEach((r) => {
      const get = getter(r);
      const skillName = get('skill'); if (!skillName) return;
      const done = /^(yes|y|true|1|done|x)$/i.test(get('done'));
      const date = get('completed_date');
      if (!bySkill.has(skillName)) bySkill.set(skillName, []);
      bySkill.get(skillName).push({
        order: Number(get('stage_order')) || bySkill.get(skillName).length + 1,
        stage: { id: uid(), group: get('group'), name: get('stage') || 'Untitled stage', criterion: get('criterion'),
          done, completedAt: done ? (/^\d{4}-\d{2}-\d{2}/.test(date) ? date.slice(0, 10) : todayISO()) : null, notes: get('notes'),
          howTo: col('how_to') >= 0 ? (r[col('how_to')] || '').trim() : null,
          demo: (() => { const d = get('demo_clip').toLowerCase(); return d === 'none' ? '' : (DEMO_CLIPS[d] ? d : null); })() },
      });
    });
    return { kind: 'stages', bySkill };
  }

  function handleImportFile(file) {
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      const isJSON = /\.json$/i.test(file.name) || /^\s*[{[]/.test(text);
      try {
        if (locked && !isJSON) throw new Error('Choose a JSON backup file.');
        if (isJSON) {
          const data = JSON.parse(text);
          if (!data || !Array.isArray(data.skills)) throw new Error('This doesn’t look like a Rep Life backup.');
          const incoming = normalize(data);
          incoming.settings.view = 'home';
          const stageCount = incoming.skills.reduce((n, s) => n + s.stages.length, 0);
          const repCount = incoming.skills.reduce((n, s) => n + s.bestReps.length, 0);
          const sesCount = incoming.lifts.reduce((n, l) => n + l.sessions.length, 0);
          confirmSheet({
            title: 'Restore this backup?',
            body: `It contains ${incoming.skills.length} skills, ${stageCount} stages, ${repCount} logged reps, ${incoming.lifts.length} lifts with ${sesCount} sessions, ${incoming.body.entries.length} body-metric entries, ${incoming.wods.reduce((n, w) => n + w.results.length, 0)} workout results, and ${incoming.routines.length} routine${incoming.routines.length === 1 ? "" : "s"}. Everything currently in the app will be replaced.`,
            confirmLabel: 'Replace and restore', danger: true,
            onConfirm: () => {
              const wasLocked = !!locked; if (!unlockForRestore()) return;
              const prev = state;
              state = incoming; save(); render();
              toast('Backup restored', wasLocked ? null : () => { state = prev; save(); render(); });
            },
          });
        } else {
          const parsed = importCSV(text);
          const prev = JSON.parse(JSON.stringify(state));
          const undo = () => { state = normalize(prev); save(); render(); };
          if (parsed.kind === 'wods') {
            confirmSheet({
              title: 'Import workout results?',
              body: `${parsed.items.length} results will be added to the matching workouts (new names are created).${parsed.skipped ? ` ${parsed.skipped} rows can’t be used and will be skipped.` : ''} Exact duplicates are ignored and nothing is deleted. Weights are read as kg.`,
              confirmLabel: 'Import', onConfirm: () => {
                const same = (a, b) => ['date', 'seconds', 'rounds', 'reps', 'rx', 'note'].every((k) => a[k] === b[k]) && Math.abs((a.kg || 0) - (b.kg || 0)) < 0.01;
                parsed.items.forEach(({ name, type, entry }) => {
                  revive('wods', name);
                  let w = state.wods.find((x) => norm(x.name) === norm(name));
                  if (!w) { w = blankWod({ name, type }); state.wods.push(w); }
                  if (w.type === type && !w.results.some((x) => same(x, entry))) w.results.push(entry);
                });
                save(); render(); toast('Workout results imported', undo);
              },
            });
          } else if (parsed.kind === 'ratios') {
            confirmSheet({
              title: 'Import strength targets?',
              body: `Targets for ${parsed.targets.length} lifts will be set from the file (blank = no target). Lifts not in your list are added. Sessions are not changed.`,
              confirmLabel: 'Import', onConfirm: () => {
                parsed.targets.forEach(({ name, t }) => {
                  revive('lifts', name);
                  let l = liftByName(name);
                  if (!l) { l = blankLift({ name }); state.lifts.push(l); }
                  l.ratioTarget = t === null ? null : Math.round(t * 100) / 100;
                });
                save(); render(); toast('Targets imported', undo);
              },
            });
          } else if (parsed.kind === 'body') {
            confirmSheet({
              title: 'Import body metrics?',
              body: `${parsed.entries.length} entries will be added. Where a date already has an entry, the values in the file replace the ones on that day. Bodyweight is read as kg and waist as cm.`,
              confirmLabel: 'Import', onConfirm: () => {
                parsed.entries.forEach((e) => {
                  const cur = state.body.entries.find((x) => x.date === e.date);
                  if (!cur) state.body.entries.push(e);
                  else ['kg', 'waistCm', 'bodyFat'].forEach((k) => { if (e[k] !== null) cur[k] = e[k]; });
                  if (cur && e.note) cur.note = e.note;
                });
                state.body.entries.sort((a, b) => a.date.localeCompare(b.date));
                save(); render(); toast('Body metrics imported', undo);
              },
            });
          } else if (parsed.kind === 'lifts') {
            const setCount = parsed.sessions.reduce((n, x) => n + x.session.sets.length, 0);
            confirmSheet({
              title: 'Import lift log?',
              body: `${parsed.sessions.length} sessions (${setCount} sets) will be added to the matching lifts (new lift names are created). Nothing is deleted. Weights are read as kg.`,
              confirmLabel: 'Import', onConfirm: () => {
                parsed.sessions.forEach(({ lift, perHand, session }) => {
                  revive('lifts', lift);
                  let l = liftByName(lift);
                  if (!l) { l = blankLift({ name: lift, perHand }); state.lifts.push(l); }
                  l.sessions.push(session);
                });
                save(); render(); toast('Lift log imported', undo);
              },
            });
          } else if (parsed.kind === 'reps') {
            confirmSheet({
              title: 'Import best reps?',
              body: `${parsed.items.length} entries will be added to the matching skills (new skill names are created). Nothing is deleted. Added weight is read as kg.`,
              confirmLabel: 'Import', onConfirm: () => {
                parsed.items.forEach(({ skill, entry }) => { const sk = findOrCreateSkill(skill); sk.bestReps.push(entry); markPracticed(sk, entry.date); });
                save(); render(); toast('Best reps imported', undo);
              },
            });
          } else {
            const names = [...parsed.bySkill.keys()];
            confirmSheet({
              title: 'Import stages from CSV?',
              body: `Stages for ${names.map((n) => '“' + esc(n) + '”').join(', ')} will be replaced with the ${[...parsed.bySkill.values()].reduce((n, a) => n + a.length, 0)} stages in the file. Other skills stay as they are; new skill names are added. Logged reps are kept.`,
              confirmLabel: 'Import', onConfirm: () => {
                parsed.bySkill.forEach((list, name) => {
                  list.sort((a, b) => a.order - b.order);
                  const target = findOrCreateSkill(name);
                  target.stages = list.map((x) => {
                    if (x.stage.howTo === null) x.stage.howTo = defaultHowTo(target.key, x.stage.name);
                    return x.stage;
                  });
                });
                save(); render(); toast('CSV imported', undo);
              },
            });
          }
        }
      } catch (e) {
        openSheet(`<h2 id="sheetTitle">Couldn’t import</h2><p class="muted">${esc(e.message || 'The file could not be read.')}</p>
          <div class="sheet-actions"><button class="btn primary" data-x="ok">OK</button></div>`,
          (root) => { root.querySelector('[data-x=ok]').onclick = closeSheet; });
      }
    };
    reader.readAsText(file);
  }

  function dataSheet() {
    const last = state.settings.lastExportAt; const due = last && daysBetween(last, todayISO()) >= BACKUP_INTERVAL_DAYS;
    openSheet(`
      <div class="sheet-head"><h2 id="sheetTitle">Settings</h2><button type="button" class="icon-btn" data-x="x" aria-label="Close">✕</button></div>
      <h3 class="sheet-sub">Backup</h3>
      <div class="kv"><span>Last backup</span><b>${last ? `${esc(fmtDate(last))} · ${esc(relDays(last))}` : 'Never'}</b></div>
      ${last ? `<div class="kv"><span>Next backup</span><b ${due ? 'class="warn"' : ''}>${due ? 'Due now' : esc(fmtDate(addDays(last, BACKUP_INTERVAL_DAYS)))}</b></div>` : ''}
      <p class="muted">Your data lives only in this browser. Export a backup weekly so nothing is lost.</p>
      <button class="btn primary block" data-x="json">Export backup</button>
      ${meSettings()}
      <details class="set-sec" name="settings"><summary><h3 class="sheet-sub">Appearance</h3>${I.chev}</summary><div class="set-body">
      <div class="theme-pick" role="group" aria-label="Appearance">${THEMES.map(([k, l]) => `<button type="button" class="btn ${k === themeChoice() ? 'on' : ''}" data-theme-pick="${k}" aria-pressed="${k === themeChoice()}">${l}</button>`).join('')}</div>
      <p class="muted">Auto follows your device’s light or dark setting.</p>
      ${swatchRow('lightAccent', 'Light colour')}
      ${swatchRow('accent', 'Dark colour')}
      <h3 class="sheet-sub">Background</h3>
      <div class="banner-pick" role="group" aria-label="Background">${BANNERS.map(([k, l]) => `<button type="button" class="btn ${k === banner() ? 'on' : ''}" data-banner-pick="${k}" aria-pressed="${k === banner()}"><i class="${k ? `has-bg bg-${k}` : ''}" aria-hidden="true"></i><span>${l}</span></button>`).join('')}</div>
      </div></details>
      <details class="set-sec" name="settings"><summary><h3 class="sheet-sub">Arrange Header Categories</h3>${I.chev}</summary><div class="set-body">
      <p class="muted">Hold to move. The top of this list is the left-most button. Home is the house button in the top-right corner.</p>
      <ol class="tab-order prog-list" data-hold="tabs">${tabOrderRows()}</ol>
      <button type="button" class="btn sm ghost block" data-x="taborder">Reset to original order</button>
      </div></details>
      <details class="set-sec" name="settings"><summary><h3 class="sheet-sub">Import and spreadsheets</h3>${I.chev}</summary><div class="set-body">
      <div class="kv"><span>Storage</span><b>${store.persistent ? 'Saved on this device' : 'Temporary (blocked here)'}</b></div>
      <div class="kv"><span>Weights</span><b>Stored in kg · shown in ${unitLabel()}</b></div>
      <div class="divider"></div>
      <div class="stack">
        <button class="btn block" data-x="import">Import a backup or CSV…</button>
        <button class="btn block" data-x="csv">Export stages as CSV</button>
        <button class="btn block" data-x="csvr">Export best reps as CSV</button>
        <button class="btn block" data-x="csvl">Export lift log as CSV</button>
        <button class="btn block" data-x="csvb">Export body metrics as CSV</button>
        <button class="btn block" data-x="csvs">Export strength ratios as CSV</button>
        <button class="btn block" data-x="csvw">Export workout results as CSV</button>
      </div>
      </div></details>
      <button class="btn ghost block set-close" data-x="close">Close</button>
    `, (root) => {
      // One section open at a time; keep the tapped heading on screen when the one above closes.
      const secs = root.querySelectorAll('.set-sec');
      secs.forEach((d) => { d.ontoggle = () => {
        if (!d.open) return;
        secs.forEach((o) => { if (o !== d) o.open = false; });
        const box = root.closest('.sheet'); const head = root.querySelector('.sheet-head');
        const gap = d.getBoundingClientRect().top - (head ? head.getBoundingClientRect().bottom : box.getBoundingClientRect().top);
        if (gap < 0) box.scrollTop += gap;
      }; });
      root.querySelectorAll('[data-theme-pick]').forEach((b) => {
        b.onclick = () => {
          state.settings.theme = b.dataset.themePick; save(); render();
          root.querySelectorAll('[data-theme-pick]').forEach((o) => { const on = o === b; o.classList.toggle('on', on); o.setAttribute('aria-pressed', on); });
        };
      });
      root.querySelectorAll('[data-banner-pick]').forEach((b) => {
        b.onclick = () => {
          state.settings.banner = b.dataset.bannerPick; save(); render();
          root.querySelectorAll('[data-banner-pick]').forEach((o) => { const on = o === b; o.classList.toggle('on', on); o.setAttribute('aria-pressed', on); });
        };
      });
      root.querySelectorAll('[data-accent-pick]').forEach((b) => {
        b.onclick = () => {
          state.settings[b.dataset.accentFor] = b.dataset.accentPick; save(); render();
          root.querySelectorAll(`[data-accent-for="${b.dataset.accentFor}"]`).forEach((o) => { const on = o === b; o.classList.toggle('on', on); o.setAttribute('aria-pressed', on); });
        };
      });
      const orderList = (hold, key, clean, rows, reset) => {
        const set = (order) => { state.settings[key] = clean(order); save(); render(); root.querySelector(`[data-hold=${hold}]`).innerHTML = rows(); };
        HOLD_LISTS[hold] = { save: set };
        root.querySelector(`[data-x=${reset}]`).onclick = () => set();
      };
      orderList('tabs', 'tabOrder', tabOrder, tabOrderRows, 'taborder');
      wireMe(root);
      root.querySelector('[data-x=json]').onclick = () => { closeSheet(); exportJSON(); };
      root.querySelector('[data-x=csv]').onclick = () => { closeSheet(); exportStagesCSV(); };
      root.querySelector('[data-x=csvr]').onclick = () => { closeSheet(); exportRepsCSV(); };
      root.querySelector('[data-x=csvl]').onclick = () => { closeSheet(); exportLiftsCSV(); };
      root.querySelector('[data-x=csvb]').onclick = () => { closeSheet(); exportBodyCSV(); };
      root.querySelector('[data-x=csvs]').onclick = () => { closeSheet(); exportRatiosCSV(); };
      root.querySelector('[data-x=csvw]').onclick = () => { closeSheet(); exportWodsCSV(); };
      root.querySelector('[data-x=import]').onclick = () => { $('#importFile').value = ''; $('#importFile').click(); }; // Settings stays open behind the file list
      root.querySelector('[data-x=close]').onclick = closeSheet;
      root.querySelector('[data-x=x]').onclick = closeSheet;
    });
  }

  $('#importFile').addEventListener('change', (e) => { const f = e.target.files && e.target.files[0]; if (f) handleImportFile(f); });
  $('#dataBtn').addEventListener('click', dataSheet);
  $('#nav').addEventListener('scroll', navFade, { passive: true });
  window.addEventListener('resize', navFade);

  /* ---------- Hold to move, swipe left to remove (shared by every list marked data-hold) ---------- */
  // A list with save(ids) can be reordered by holding; one with remove(id) can be swiped.
  (() => {
    const HOLD = 400, SLOP = 9, OPEN = 96;
    let g = null; let open = null; let swallow = 0;
    const listOf = (li) => HOLD_LISTS[li.parentNode?.dataset.hold] || {};
    const at = () => (g.sc ? g.sc.scrollTop : window.scrollY); // Settings scrolls inside its own panel
    const rowOf = (li) => li.querySelector('.prog-row');
    const slide = (li, x, anim) => { li.classList.toggle('sliding', !anim); rowOf(li).style.transform = x ? `translateX(${x}px)` : ''; const del = li.querySelector('.prog-del'); del.style.width = `${Math.max(OPEN, -x)}px`; if (li.matches('.cat-item')) del.style.height = `${rowOf(li).offsetHeight}px`; };
    const shut = () => { if (!open) return; const li = open; open = null; li.classList.remove('open', 'far'); if (li.isConnected) slide(li, 0, true); };
    const stop = () => { if (!g) return; clearTimeout(g.t); cancelAnimationFrame(g.raf); g = null; };

    function lift() {
      if (!g || !g.li.isConnected) { stop(); return; }
      shut(); g.mode = 'move';
      g.items = [...g.li.parentNode.children].filter((el) => el.matches('.prog-item')); g.from = g.items.indexOf(g.li); g.to = g.from;
      g.box = g.items.map((el) => { const q = el.getBoundingClientRect(); return { top: q.top + at(), h: q.height, left: q.left, w: q.width }; });
      g.across = !!listOf(g.li).across; g.x0 = g.x;
      g.gap = g.box.length > 1 ? Math.max(0, Math.min(...g.box.slice(1).map((q, i) => q.top - g.box[i].top - g.box[i].h))) : 0; g.y0 = g.y + at();
      g.li.parentNode.classList.add('moving'); g.li.classList.add('lifted');
      const sel = window.getSelection && window.getSelection(); if (sel) sel.removeAllRanges();
      const tick = () => { // scroll when the finger is near the top or bottom of the screen
        if (!g || g.mode !== 'move' || g.across) return;
        const top = (g.sc ? g.sc.querySelector('.sheet-head') || g.sc : $('.topbar')).getBoundingClientRect().bottom + 50; const low = window.innerHeight - 70;
        const last = g.box[g.box.length - 1]; // only while more of the list is out of sight
        const above = g.box[0].top - at() < top - 40; const below = last.top + last.h - at() > window.innerHeight - 24;
        const v = g.y < top && above ? -Math.min(12, (top - g.y) / 5) : g.y > low && below ? Math.min(12, (g.y - low) / 5) : 0;
        if (v) { (g.sc || window).scrollBy(0, v); drag(); }
        g.raf = requestAnimationFrame(tick);
      };
      drag(); tick();
    }
    function dragAcross() {
      const b = g.box; const me = b[g.from]; const last = b[b.length - 1];
      const dx = Math.max(b[0].left - me.left, Math.min(last.left + last.w - me.w - me.left, g.x - g.x0));
      const near = me.left + dx; const far = near + me.w; g.to = g.from;
      b.forEach((q, i) => { const mid = q.left + q.w / 2; if (i < g.from && near < mid) g.to = Math.min(g.to, i); if (i > g.from && far > mid) g.to = i; });
      const step = b.length > 1 ? b[1].left - b[0].left : 0;
      g.li.style.transform = `translateX(${dx}px) scale(1.08)`;
      g.items.forEach((el, i) => { if (i === g.from) return;
        const by = i < g.from && i >= g.to ? step : i > g.from && i <= g.to ? -step : 0; el.style.transform = by ? `translateX(${by}px)` : ''; });
    }
    function drag() {
      if (g.across) { dragAcross(); return; }
      const b = g.box; const me = b[g.from]; const last = b[b.length - 1];
      const dy = Math.max(b[0].top - me.top, Math.min(last.top + last.h - me.h - me.top, g.y + at() - g.y0));
      const up = me.top + dy; const down = up + me.h; g.to = g.from;
      b.forEach((q, i) => { const mid = q.top + q.h / 2; if (i < g.from && up < mid) g.to = Math.min(g.to, i); if (i > g.from && down > mid) g.to = i; });
      g.li.style.transform = `translateY(${dy}px) scale(1.02)`;
      g.items.forEach((el, i) => { if (i === g.from) return;
        const by = i < g.from && i >= g.to ? me.h + g.gap : i > g.from && i <= g.to ? -me.h - g.gap : 0; el.style.transform = by ? `translateY(${by}px)` : ''; });
    }

    function begin(target, x, y) {
      stop(); swallow = 0;
      if (open && !open.isConnected) open = null; // the list was redrawn since
      const li = target.closest && target.closest('.prog-item');
      if (open && open !== li) { shut(); if (li) swallow = Date.now() + 700; return; }
      if (!li || target.closest('.prog-del, input, select, textarea')) return; // typing and pickers work as usual
      if (li.matches('.cat-item') && !target.closest('.cat-head')) return; // an open card is moved by its header
      g = { li, sc: li.closest('.sheet'), x0: x, y0: y, x, y, mode: '', base: open === li ? -OPEN : 0, w: li.offsetWidth };
      if (listOf(li).save && (!li.matches('.plan-item, .cat-item') || target.closest('.plan-head, .cat-head')) && !(li.matches('.dash-item') && target.closest('.dash-head button'))) g.t = setTimeout(lift, HOLD);
    }
    // Returns true when the gesture is ours, so the page should not scroll.
    function move(x, y) {
      if (!g) return false;
      g.x = x; g.y = y;
      const dx = x - g.x0; const dy = y - g.y0;
      if (!g.mode) {
        if (Math.abs(dx) < SLOP && Math.abs(dy) < SLOP) return false;
        if (Math.abs(dy) >= Math.abs(dx) || (dx > 0 && !g.base) || !listOf(g.li).remove) { stop(); return false; } // scrolling
        clearTimeout(g.t); g.mode = 'swipe';
      }
      if (g.mode === 'move') { drag(); return true; }
      g.pos = Math.min(0, g.base + dx); g.li.classList.add('open'); g.li.classList.toggle('far', !listOf(g.li).tapOnly && -g.pos > g.w * 0.55); slide(g.li, g.pos);
      return true;
    }
    function end(cancelled) {
      if (!g) return false;
      const { li, mode, items, from, to, pos, w, base } = g; stop();
      if (!mode) { if (base && !cancelled) { shut(); swallow = Date.now() + 700; } return false; }
      swallow = Date.now() + 700;
      if (mode === 'move') {
        const ids = items.map((el) => el.dataset.prog);
        items.forEach((el) => { el.style.transform = ''; }); li.classList.remove('lifted'); li.parentNode?.classList.remove('moving');
        if (!cancelled && to !== from) { ids.splice(to, 0, ids.splice(from, 1)[0]); listOf(li).save(ids, li.parentNode); }
      } else if (!cancelled && !listOf(li).tapOnly && -pos > w * 0.55) {
        open = null; slide(li, -w, true); const id = li.dataset.prog; const { remove } = listOf(li); const ul = li.parentNode; setTimeout(() => remove(id, ul), 180);
      } else if (!cancelled && -pos > OPEN / 2) { open = li; li.classList.remove('far'); slide(li, -OPEN, true); } else { open = li; shut(); }
      return true;
    }

    // Two-finger sideways swipe on a trackpad: no click needed. It ends when the events stop,
    // and the rest of that swipe's momentum is ignored so it can't remove the next row too.
    let wh = null;
    function wheelDone() {
      const w = wh; wh = null; if (!w || w.done || !w.li.isConnected) return;
      open = w.li;
      if (-w.pos > OPEN / 2) { w.li.classList.remove('far'); slide(w.li, -OPEN, true); } else shut();
    }
    const wheelWait = () => { clearTimeout(wh.t); wh.t = setTimeout(wheelDone, 180); };
    document.addEventListener('wheel', (e) => {
      if (g || e.ctrlKey) return;
      const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (!wh) {
        const li = sideways && e.target.closest?.('.prog-item');
        if (!li || !listOf(li).remove || e.target.closest('input, select, textarea') || (li.matches('.cat-item') && !e.target.closest('.cat-head'))) return;
        if (open && !open.isConnected) open = null;
        if (open !== li && e.deltaX <= 0) return; // nothing to close
        const pos = open === li ? -OPEN : 0;
        if (open && open !== li) shut();
        wh = { li, pos, w: li.offsetWidth, done: false };
      }
      wheelWait();
      if (wh.done || !wh.li.isConnected) { if (sideways && e.cancelable) e.preventDefault(); return; }
      if (e.cancelable) e.preventDefault();
      const { li, w } = wh; const { remove, tapOnly } = listOf(li);
      wh.pos = Math.max(-w, Math.min(0, wh.pos - e.deltaX * (e.deltaMode === 1 ? 16 : 1)));
      li.classList.add('open'); li.classList.toggle('far', !tapOnly && -wh.pos > w * 0.6); slide(li, wh.pos);
      if (!tapOnly && -wh.pos > w * 0.6) {
        wh.done = true; open = null; slide(li, -w, true);
        const id = li.dataset.prog; const ul = li.parentNode; setTimeout(() => remove(id, ul), 180);
      }
    }, { passive: false });
    // Touch. touchmove must not be passive, or the page would scroll under the finger.
    document.addEventListener('touchstart', (e) => { if (e.touches.length > 1) { end(true); return; } begin(e.target, e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    document.addEventListener('touchmove', (e) => { if (g && move(e.touches[0].clientX, e.touches[0].clientY) && e.cancelable) e.preventDefault(); }, { passive: false });
    document.addEventListener('touchend', (e) => { if (end(false) && e.cancelable) e.preventDefault(); }, { passive: false });
    document.addEventListener('touchcancel', () => end(true));
    // Mouse and trackpad.
    document.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button === 0) begin(e.target, e.clientX, e.clientY); });
    document.addEventListener('pointermove', (e) => { if (g && e.pointerType === 'mouse') move(e.clientX, e.clientY); });
    document.addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse') end(false); });
    document.addEventListener('dragstart', (e) => { if (e.target.closest?.('.prog-item') && !e.target.closest('input, select, textarea')) e.preventDefault(); });
    document.addEventListener('contextmenu', (e) => { if (e.target.closest?.('.prog-item') && !e.target.closest('input, select, textarea')) e.preventDefault(); });
    // The tap that ends a hold or swipe must not open the exercise.
    document.addEventListener('click', (e) => { if (Date.now() < swallow && e.target.closest('.prog-row, .dash-item, .tool-item')) { swallow = 0; e.preventDefault(); e.stopPropagation(); } }, true);
    // Keyboard: Alt with the arrows moves, Delete removes.
    document.addEventListener('keydown', (e) => {
      const li = e.target.matches?.('.prog-row, .stage-tap, .st-item .kb-row') && e.target.closest('.prog-item'); if (!li) return; // not from a field inside a card
      const ids = [...li.parentNode.children].filter((el) => el.matches('.prog-item')).map((el) => el.dataset.prog); const id = li.dataset.prog; const i = ids.indexOf(id);
      if (e.key === 'Delete' || e.key === 'Backspace') { if (listOf(li).remove) { e.preventDefault(); listOf(li).remove(id, li.parentNode); } return; }
      const to = !e.altKey ? -1 : e.key === 'ArrowUp' ? i - 1 : e.key === 'ArrowDown' ? i + 1 : -1;
      if (!listOf(li).save || to < 0 || to >= ids.length) return;
      e.preventDefault(); ids.splice(to, 0, ids.splice(i, 1)[0]); const hold = li.parentNode.dataset.hold; listOf(li).save(ids, li.parentNode); $(`[data-hold="${hold}"] [data-prog="${CSS.escape(id)}"]`).querySelector('.stage-tap, button.prog-row, .prog-row').focus();
    });
  })();

  // Removing from Plan Today, Favourites or a routine, by swipe or keyboard. Each can be undone.
  function removePlanItem(id) {
    const items = planToday().items; const i = items.findIndex((x) => x.id === id); if (i < 0) return;
    const [gone] = items.splice(i, 1); save(); render();
    toast('Removed from today', () => { items.splice(i, 0, gone); save(); render(); });
  }
  // Empties today's list in one tap. Anything already logged stays in the history.
  function clearPlan() {
    const plan = planToday(); const before = plan.items; const w = plan.wod; const groups = plan.groups || []; if (!before.length && !w && !groups.length) return;
    plan.items = []; plan.groups = []; delete plan.wod; save(); render();
    toast('List cleared', () => { plan.items = before.concat(plan.items); plan.groups = groups.concat(plan.groups || []); if (w && !plan.wod) plan.wod = w; save(); render(); });
  }
  function savePlanOrder(ids) {
    const plan = planToday(); const next = ids.map(planItem).filter(Boolean); let n = 0;
    plan.items = plan.items.map((x) => (ids.includes(x.id) ? next[n++] : x)); save(); render();
  }
  function removeFav(id) {
    const before = state.settings.favs || []; if (!before.includes(id)) return;
    state.settings.favs = before.filter((x) => x !== id); save(); render();
    toast('Removed from Favourites', () => { state.settings.favs = before; save(); render(); });
  }
  function removeRoutineItem(id) {
    const r = findRoutine(ui.detail.routines); const i = r ? r.items.findIndex((x) => x.id === id) : -1; if (i < 0) return;
    const [gone] = r.items.splice(i, 1); save(); render();
    toast('Removed from routine', () => { r.items.splice(i, 0, gone); save(); render(); });
  }
  function saveRoutineOrder(ids) {
    const r = findRoutine(ui.detail.routines); if (!r) return;
    r.items.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)); save(); render();
  }

  // Deleting logged history or a stage. Each can be undone.
  function dropFrom(list, item, said) {
    const i = list.indexOf(item); if (i < 0) return;
    list.splice(i, 1); save(); closeSheet(); render();
    toast(said, () => { list.splice(i, 0, item); save(); render(); });
  }
  function deleteSession(l, e) { if (l && e) dropFrom(l.sessions, e, 'Session deleted'); }
  function deleteResult(w, e) { if (w && e) dropFrom(w.results, e, 'Result deleted'); }
  function deleteBodyEntry(e) { if (e) dropFrom(state.body.entries, e, 'Entry deleted'); }
  function deleteRep(sk, e) {
    const i = sk ? sk.bestReps.indexOf(e) : -1; if (i < 0) return;
    const prevLog = sk.practiceLog.slice();
    sk.bestReps.splice(i, 1);
    unmarkIfEmpty(sk, e.date);
    save(); closeSheet(); render();
    toast('Entry deleted', () => { sk.bestReps.splice(i, 0, e); sk.practiceLog = prevLog; save(); render(); });
  }
  // The edit list shows one tab's lifts or machines; only their places in the full list change.
  function saveLiftOrder(ids) {
    const next = ids.map(findLift).filter(Boolean); let n = 0;
    state.lifts = state.lifts.map((l) => (ids.includes(l.id) ? next[n++] : l)); save(); render();
  }

  /* ---------- Event delegation ---------- */
  document.addEventListener('change', (e) => {
    const f = e.target.closest('[data-plan]');
    if (f) {
      const it = planItem(f.dataset.id); if (!it) return;
      const k = f.dataset.plan; const v = f.value.trim();
      if (k === 'sets' || k === 'reps') { it[k] = Math.min(999, Math.max(0, Math.round(Number(v) || 0))) || null; if (it.kind === 'lifts') it.my = ''; it.loads = []; }
      else if (k === 'build') { it.build = v === '1'; it.loads = []; }
      else if (k === 'every') { it.every = Number(v) || 0; if (it.every) it.rest = 0; }
      else if (k === 'rest') { it.rest = Number(v) || 0; if (it.rest) it.every = 0; }
      else if (k === 'load') {
        it.loads = it.loads || [];
        if (Number(f.dataset.i) === 0) it.start = v === '' ? '' : String(displayToKg(Math.max(0, Number(v) || 0)));
        it.loads[Number(f.dataset.i)] = v === '' ? null : displayToKg(Math.max(0, Number(v) || 0));
      }
      else if (k === 'movement') { it.movement = v; it.my = ''; }
      else if (it.kind === 'lifts') {
        // With "Build up" on, the box holds the first set's weight; otherwise it is every set's weight.
        it[it.build ? 'start' : 'my'] = v === '' ? '' : String(displayToKg(Math.max(0, Number(v) || 0))); it.loads = [];
      }
      else it.my = v;
      // Redraw after the tap that moved focus away has landed, so it isn't swallowed.
      save(); setTimeout(() => { if ($('#sheet').hidden) render(); }, 250);
      return;
    }
    const el = e.target.closest('[data-change]'); if (!el) return;
    if (el.dataset.change === 'bm-strength') { state.body.strengthLift = el.value; save(); render(); }
  });
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const { act, skill, stage, lift } = b.dataset;
    switch (act) {
      case 'nav':
        ui.fromHome = false; ui.listEdit = ''; ui.liftEditing = false; if (b.dataset.view === 'plan') { ui.planTab = 'today'; ui.planW = 0; ui.planDay = ''; }
        if (state.settings.view !== b.dataset.view || ui.detail[b.dataset.view] || (b.dataset.view === 'wods' && ui.cardioOpen)) { ui.cardioOpen = ''; ui.detail[b.dataset.view] = null; state.settings.view = b.dataset.view; save(); render(); window.scrollTo(0, 0); }
        break;
      case 'detail': ui.fromHome = false; ui.detail[viewOf(b.dataset.kind, b.dataset.id)] = b.dataset.id; ui.gridY = window.scrollY; render(); window.scrollTo(0, 0); $('.back-btn').focus({ preventScroll: true }); break;
      // From the dashboard: open a skill, lift or workout; its back button returns here.
      case 'go': goFromHome(b.dataset.kind, b.dataset.id, b.dataset.tab, b.dataset.k); break;
      case 'week-today':
        ui.week = 0; render(); $('[data-act=calendar]').focus({ preventScroll: true });
        break;
      case 'calendar': calendarSheet(); break;
      case 'calculator': calculatorSheet(); break;
      case 'timer': wodTimerSheet(); break;
      case 'wod-timer': wodTimerFor(findWod(b.dataset.wod)); break;
      case 'lt-day': {
        const { d } = b.dataset; ui.ltOpen = ui.ltOpen === d ? '' : d; render();
        const again = document.querySelector(`[data-act="lt-day"][data-d="${d}"]`); if (again) again.focus({ preventScroll: true });
        break;
      }
      case 'week-day':
        ui.pick = ui.pick === b.dataset.d ? '' : b.dataset.d; render(); $(`[data-act=week-day][data-d="${b.dataset.d}"]`).focus({ preventScroll: true });
        break;
      case 'prog-remove': hideProg(b.dataset.id); break;
      case 'prog-off': progOffSheet(); break;
      case 'toggle-milestones': case 'toggle-prs': case 'toggle-favs': {
        const key = { 'toggle-milestones': 'msClosed', 'toggle-prs': 'prsClosed', 'toggle-favs': 'favsClosed' }[b.dataset.act];
        state.settings[key] = !state.settings[key]; save(); render();
        $(`[data-act=${b.dataset.act}]`).focus({ preventScroll: true });
        break;
      }
      case 'week':
        ui.week = Math.min(0, ui.week + Number(b.dataset.dir)); render();
        { const f = document.querySelector(`[data-act=week][data-dir="${b.dataset.dir}"]:not(:disabled)`) || document.querySelector('[data-act=week]'); f.focus({ preventScroll: true }); }
        break;
      case 'list-edit': ui.listEdit = ui.listEdit ? '' : state.settings.view; render(); $('[data-act=list-edit]').focus({ preventScroll: true }); break;
      // The minus button while editing the list: no question asked, because the history is kept and Undo is offered.
      case 'quick-remove': {
        const { kind } = b.dataset; const x = state[kind].find((y) => y.id === b.dataset.id); if (!x) break;
        const at = state[kind].indexOf(x); const n = [...document.querySelectorAll('.cap-minus')].indexOf(b);
        removeItem(kind, x.id); save(); render();
        const left = document.querySelectorAll('.cap-minus'); if (left.length) left[Math.min(n, left.length - 1)].focus({ preventScroll: true });
        toast(`Removed ${esc(shortName(x))}`, () => { restoreItem(kind, x, at); save(); render(); });
        break;
      }
      case 'remove-item': {
        const { kind, id } = b.dataset; const x = state[kind].find((y) => y.id === id); if (!x) break;
        confirmSheet({
          title: `Remove from ${listName[kind]}?`,
          body: `“${esc(x.name)}” leaves your list. Its history is saved, and you can add it back from the + button.`,
          confirmLabel: 'Remove',
          onConfirm: () => {
            const at = state[kind].indexOf(x);
            removeItem(kind, id); save(); render(); window.scrollTo(0, 0);
            toast(`Removed ${esc(shortName(x))}`, () => { restoreItem(kind, x, at); save(); render(); });
          },
        });
        break;
      }
      case 'plan-add': planAddSheet(); break;
      case 'wod-tab': ui.wtab = b.dataset.tab; ui.cardioOpen = ''; ui.listEdit = ''; render(); $(`.wp-switch [data-tab="${ui.wtab}"]`).focus({ preventScroll: true }); break;
      case 'cd-open': ui.gridY = window.scrollY; ui.fromHome = false; ui.cardioOpen = b.dataset.key; render(); window.scrollTo(0, 0); break;
      case 'cd-go': ui.homeY = window.scrollY; ui.homeKey = b.dataset.k || ''; ui.fromHome = true; ui.wtab = 'cardio'; ui.cardioOpen = b.dataset.key; ui.detail.wods = null; state.settings.view = 'wods'; save(); render(); window.scrollTo(0, 0); break;
      case 'cd-start': startCardio(b.dataset.key, true); break;
      case 'cd-log': cardioSheet(b.dataset.key); break;
      case 'cd-edit': cardioSheet(b.dataset.key, b.dataset.id); break;
      case 'wp-tab': ui.planTab = b.dataset.tab; ui.planW = 0; ui.planDay = ''; render(); $(`.wp-switch [data-tab="${b.dataset.tab}"]`).focus({ preventScroll: true }); break;
      case 'wp-week': ui.planW = Math.max(0, Math.min(3, (ui.planW || 0) + Number(b.dataset.step))); ui.planDay = ''; render(); break;
      case 'wp-day': ui.planDay = ui.planDay === b.dataset.d ? '' : b.dataset.d; render(); $(`.wp-head[data-d="${b.dataset.d}"]`).focus({ preventScroll: true }); break;
      case 'wp-add': { const d = b.dataset.d; planAddSheet({ day: d, items: dayPlan(d).items }); break; }
      case 'wp-routine': dayRoutineSheet(b.dataset.d); break;
      case 'wp-x': removeFromDay(b.dataset.d, b.dataset.type, b.dataset.id); break;
      case 'wp-copy': copyLastWeek(); break;
      case 'wp-today': doToday(b.dataset.d); break;
      case 'log-any': planAddSheet(null, true); break;
      case 'plan-to-routine': planToRoutine(); break;
      case 'due-open': {
        ui.fromHome = false; ui.rtab = 'rec'; ui.detail.routines = null; catOpen.add('rec-due'); state.settings.view = 'routines'; save(); render(); window.scrollTo(0, 0);
        const card = document.querySelector('[data-prog="due"]');
        if (card) { window.scrollTo(0, Math.max(0, card.getBoundingClientRect().top + window.scrollY - $('.topbar').offsetHeight - 8)); card.querySelector('.cat-head').focus({ preventScroll: true }); }
        break;
      }
      case 'rtab': ui.rtab = b.dataset.rtab; render(); window.scrollTo(0, 0); $(`[data-act=rtab][data-rtab=${ui.rtab}]`).focus({ preventScroll: true }); break;
      case 'tb': travelAct(b); break;
      case 'plan-wod': { const g = (planToday().groups || []).find((x) => x.id === b.dataset.id); const w = g ? g.wod : planToday().wod; if (w) startWod(wodCfg(w)); break; }
      case 'plan-sess': { const open = !planOpenSessions.has(b.dataset.id); if (open) planOpenSessions.add(b.dataset.id); else planOpenSessions.delete(b.dataset.id); b.setAttribute('aria-expanded', open); b.closest('.plan-session').classList.toggle('expanded', open); b.closest('.plan-session').querySelector('.sess-body').hidden = !open; break; }
      case 'plan-follow': followSession(b.dataset.id); break;
      case 'plan-wod-x': { const plan = planToday(); const w = plan.wod; delete plan.wod; save(); render(); toast('Workout removed', () => { plan.wod = w; save(); render(); }); break; }
      case 'st-chip': case 'st-restore': case 'st-swap': case 'st-how': case 'st-start': stAct(b); break;
      case 'pi-pick': state.settings.pilates = Object.assign(piPick(), { [b.dataset.what]: b.dataset.v }); save(); render(); break;
      case 'pi-prop': {
        const have = piPick().props; const v = b.dataset.v;
        const props = PI.PROPS.map(([k]) => k).filter((k) => (k === v ? !have.includes(k) : have.includes(k)));
        state.settings.pilates = Object.assign(piPick(), { props }); save(); render(); break;
      }
      case 'pi-surprise': piSurprise(); break;
      case 'pi-swap': { const p = PI.SESSIONS.find((r) => r.id === b.dataset.id); if (p) piSwapRow(p, Number(b.dataset.v)); else piSwap(Number(b.dataset.v)); break; }
      case 'pi-restore': { const p = PI.SESSIONS.find((r) => r.id === b.dataset.id); if (p) stSetOff(p, []); break; }
      case 'pi-plan': { const p = piFind(b.dataset.id); if (!p) { render(); break; } startRoutine({ items: stItems(p), from: `pi:${p.id}`, id: p.id }, piName(p)); break; }
      case 'st-plan': { const p = STS.find((x) => x.id === b.dataset.id); if (p) startRoutine({ items: stItems(p), from: `st:${p.id}`, id: p.id }, stName(p)); break; }
      case 'routine-plan': { const r = findRoutine(b.dataset.id); if (r) startRoutine(r); break; }
      case 'pi-start': { const p = piFind(b.dataset.id); if (!p) { render(); break; } startGuide(piName(p), stItems(p), p); break; }
      case 'rt-star': toggleStar(b.dataset.from); break;
      case 'cat-open': { const on = !catOpen.has(b.dataset.id); catOpen[on ? 'add' : 'delete'](b.dataset.id); const li = b.closest('.cat-item'); li.classList.toggle('expanded', on); b.setAttribute('aria-expanded', on); li.querySelector('.cat-body').hidden = !on; break; }
      case 'cat-restore': catRestore(b.dataset.v); break;
      case 'own-new': case 'own-add': case 'own-dose': case 'own-swap': case 'own-start': ownAct(b); break;
      case 'kb-chip': case 'kb-surprise': case 'kb-bell': case 'kb-pick': case 'kb-pair': case 'kb-how': case 'kb-swap': case 'kb-start': case 'kb-plan': kbAct(b); break;
      case 'due-by': {
        state.settings.dueBy = b.dataset.v; Object.keys(ui.recSwap).forEach((k) => { if (k.startsWith('due:')) delete ui.recSwap[k]; }); save(); render();
        const on = document.querySelector(`[data-act="due-by"][data-v="${b.dataset.v}"]`); if (on) on.focus({ preventScroll: true });
        break;
      }
      case 'rec-swap': {
        const { id } = b.dataset; ui.recSwap[id] = b.dataset.next; render();
        const again = document.querySelector(`[data-act="rec-swap"][data-id="${id}"]`); if (again) again.focus({ preventScroll: true });
        break;
      }
      case 'rec-start': {
        const rec = recommended().find((x) => x.id === b.dataset.id); if (!rec) break;
        const session = { items: recItems(rec), from: `rec:${rec.id}` };
        if (isGuided(session)) { save(); startGuide(rec.title, session.items, session); } else startRoutine(session, rec.title);
        break;
      }
      case 'rec-plan': {
        const rec = recommended().find((x) => x.id === b.dataset.id); if (rec) startRoutine({ items: recItems(rec), from: `rec:${rec.id}` }, rec.title);
        break;
      }
      case 'routine-new': {
        const x = { id: uid(), name: '', note: '', lastStarted: '', items: [] };
        state.routines.push(x); ui.fromHome = false; ui.gridY = window.scrollY; ui.detail.routines = x.id; save(); render(); window.scrollTo(0, 0); planAddSheet(x);
        break;
      }
      case 'routine-name': {
        const x = findRoutine(ui.detail.routines); const n = $('#rt-inline').value.trim(); if (!x) break;
        if (!n) { $('#rt-inline').focus(); break; }
        x.name = n; save(); render(); window.scrollTo(0, 0); toast('Name saved');
        break;
      }
      case 'routine-open': ui.fromHome = false; ui.gridY = window.scrollY; ui.detail.routines = b.dataset.id; render(); window.scrollTo(0, 0); $('.back-btn').focus({ preventScroll: true }); break;
      case 'routine-edit': routineSheet(b.dataset.id); break;
      case 'routine-add': planAddSheet(findRoutine(b.dataset.id)); break;
      case 'routine-start': { const r = findRoutine(b.dataset.id); if (r && isGuided(r)) startGuide(rtName(r), r.items, r); else startRoutine(r); break; }
      case 'ex-how': {
        const { kind, id, lib } = b.dataset;
        if (lib) { const l = tbLib(lib); howSheet(l.kind, tbPeek(l)); break; }
        const x = state[kind].find((y) => y.id === id); if (x) howSheet(kind, x);
        break;
      }
      case 'routine-item': {
        const r = findRoutine(ui.detail.routines); const it = r && r.items.find((x) => x.id === b.dataset.id); if (it) routineItemSheet(r, it);
        break;
      }
      case 'routine-remove': removeRoutineItem(b.dataset.id); break;
      case 'fav': toggleFav(b.dataset.fav, $('#app')); break;
      case 'fav-add': {
        const f = b.getAttribute('aria-disabled') !== 'true' && favList().find((y) => y.id === b.dataset.id); if (f) addToPlan(f.kind, f.x && f.x.id, f.lib && f.lib.key);
        break;
      }
      case 'fav-remove': removeFav(b.dataset.id); break;
      case 'plan-toggle': {
        const { id } = b.dataset; const show = !planOpen.has(id); if (show) planOpen.add(id); else planOpen.delete(id);
        b.setAttribute('aria-expanded', show); document.getElementById(`plan-body-${id}`).hidden = !show;
        break;
      }
      case 'swipe-del': { const ul = b.closest('[data-hold]'); HOLD_LISTS[ul.dataset.hold].remove(b.dataset.id, ul); break; }
      case 'plan-log': planLog(b.dataset.id); break;
      case 'plan-timer': startTimer(b.dataset.id); break;
      case 'plan-remove': removePlanItem(b.dataset.id); break;
      case 'plan-clear': clearPlan(); break;
      case 'overview': {
        if (state.settings.view === 'wods' && ui.cardioOpen && !ui.detail.wods) {
          const key = ui.cardioOpen; ui.cardioOpen = '';
          if (!ui.fromHome) { render(); window.scrollTo(0, ui.gridY || 0); $(`[data-act=cd-open][data-key="${key}"]`).focus({ preventScroll: true }); break; }
        }
        if (ui.fromHome) {
          ui.fromHome = false; ui.detail[state.settings.view] = null; state.settings.view = 'home'; save(); render(); window.scrollTo(0, ui.homeY);
          const h = document.querySelector(`[data-k="${CSS.escape(ui.homeKey || '')}"]`); if (h) h.focus({ preventScroll: true });
          break;
        }
        const id = ui.detail[state.settings.view]; ui.detail[state.settings.view] = null; render(); window.scrollTo(0, ui.gridY || 0);
        const c = document.querySelector(`.cap[data-id="${CSS.escape(id)}"], .rt-open[data-id="${CSS.escape(id)}"]`); if (c) c.focus({ preventScroll: true });
        break;
      }
      case 'add-wod': librarySheet('wods'); break;
      case 'edit-wod': wodSheet(b.dataset.wod); break;
      case 'note-view': noteSheet(b.dataset.kind, b.dataset.id, b.dataset.entry); break;
      case 'coach': coachSheet(b.dataset.kind, b.dataset.id); break;
      case 'log-wod': resultSheet(b.dataset.wod, null); break;
      case 'edit-result': resultSheet(b.dataset.wod, b.dataset.result); break;
      case 'bm-log': bmSheet(null); break;
      case 'ratio-edit': ratioSheet(lift); break;
      case 'ratio-basis': state.settings.ratioBasis = b.dataset.basis; save(); render(); break;
      case 'bm-edit': bmSheet(b.dataset.entry); break;
      case 'bm-range': ui.bmRange = b.dataset.range; render(); break;
      case 'bm-aux': ui.bmAux = b.dataset.aux; render(); break;
      case 'bm-all': ui.bmAll = true; render(); break;
      case 'lift-edit-mode': ui.liftEditing = !ui.liftEditing; ui.listEdit = ''; render(); window.scrollTo(0, 0); $('[data-act=lift-edit-mode], [data-act=list-edit]').focus({ preventScroll: true }); break;
      case 'add-lift': librarySheet('lifts', onMachines()); break;
      case 'edit-lift': liftSheet(lift); break;
      case 'lift-tab': { ui.tab[lift] = b.dataset.tab; render(); const t = document.querySelector(`[data-act=lift-tab][data-tab=${b.dataset.tab}]`); if (t) t.focus({ preventScroll: true }); break; }
      case 'log-lift': sessionSheet(lift, null); break;
      case 'edit-session': sessionSheet(lift, b.dataset.session); break;
      case 'toggle': toggleStage(skill, stage); break;
      case 'edit-stage': stageSheet(skill, stage); break;
      case 'add-stage': stageSheet(skill, null); break;
      case 'tab': ui.tab[skill] = b.dataset.tab; render(); break;
      case 'edit-skill': skillSheet(skill); break;
      case 'add-skill': librarySheet('skills', false, state.settings.view === 'skills' ? '' : state.settings.view); break;
      case 'gear': ui.gear = b.dataset.gear; render(); $(`[data-act=gear][data-gear=${ui.gear}]`).focus({ preventScroll: true }); break;
      case 'log-reps': repsSheet(skill, null); break;
      case 'edit-reps': repsSheet(skill, b.dataset.rep); break;
      case 'set-unit':
        if (state.settings.unit !== b.dataset.unit) { state.settings.unit = b.dataset.unit; save(); render(); toast(`Showing weights in ${unitLabel()}`); }
        break;
      case 'export-json': exportJSON(); break;
      case 'snooze-backup': {
        const d = new Date(); d.setDate(d.getDate() + 1);
        state.settings.backupSnoozeUntil = isoOf(d);
        save(); renderBanner(); break;
      }
    }
  });

  render();
  // An unsaved run from before the app closed comes straight back up, over the Cardio screen.
  if (cardioRunGet()) { ui.wtab = 'cardio'; state.settings.view = 'wods'; render(); startCardio(); }
  deviceLight.addEventListener('change', applyTheme); // Auto switches while the app is open
  // Left open overnight: refresh the dates when the app is opened again.
  document.addEventListener('input', (e) => { const d = e.target.dataset && e.target.dataset.weekNote; if (d) { weekEntry(d).note = e.target.value.slice(0, 1000); save(); } });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && ui.day !== todayISO() && $('#sheet').hidden) render(); });

  /* ---------- Offline support ---------- */
  // Ask the browser not to clear saved data when storage runs low (ignored where unsupported).
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persisted().then((ok) => ok || navigator.storage.persist()).catch(() => {});
  }

  if ('serviceWorker' in navigator && window.isSecureContext) {
    // Look for a new version each time the app is opened or brought back, and switch to it when nothing is in progress.
    let reg = null; let stale = false; let shown = Date.now();
    const updating = !!navigator.serviceWorker.controller; // false on the very first visit
    const freshen = () => { if (stale && !document.hidden && $('#sheet').hidden && !$('.timer')) { stale = false; location.reload(); } };
    const check = () => { if (reg) reg.update().catch(() => {}); };
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (!updating) return; stale = true; if (Date.now() - shown < 15000) freshen(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) return; shown = Date.now(); freshen(); check(); });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').then((r) => { reg = r; check(); }).catch(() => { /* blocked in some embedded previews */ });
    });
  }
})();
