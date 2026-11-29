// ============ التخزين ============
const STORE_KEY = "gymapp-v1";
const store = (() => {
  let s;
  try { s = JSON.parse(localStorage.getItem(STORE_KEY) || "null"); } catch (e) { s = null; }
  s = s || {};
  s.days = s.days || {};
  s.gates = s.gates || { rightBiceps: false, leftArm: false };
  s.physio = s.physio || [];
  s.body = s.body || [];
  return s;
})();
store.swaps = store.swaps || {}; store.skips = store.skips || [];
if (!store.migratedPhase3) { store.gates.phase2b = true; store.migratedPhase3 = true; try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {} }
if (!store.migratedPhase2) { store.gates.rightBiceps = true; store.gates.leftArm = true; store.migratedPhase2 = true; try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {} }
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); } catch (e) {} }
function day(k) { return (store.days[k] = store.days[k] || { sets: {}, checks: {}, water: 0, supps: {}, physio: {} }); }

// ============ أدوات ============
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const pad = n => String(n).padStart(2, "0");
const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseKey = k => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
const short = d => `${d.getDate()}/${d.getMonth() + 1}`;
const todayKey = () => keyOf(new Date());
const weekNum = d => Math.floor((parseKey(keyOf(d)) - parseKey(START_DATE)) / 864e5 / 7) + 1;
const restLabel = r => r < 60 ? `${r} ث` : r % 60 === 0 ? (r === 60 ? "دقيقة" : r === 120 ? "دقيقتين" : `${r / 60} د`) : `${Math.floor(r / 60)}:${pad(r % 60)} د`;
const fmtTime = s => `${pad(Math.floor(s / 60))}:${pad(Math.floor(s % 60))}`;
const inPhase2 = k => k >= PHASE2_START;
const inPhase3 = k => k >= PHASE3_START;
const daysBetween = (a, b) => Math.round((parseKey(b) - parseKey(a)) / 864e5);
const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return keyOf(d); };
// دورة جيمياوي: يوم متأجّل (skip) بيبقى راحة زيادة، والدورة بتكمّل من مكانها بعده
const restDays = () => store.restDays || DEFAULT_REST_DAYS;
const isRestDay = k => restDays().includes(parseKey(k).getDay());
// رقم التمرين في السلسلة (Push A=0 … Legs B=5) لأي يوم تمرين، بيتحسب من نقطة البداية
function seqIndex(k) {
  const an = store.cycleAnchor || { date: PHASE3_START, index: 0 };
  let n = an.index; for (let d = an.date; d < k; d = addDays(d, 1)) if (!isRestDay(d) && !store.skips.includes(d)) n++;
  return n;
}
function cycleSession(k) {
  if (store.skips.includes(k) || isRestDay(k)) return "rest";
  return SEQ[seqIndex(k) % SEQ.length];
}
// تغيير أيام الراحة: نثبّت الأيام اللي فاتت ونكمّل السلسلة من النهارده من غير ما تنط
function setRestDays(days) {
  const t = todayKey();
  for (let d = PHASE3_START; d < t; d = addDays(d, 1)) { const r = day(d); if (!r.session) r.session = scheduledFor(d); }
  store.cycleAnchor = { date: t, index: seqIndex(t) };
  store.restDays = days; save();
}
const scheduledFor = k => inPhase3(k) ? cycleSession(k) : (inPhase2(k) ? SCHEDULE2 : SCHEDULE)[parseKey(k).getDay()];
const phaseWeek = k => inPhase2(k) && !inPhase3(k) ? Math.floor((parseKey(k) - parseKey(PHASE2_START)) / 864e5 / 7) + 1 : 0;
const phase3Week = k => inPhase3(k) ? Math.floor(daysBetween(PHASE3_START, k) / 7) + 1 : 0;
const hasSets = k => { const r = store.days[k]; return !!(r && Object.values(r.sets || {}).some(a => a.some(s => s && (s.w || s.r || s.d)))); };
const phaseLabel = k => inPhase3(k) ? `برنامج جيمياوي • أسبوع ${phase3Week(k)}` : inPhase2(k) ? `المرحلة 2 • أسبوع ${phaseWeek(k)}` : `أسبوع ${Math.max(weekNum(parseKey(k)), 1)}`;
const timeFor = (k, h) => k === todayKey() ? Date.now() : parseKey(k).setHours(h, 0, 0, 0);
const dayLabel = k => k === todayKey() ? "النهارده" : k === addDays(todayKey(), -1) ? "امبارح" : `${DAY_NAMES[parseKey(k).getDay()]} ${short(parseKey(k))}`;
function sessionFor(k) { const rec = store.days[k]; return (rec && rec.session) || scheduledFor(k); }
const shown = it => !(it.hideWhen && store.gates[it.hideWhen]);
const unlocked = it => !it.gate || store.gates[it.gate];
function weekStart(d) { const x = parseKey(keyOf(d)); const back = (x.getDay() + 1) % 7; x.setDate(x.getDate() - back); return x; } // السبت

const ICON = {
  play: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M8 5.5v13l11-6.5z"/></svg>',
  info: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path fill="currentColor" d="M11 10h2v7h-2zM11 7h2v2h-2z"/></svg>',
  check: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  lock: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  camera: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
  warn: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12 3 1.5 21h21zM11 10h2v5h-2zm0 6.5h2v2h-2z"/></svg>'
};

// ============ الحالة ============
const ui = { tab: "today", date: todayKey(), open: {}, follow: true };

// ============ الشاشات ============
function render() {
  document.querySelectorAll(".tabbar button").forEach(b => b.classList.toggle("on", b.dataset.tab === ui.tab));
  const v = { today: viewDay, week: viewWeek, food: viewFood, progress: viewProgress, settings: viewSettings }[ui.tab];
  $("#main").innerHTML = v();
  window.scrollTo(0, ui.tab === "today" && ui.keepScroll ? window.scrollY : 0);
  ui.keepScroll = false;
}
function rerender() { const y = window.scrollY; $("#main").innerHTML = ({ today: viewDay, week: viewWeek, food: viewFood, progress: viewProgress, settings: viewSettings })[ui.tab](); window.scrollTo(0, y); if (ui.tab === "settings") offlineStatus(); }

function estMinutes(sess) {
  let s = 0;
  for (const b of sess.blocks) for (const it of b.items) {
    if (it.kind === "lift" && unlocked(it) && shown(it)) s += it.sets * (45 + it.rest);
    if (it.kind === "cardio") s += (it.min || 0) * 60;
    if (it.kind === "task") s += 7 * 60;
    if (it.kind === "stretch") s += it.items.length * 60;
  }
  return Math.round(s / 60 / 5) * 5;
}

function viewDay() {
  const k = ui.date, d = parseKey(k), isToday = k === todayKey();
  const sk = sessionFor(k), sess = SESSIONS[sk], rec = day(k);
  const wk = weekNote(weekNum(d), phaseWeek(k), phase3Week(k));
  const mins = estMinutes(sess);
  let h = `
  <section class="hero">
    <div class="hero-top">
      <span class="eyebrow">${isToday ? "النهارده" : "يوم تاني"} • ${DAY_NAMES[d.getDay()]} ${short(d)}</span>
      ${isToday ? "" : `<button class="link" data-act="goToday">ارجع للنهارده</button>`}
    </div>
    <h1>${esc(sess.title)}</h1>
    <p class="sub">${esc(sess.sub)}</p>
    <div class="chips">
      ${mins ? `<span class="chip">≈ ${mins} دقيقة</span>` : ""}
      <span class="chip">${phaseLabel(k)}</span>
      ${rec.done ? `<span class="chip ok">${ICON.check} خلصت</span>` : ""}
    </div>
    <label class="swap">بدّل تمرين اليوم:
      <select data-act="swap">
        ${(inPhase3(k) ? [...SEQ, "rest", "cardioCore"] : Object.keys(SESSIONS).filter(s => !SESSIONS[s].phase || SESSIONS[s].phase === (inPhase2(k) ? 2 : 1))).map(s => `<option value="${s}" ${s === sk ? "selected" : ""}>${esc(SESSIONS[s].title)} — ${esc(SESSIONS[s].sub.split(" • ")[0])}</option>`).join("")}
      </select>
    </label>
  </section>
  ${cycleCard(k)}
  <section class="note-card">
    <b>${esc(wk.t)}</b><p>${esc(wk.d)}</p>
  </section>
  ${safetyCard()}
  ${physioCard(k)}`;

  let n = 0;
  for (const b of sess.blocks) {
    h += `<h2 class="block-title">${esc(b.title)}</h2>`;
    for (const it of b.items) if (shown(it)) h += itemHTML(it, k, b.title !== "تسخين" && it.kind === "lift" && unlocked(it) ? ++n : "•");
  }
  h += waterMini(k);
  h += `<button class="btn primary big" data-act="finish">${rec.done ? "✓ اتسجّل إنك خلصت — دوس للإلغاء" : "خلصت تمرين النهارده"}</button>`;
  return h;
}

// تأجيل وتعويض الأيام في دورة جيمياوي
function cycleCard(k) {
  if (!inPhase3(k) || k !== todayKey()) return "";
  const rec = store.days[k] || {}, y = addDays(k, -1), title = s => SESSIONS[s].title;
  const next = [1, 2, 3].map(i => `<bdi>${esc(SESSIONS[sessionFor(addDays(k, i))].title)}</bdi>`).join(" ← ");
  let h = "";
  if (store.skips.includes(k)) {
    h = `<p>النهارده اتأجّل وبقى راحة، والتمرين اللي كان عليه بقى بكرة.</p><button class="link" data-act="unskip" data-k="${k}">إلغاء التأجيل</button>`;
  } else {
    const missed = inPhase3(y) && !store.skips.includes(y) && cycleSession(y) !== "rest" && !(store.days[y] && store.days[y].done) && !hasSets(y) && !rec.done && !hasSets(k) && !rec.session;
    if (missed) h = isRestDay(k)
      ? `<p>تمرين امبارح (<b>${esc(title(cycleSession(y)))}</b>) متعملش. النهارده راحة، فنزحّله لأول يوم تمرين؟</p><button class="btn soft" data-act="skip" data-k="${y}">أيوه، زحّله</button>`
      : `<p>تمرين امبارح (<b>${esc(title(cycleSession(y)))}</b>) متعملش. تعمله النهارده عشان الدورة متتنطش؟</p><button class="btn soft" data-act="skip" data-k="${y}">أيوه، اعمل ${esc(title(cycleSession(y)))} النهارده</button>`;
    else if (sessionFor(k) !== "rest" && !rec.done && !hasSets(k)) h = `<button class="link" data-act="skip" data-k="${k}">مش هتمرن النهارده؟ أجّل التمرين لبكرة</button>`;
  }
  return `<section class="card cycle">${h}<p class="muted small">الجاي: ${next}</p></section>`;
}

function safetyCard() {
  const open = ui.open.safety;
  return `<section class="safety ${open ? "open" : ""}">
    <button class="safety-head" data-act="toggle" data-id="safety">${ICON.warn}<span>وقّف فورًا لو حسيت بأي حاجة من دول</span><span class="chev">${open ? "−" : "+"}</span></button>
    <ul class="stop">${SAFETY.stop.map(s => `<li>${esc(s)}</li>`).join("")}</ul>
    ${open ? `<h3>قواعد الكتف</h3><ul class="rules">${SAFETY.rules.map(s => `<li>${esc(s)}</li>`).join("")}</ul><p class="muted small">${esc(SAFETY.next)}</p>` : `<button class="link" data-act="toggle" data-id="safety">قواعد الكتف كلها</button>`}
  </section>`;
}

function physioCard(k) {
  const rec = day(k);
  if (!store.physio.length) return `<section class="card physio">
    <div class="row-between"><b>تمارين العلاج الطبيعي</b></div>
    <p class="muted small">أهم تمرين في يومك. ضيف التمارين اللي الفيزيو مديهالك من <button class="link" data-act="tab" data-tab="settings">الإعدادات</button> عشان تظهرلك هنا كل يوم.</p>
  </section>`;
  const done = store.physio.filter((_, i) => rec.physio[i]).length;
  return `<section class="card physio">
    <div class="row-between"><b>تمارين العلاج الطبيعي</b><span class="muted small">${done}/${store.physio.length}</span></div>
    ${store.physio.map((p, i) => `<button class="check-row ${rec.physio[i] ? "on" : ""}" data-act="physio" data-i="${i}"><span class="box">${ICON.check}</span><span>${esc(p)}</span></button>`).join("")}
  </section>`;
}

function riskBox(risk, oRisk, swapped, slotKey) {
  let h = "";
  if (risk) h += `<p><b>${risk.level === "high" ? "ليه ريسك؟" : "ليه ريسك بسيط؟"}</b> ${esc(risk.why)}</p>`;
  if (!swapped && oRisk && oRisk.alt) h += `<button class="btn soft" data-act="useAlt" data-key="${slotKey}">بدّل بالبديل الآمن: ${esc(EX[oRisk.alt].ar)}</button>`;
  if (swapped) h += `<button class="link" data-act="useOrig" data-key="${slotKey}">رجّع التمرين الأصلي</button>`;
  return `<div class="risk-box ${risk ? risk.level : "swapped"}">${h}</div>`;
}

function lastTime(key, beforeK) {
  const ks = Object.keys(store.days).filter(x => x < beforeK).sort().reverse();
  for (const x of ks) {
    const sets = store.days[x].sets[key];
    if (sets && sets.some(s => s.w || s.r)) return { k: x, sets };
  }
  return null;
}

function itemHTML(it, k, n) {
  const rec = day(k);
  if (it.kind === "task" || it.kind === "cardio") {
    const id = it.key || it.text;
    const on = rec.checks[id];
    return `<section class="card task ${on ? "done" : ""}">
      <button class="check-row" data-act="check" data-id="${esc(id)}"><span class="box">${ICON.check}</span><span><b>${esc(it.text)}</b>${it.sub ? `<small>${esc(it.sub)}</small>` : ""}</span></button>
      ${it.steps ? `<ol class="steps">${it.steps.map(s => `<li>${esc(s)}</li>`).join("")}</ol>` : ""}
    </section>`;
  }
  if (it.kind === "stretch") {
    const id = "stretch-" + it.items.join("|");
    const on = rec.checks[id];
    return `<section class="card task ${on ? "done" : ""}">
      <button class="check-row" data-act="check" data-id="${esc(id)}"><span class="box">${ICON.check}</span><span><b>استريتش</b><small>${esc(it.hold)}</small></span></button>
      <div class="stretch-list">${it.items.map(x => { const e = EX[x]; return `<div class="stretch">
        <button class="vid-btn" data-act="video" data-ex="${x}" aria-label="فيديو ${esc(e.ar)}">${ICON.play}</button>
        <div><b>${esc(e.ar)}</b><small>${esc(e.cues[e.cues.length - 1])}</small></div></div>`; }).join("")}</div>
    </section>`;
  }
  // lift
  const orig = EX[it.ex], oRisk = orig.risk;
  const swapped = !!(oRisk && oRisk.alt && store.swaps[it.key]);
  const slotKey = it.key;
  if (swapped) it = { ...it, ex: oRisk.alt, key: it.key + "__alt", side: EX[oRisk.alt].side || it.side };
  const e = EX[it.ex], risk = e.risk;
  if (!unlocked(it)) {
    const lock = (GATES[it.gate] && GATES[it.gate].lock) || "بعد موافقة الفيزيو. فعّلها من الإعدادات";
    return `<section class="locked">${ICON.lock}<span><b dir="ltr">${esc(e.en)}</b>${it.side ? " — " + esc(it.side) : ""}<small>${esc(lock)}</small></span></section>`;
  }
  const sets = rec.sets[it.key] || [];
  const last = lastTime(it.key, k);
  const openInfo = ui.open["i-" + it.key];
  const allDone = sets.filter(s => s && s.d).length >= it.sets;
  let rows = "";
  for (let i = 0; i < it.sets; i++) {
    const s = sets[i] || {};
    const ls = last && last.sets[i];
    rows += `<div class="set ${s.d ? "done" : ""}">
      <span class="set-n">${i + 1}</span>
      <label><input inputmode="decimal" data-act="input" data-key="${it.key}" data-i="${i}" data-f="w" value="${esc(s.w || "")}" placeholder="${ls && ls.w ? esc(ls.w) : "—"}"><span>كجم</span></label>
      <label><input inputmode="numeric" data-act="input" data-key="${it.key}" data-i="${i}" data-f="r" value="${esc(s.r || "")}" placeholder="${ls && ls.r ? esc(ls.r) : "—"}"><span>عدة</span></label>
      <button class="set-ok" data-act="set" data-key="${it.key}" data-i="${i}" data-rest="${it.rest}" data-name="${esc(e.ar)}" aria-label="خلصت المجموعة">${ICON.check}</button>
    </div>`;
  }
  return `<section class="card ex ${allDone ? "done" : ""}" id="ex-${it.key}">
    <div class="ex-head">
      <span class="num">${n}</span>
      <div class="ex-name"><b dir="ltr">${esc(e.en)}</b><span>${esc(e.ar)}${it.side ? ` • <em>${esc(it.side)}</em>` : ""}${it.extra ? ` <span class="tag-extra">إضافي</span>` : ""}</span>${swapped ? `<small class="alt-of">بديل آمن لـ <span dir="ltr">${esc(orig.en)}</span></small>` : ""}</div>
      ${risk ? `<button class="risk ${risk.level}" data-act="toggle" data-id="r-${it.key}">${ICON.warn}${risk.level === "high" ? "ريسك" : "ريسك بسيط"}</button>` : ""}
    </div>
    ${(ui.open["r-" + it.key] || (risk && risk.level === "high" && !swapped && ui.open["i-" + it.key])) ? riskBox(risk, oRisk, swapped, slotKey) : (swapped ? `<div class="risk-box swapped"><button class="link" data-act="useOrig" data-key="${slotKey}">رجّع التمرين الأصلي (${esc(orig.ar)})</button></div>` : "")}
    <div class="ex-meta"><span><b>${it.sets}</b> × <b>${esc(it.reps)}</b></span><span>راحة ${restLabel(it.rest)}</span></div>
    ${it.note ? `<p class="ex-note">${esc(it.note)}</p>` : ""}
    <div class="ex-actions">
      <button class="btn soft" data-act="video" data-ex="${it.ex}">${ICON.play} فيديو</button>
      <button class="btn soft" data-act="toggle" data-id="i-${it.key}">${ICON.info} ازاي؟</button>
    </div>
    ${openInfo ? `<ul class="cues">${e.cues.map(c => `<li>${esc(c)}</li>`).join("")}</ul>${e.safe ? `<p class="safe-note">${esc(e.safe)}</p>` : ""}${e.alt ? `<p class="alt-note">${esc(e.alt)}</p>` : ""}` : (e.safe ? `<p class="safe-note">${esc(e.safe)}</p>` : "")}
    ${last ? `<p class="last">آخر مرة (${DAY_NAMES[parseKey(last.k).getDay()]} ${short(parseKey(last.k))}): <span dir="ltr">${last.sets.filter(s => s && (s.w || s.r)).map(s => `${s.w || "–"}×${s.r || "–"}`).join(" · ")}</span></p>` : ""}
    <div class="sets">${rows}</div>
  </section>`;
}

function waterMini(k) {
  const w = day(k).water || 0;
  return `<section class="card water-mini">
    <div class="row-between"><b>المية</b><span><b>${(w * 0.25).toFixed(2).replace(/\.?0+$/, "")}</b> / 3.5 لتر</span></div>
    <div class="water-bar"><i style="width:${Math.min(100, w / 14 * 100)}%"></i></div>
    <div class="row-gap"><button class="btn soft" data-act="water" data-d="-1">− كوباية</button><button class="btn primary" data-act="water" data-d="1">+ كوباية 250 مل</button></div>
  </section>`;
}

const DAY_SHORT = ["ح", "ن", "ث", "ر", "خ", "ج", "س"];
// إحصائيات يوم واحد للداشبورد
function dayStats(k) {
  const r = store.days[k] || {}, sess = sessionFor(k), training = sess !== "rest";
  let sets = 0, vol = 0;
  for (const arr of Object.values(r.sets || {})) for (const s of arr) if (s && s.d) { sets++; vol += (parseFloat(s.w) || 0) * (parseFloat(s.r) || 0); }
  const meals = (r.meals || []).length, t = dayTotals(k);
  return { k, sess, training, done: !!r.done || sets > 0, sets, vol, meals, kcal: meals ? t.kcal : null, protein: meals ? t.protein : null,
    water: (r.water || 0) * 0.25, supps: r.supps || {}, physio: store.physio.length ? store.physio.every((_, i) => (r.physio || {})[i]) : null };
}
// أعلى وزن لكل تمرين: الأسبوع ده مقابل كل اللي قبله
function weekPRs(ws, we) {
  const best = {}, before = {};
  for (const [k, r] of Object.entries(store.days)) for (const [key, arr] of Object.entries(r.sets || {})) {
    const m = Math.max(0, ...arr.filter(s => s && s.d).map(s => parseFloat(s.w) || 0)); if (!m) continue;
    if (k >= ws && k <= we) best[key] = Math.max(best[key] || 0, m); else if (k < ws) before[key] = Math.max(before[key] || 0, m);
  }
  return Object.keys(best).filter(key => before[key] && best[key] > before[key]).map(key => ({ key, from: before[key], to: best[key] }));
}
const exName = key => { const base = key.replace("__alt", ""); const ex = EX[base] || EX[(Object.values(SESSIONS).flatMap(s => s.blocks.flatMap(b => b.items)).find(i => i.key === base) || {}).ex]; return ex ? ex.ar : key; };
const fmt = v => Math.round(v).toLocaleString("en-US");
// عمود لكل يوم (السبت على اليمين)، وخط للهدف. دوس على العمود يظهر رقمه
function dayBars(id, stats, field, target, unit) {
  const W = 340, H = 150, T = 20, B = 22, bw = W / 7, barW = 26, vals = stats.map(s => s[field]);
  const max = Math.max(target * 1.2, ...vals.filter(v => v != null));
  const y = v => T + (H - T - B) * (1 - v / max), sel = (ui.sel || {})[id];
  let g = `<line x1="0" x2="${W}" y1="${H - B}" y2="${H - B}" class="axis-line"/>`;
  g += `<line x1="0" x2="${W}" y1="${y(target)}" y2="${y(target)}" class="target-line"/><text x="4" y="${y(target) - 5}" class="tgt">الهدف ${fmt(target)}</text>`;
  stats.forEach((s, i) => {
    const cx = W - bw * (i + 0.5), v = s[field];
    g += `<text x="${cx}" y="${H - 6}" class="dlabel ${s.k === todayKey() ? "today" : ""}" text-anchor="middle">${DAY_SHORT[parseKey(s.k).getDay()]}</text>`;
    if (v == null) return;
    const top = y(v), h = H - B - top, x = cx - barW / 2, rr = Math.min(4, h);
    g += `<path d="M${x},${H - B} V${top + rr} Q${x},${top} ${x + rr},${top} H${x + barW - rr} Q${x + barW},${top} ${x + barW},${top + rr} V${H - B} Z" class="bar ${sel === i ? "sel" : ""}"/>`;
    if (sel === i) g += `<text x="${cx}" y="${top - 6}" text-anchor="middle" class="vlabel">${fmt(v)}</text>`;
    g += `<rect x="${cx - bw / 2}" y="0" width="${bw}" height="${H}" fill="transparent" data-act="sel" data-c="${id}" data-i="${i}" style="cursor:pointer"><title>${fmt(v)} ${unit}</title></rect>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" class="chart bars" role="img" aria-label="${field} لكل يوم">${g}</svg>`;
}

function viewWeek() {
  const ws = weekStart(new Date()); ws.setDate(ws.getDate() + 7 * (ui.weekOff || 0));
  const we = new Date(ws); we.setDate(ws.getDate() + 6);
  const wsk = keyOf(ws), wek = keyOf(we), today = todayKey();
  const stats = Array.from({ length: 7 }, (_, i) => dayStats(addDays(wsk, i)));
  const past = stats.filter(s => s.k <= today);
  const planned = stats.filter(s => s.training).length, done = stats.filter(s => s.training && s.done).length;
  const sets = stats.reduce((a, s) => a + s.sets, 0), vol = stats.reduce((a, s) => a + s.vol, 0);
  const closed = stats.filter(s => s.k < today), fed = closed.filter(s => s.meals), avg = f => fed.length ? fed.reduce((a, s) => a + s[f], 0) / fed.length : null;
  const T = AI.targets, kcal = avg("kcal"), prot = avg("protein");
  const watered = closed.filter(s => s.water > 0), water = watered.length ? watered.reduce((a, s) => a + s.water, 0) / watered.length : null;
  const wAvg = (a, b) => { const v = store.body.filter(e => e.w && e.d >= a && e.d <= b).map(e => +e.w); return v.length ? v.reduce((x, y) => x + y) / v.length : null; };
  const wNow = wAvg(wsk, wek), wPrev = wAvg(addDays(wsk, -7), addDays(wsk, -1));
  const prs = weekPRs(wsk, wek);
  const tile = (v, u, l) => `<div class="target"><b>${v}</b><span>${u}</span><small>${l}</small></div>`;
  let h = `<section class="hero compact"><h1>${ui.weekOff ? "أسبوع " + short(ws) + " – " + short(we) : "الأسبوع"}</h1><p class="sub">${phaseLabel(ui.weekOff ? wsk : today)} • من السبت ${short(ws)}</p></section>
  <div class="datenav"><button class="btn soft" data-act="wk" data-d="-1">الأسبوع اللي فات</button>${ui.weekOff ? `<button class="btn soft" data-act="wk" data-d="0">الأسبوع ده</button>` : ""}<button class="btn soft" data-act="wk" data-d="1">اللي بعده</button></div>
  <div class="targets three">
    ${tile(`${done}/${planned}`, "تمرين", "اتعمل")}
    ${tile(fmt(sets), "مجموعة", vol >= 10000 ? `حجم ${(vol / 1000).toFixed(1)} طن` : `حجم ${fmt(vol)} كجم`)}
    ${tile(prs.length, "تمرين", "وزنه زاد")}
    ${tile(kcal == null ? "—" : fmt(kcal), "سعر", "متوسط اليوم")}
    ${tile(prot == null ? "—" : fmt(prot), "جم", "بروتين/يوم")}
    ${tile(water == null ? "—" : water.toFixed(1), "لتر", "مية/يوم")}
  </div>
  <p class="muted small center">المتوسطات من الأيام اللي خلصت بس (من غير النهارده)${fed.length ? ` • ${fed.length} ${fed.length === 1 ? "يوم" : "أيام"} متسجل فيها أكل` : ""}</p>
  <div hidden>
  </div>
  ${wNow != null ? `<p class="why">الوزن: متوسط الأسبوع <b>${wNow.toFixed(1)}</b> كجم${wPrev != null ? ` (${wNow - wPrev > 0 ? "+" : ""}${(wNow - wPrev).toFixed(1)} عن اللي قبله)` : ""}</p>` : ""}
  <section class="card"><div class="row-between"><b>السعرات كل يوم</b><span class="muted small">دوس على العمود</span></div>${dayBars("kcal", stats, "kcal", T.kcal, "سعر")}</section>
  <section class="card"><div class="row-between"><b>البروتين كل يوم</b><span class="muted small">جم</span></div>${dayBars("protein", stats, "protein", T.protMin, "جم")}</section>
  <section class="card"><b>الالتزام</b>
    <div class="habits">
      <span></span>${stats.map(s => `<span class="hd ${s.k === today ? "today" : ""}">${DAY_SHORT[parseKey(s.k).getDay()]}</span>`).join("")}
      ${[
        ["تمرين", s => s.training ? (s.done ? 1 : s.k < today ? 0 : null) : "r"],
        ["بروتين", s => s.meals ? (s.protein >= T.protMin ? 1 : 0) : (s.k < today ? 0 : null)],
        ["سعرات", s => s.meals ? (s.kcal <= T.kcalMax * 1.03 ? 1 : 0) : (s.k < today ? 0 : null)],
        ["مية 3 لتر", s => s.water >= 3 ? 1 : (s.k < today ? 0 : null)],
        ["كرياتين", s => s.supps.creatine ? 1 : (s.k < today ? 0 : null)],
        ...(store.physio.length ? [["فيزيو", s => s.physio ? 1 : (s.k < today ? 0 : null)]] : [])
      ].map(([l, f]) => `<span class="hl">${l}</span>` + stats.map(s => { let v = s.k > today ? null : f(s); if (s.k === today && v === 0) v = null; return `<span class="hc ${v === 1 ? "ok" : v === 0 ? "miss" : v === "r" ? "rest" : ""}">${v === 1 ? "✓" : v === 0 ? "✕" : v === "r" ? "–" : ""}</span>`; }).join("")).join("")}
    </div>
    <p class="muted small">✓ اتعمل • ✕ متعملش • – راحة</p>
  </section>
  ${prs.length ? `<section class="card"><b>أوزان زادت الأسبوع ده</b>${prs.slice(0, 8).map(p => `<div class="tl"><b>${esc(exName(p.key))}</b><span dir="ltr">${p.from} → ${p.to} kg</span></div>`).join("")}</section>` : ""}
  <h2 class="block-title">الأيام</h2>`;
  for (const s of stats) {
    const d = parseKey(s.k), S = SESSIONS[s.sess], rec = store.days[s.k];
    const info = [s.sets ? `${s.sets} مجموعة` : "", s.meals ? `${fmt(s.kcal)} سعر • ${fmt(s.protein)} بروتين` : ""].filter(Boolean).join(" • ");
    h += `<button class="day-row ${s.k === today ? "today" : ""} ${rec && rec.done ? "done" : ""}" data-act="openDay" data-k="${s.k}">
      <span class="day-name">${DAY_NAMES[d.getDay()]}<small>${short(d)}</small></span>
      <span class="day-sess"><b>${esc(S.title)}${store.skips.includes(s.k) ? " (تأجيل)" : ""}</b><small>${esc(info || S.sub)}</small></span>
      <span class="day-st">${rec && rec.done ? ICON.check : s.k === today ? "النهارده" : ""}</span>
    </button>`;
  }
  h += `<section class="card"><b>ليه كده؟</b>
    <ul class="rules">
      <li>برنامج جيمياوي: ${SEQ.map(s => `<bdi>${SESSIONS[s].title}</bdi>`).join(" ← ")}، بتلف بالترتيب على ${7 - restDays().length} أيام تمرين في الأسبوع. أيام الراحة بتتغير من الإعدادات.</li>
      <li>التمارين اللي عليها «إضافي» من البرنامج اللي فات (ساعد، بطن، جلوتس) واتوزعت على الأيام.</li>
      <li>فاتك يوم؟ التطبيق هيسألك تعمله النهارده عشان الدورة متتنطش. ومش هتمرن النهارده؟ دوس «أجّل لبكرة».</li>
      <li>التمارين اللي عليها «ريسك» دوس على العلامة تشوف السبب والبديل الآمن.</li>
    </ul></section>`;
  return h;
}

function viewFood() {
  const k = ui.foodDate || todayKey(), rec = day(k), w = rec.water || 0, isToday = k === todayKey();
  let h = `<section class="hero compact"><h1>الأكل</h1><p class="sub">صيام متقطع • وجبة واحدة • من غير نشويات</p></section>
  <div class="targets">${FOOD.targets.map(t => `<div class="target"><b>${esc(t.v)}</b><span>${esc(t.u)}</span><small>${esc(t.k)}</small></div>`).join("")}</div>
  <p class="why">${esc(FOOD.why)}</p>
  <div class="datenav">
    <button class="btn soft" data-act="fday" data-d="-1">اليوم اللي فات</button>
    <label class="dpick"><b>${esc(dayLabel(k))}</b><small>غيّر اليوم</small><input type="date" data-act="fdate" value="${k}" max="${todayKey()}"></label>
    ${isToday ? `<button class="btn soft" disabled>اللي بعده</button>` : `<button class="btn soft" data-act="fday" data-d="1">اللي بعده</button>`}
  </div>
  ${foodLogHTML(k)}
  <section class="card">
    <div class="row-between"><b>مية ${esc(dayLabel(k))}</b><span><b>${(w * 0.25).toFixed(2).replace(/\.?0+$/, "")}</b> / 3.5 لتر</span></div>
    <div class="cups">${Array.from({ length: 14 }, (_, i) => `<button class="cup ${i < w ? "on" : ""}" data-act="cup" data-i="${i}" aria-label="كوباية ${i + 1}"></button>`).join("")}</div>
    <p class="muted small">كل كوباية 250 مل. أقل حاجة 12 كوباية (3 لتر)، و14 في أيام التمرين.</p>
  </section>
  <h2 class="block-title">يومك</h2>
  <section class="card timeline">${FOOD.timeline.map(t => `<div class="tl"><b>${esc(t.t)}</b><span>${esc(t.d)}</span></div>`).join("")}</section>
  <h2 class="block-title">الوجبة: اختار بروتين واحد</h2>
  ${FOOD.proteins.map(p => `<section class="card protein"><div class="row-between"><b>${esc(p.n)}</b><span class="pill">${esc(p.p)} جم بروتين • ${esc(p.c)} سعر</span></div><p>${esc(p.q)}</p>${p.tip ? `<p class="muted small">${esc(p.tip)}</p>` : ""}</section>`).join("")}
  <h2 class="block-title">وجنبه</h2>
  <section class="card">${FOOD.plate.map(p => `<div class="tl"><b>${esc(p.n)}</b><span>${esc(p.d)}</span></div>`).join("")}</section>
  <h2 class="block-title">المكملات</h2>
  <section class="card">${FOOD.supps.map(s => `<button class="check-row ${rec.supps[s.key] ? "on" : ""}" data-act="supp" data-key="${s.key}"><span class="box">${ICON.check}</span><span><b>${esc(s.n)}</b> <span class="pill">${esc(s.dose)}</span><small>${esc(s.when)}: ${esc(s.why)}</small></span></button>`).join("")}
  <p class="muted small">${esc(FOOD.suppNote)}</p></section>
  <h2 class="block-title">نصايح</h2>
  <section class="card"><ul class="rules">${FOOD.tips.map(t => `<li>${esc(t)}</li>`).join("")}</ul></section>
  <h2 class="block-title">المتابعة كل أسبوع</h2>
  <section class="card"><ul class="rules">${FOOD.rules.map(t => `<li>${esc(t)}</li>`).join("")}</ul></section>`;
  return h;
}

function chartSVG(points) {
  if (points.length < 2) return "";
  const W = 340, H = 150, P = 26;
  const xs = points.map(p => parseKey(p.d).getTime()), ys = points.map(p => p.w);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.floor(Math.min(...ys) - 1), y1 = Math.ceil(Math.max(...ys) + 1);
  const X = t => P + (x1 === x0 ? 0 : (t - x0) / (x1 - x0)) * (W - 2 * P);
  const Y = v => H - P + 4 - ((v - y0) / (y1 - y0)) * (H - 2 * P);
  const path = points.map((p, i) => `${i ? "L" : "M"}${X(xs[i]).toFixed(1)},${Y(p.w).toFixed(1)}`).join(" ");
  const grid = [y0, (y0 + y1) / 2, y1].map(v => `<line x1="${P}" x2="${W - P}" y1="${Y(v)}" y2="${Y(v)}" class="grid"/><text x="${W - P + 4}" y="${Y(v) + 4}" class="axis">${Math.round(v)}</text>`).join("");
  const dots = points.map((p, i) => `<circle cx="${X(xs[i])}" cy="${Y(p.w)}" r="3.5" class="dot"/>`).join("");
  const lastP = points[points.length - 1];
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="منحنى الوزن" direction="ltr">${grid}<path d="${path}" class="line"/>${dots}
    <text x="${X(xs[xs.length - 1])}" y="${Y(lastP.w) - 9}" text-anchor="end" class="label">${lastP.w}</text></svg>`;
}

function viewProgress() {
  const entries = store.body.slice().sort((a, b) => a.d < b.d ? -1 : 1);
  const weights = [...HISTORY.map(h => ({ d: h.d, w: h.w })), ...entries.filter(e => e.w).map(e => ({ d: e.d, w: +e.w }))].sort((a, b) => a.d < b.d ? -1 : 1);
  const recent = weights.filter(p => parseKey(p.d) >= new Date(2026, 4, 1));
  // متوسط آخر 7 أيام مقابل اللي قبله
  const now = new Date(); const avg = (from, to) => { const v = entries.filter(e => e.w && parseKey(e.d) > from && parseKey(e.d) <= to).map(e => +e.w); return v.length ? v.reduce((a, b) => a + b) / v.length : null; };
  const d7 = new Date(now); d7.setDate(now.getDate() - 7); const d14 = new Date(now); d14.setDate(now.getDate() - 14);
  const a1 = avg(d7, now), a0 = avg(d14, d7);
  const waists = entries.filter(e => e.waist);
  const today = entries.find(e => e.d === todayKey()) || {};
  return `<section class="hero compact"><h1>التقدم</h1><p class="sub">وزن ووسط، والأوزان بتاعة التمارين بتتسجل لوحدها</p></section>
  <section class="card">
    <b>سجّل النهارده</b>
    <div class="row-gap inputs">
      <label>الوزن<input inputmode="decimal" id="in-w" value="${esc(today.w || "")}" placeholder="كجم"></label>
      <label>الوسط<input inputmode="decimal" id="in-waist" value="${esc(today.waist || "")}" placeholder="سم"></label>
      <button class="btn primary" data-act="saveBody">سجّل</button>
    </div>
    <p class="muted small">الوزن: السبت والتلات والخميس الصبح. الوسط: الجمعة عند السُرّة.</p>
  </section>
  <div class="targets three">
    <div class="target"><b>${a1 ? a1.toFixed(1) : "—"}</b><span>كجم</span><small>متوسط آخر 7 أيام</small></div>
    <div class="target"><b dir="ltr">${a1 && a0 ? ((a1 - a0 > 0 ? "+" : "") + (a1 - a0).toFixed(1)) : "—"}</b><span>كجم</span><small>عن الأسبوع اللي قبله</small></div>
    <div class="target"><b>${waists.length ? waists[waists.length - 1].waist : INBODY_LAST.waist}</b><span>سم</span><small>الوسط${waists.length ? "" : " (InBody " + INBODY_LAST.date + ")"}</small></div>
  </div>
  <section class="card"><b>الوزن من مايو</b>${chartSVG(recent)}<p class="muted small">من أكتوبر 2024: ${weights.map(p => p.w).slice(0, 4).join(" ← ")}${weights.length > 4 ? " ← …" : ""}</p></section>
  <section class="card"><b>آخر InBody (${INBODY_LAST.date})</b>
    <div class="kv">${INBODY_LAST.items.map(i => `<div><small>${esc(i.k)}</small><b>${esc(i.v)}</b>${i.was ? `<small>${esc(INBODY_LAST.prevDate)}: ${esc(i.was)}</small>` : ""}</div>`).join("")}</div>
    <p class="muted small">اعمل InBody كل 6–8 أسابيع، على نفس الجهاز وفي نفس الميعاد تقريبًا، وابعتهولي عشان أظبط الأرقام. الجاي: آخر ديسمبر أو أول يناير.</p>
  </section>
  ${entries.length ? `<section class="card"><b>السجل</b><div class="log">${entries.slice().reverse().slice(0, 20).map(e => `<div><span>${DAY_NAMES[parseKey(e.d).getDay()]} ${short(parseKey(e.d))}</span><span>${e.w ? e.w + " كجم" : ""}</span><span>${e.waist ? e.waist + " سم" : ""}</span></div>`).join("")}</div></section>` : ""}`;
}

function viewSettings() {
  return `<section class="hero compact"><h1>الإعدادات</h1></section>
  <section class="card">
    <b>الفيديوهات</b>
    <p class="muted small">الفيديوهات متشفرة، ومحدش يقدر يشغلها غيرك بالكود.</p>
    ${store.code ? `<p class="okline">${ICON.check} الكود متسجل</p>` : `<div class="row-gap inputs"><input id="in-code" placeholder="كود الفيديوهات" autocapitalize="off" autocomplete="off" spellcheck="false" dir="ltr"><button class="btn primary" data-act="saveCode">تمام</button></div><p class="err" id="code-err"></p>`}
    <p id="offline-status" class="muted small">بشوف الفيديوهات المتنزلة…</p>
    <button class="btn soft" data-act="downloadAll">نزّل كل الفيديوهات عشان تشتغل من غير نت</button>
  </section>
  <section class="card">
    <b>أيام الراحة</b>
    <p class="muted small">التمارين الستة (${SEQ.map(s => `<bdi>${SESSIONS[s].title}</bdi>`).join(" ← ")}) بتلف بالترتيب على باقي الأيام. هتتمرن ${7 - restDays().length} أيام في الأسبوع.</p>
    <div class="daypick">${WEEK_ORDER.map(g => `<button class="${restDays().includes(g) ? "on" : ""}" data-act="restday" data-g="${g}">${DAY_NAMES[g]}</button>`).join("")}</div>
  </section>
  ${aiSettingsHTML()}
  ${Object.keys(GATES).length ? `<section class="card">
    <b>الفيزيو سمحلك؟</b>
    <p class="muted small">متفعّلش حاجة من دول غير لما الفيزيو يقولك صراحةً.</p>
    ${Object.entries(GATES).map(([g, x]) => toggle(g, x.title, x.sub)).join("")}
  </section>` : ""}
  <section class="card">
    <b>تمارين العلاج الطبيعي</b>
    <p class="muted small">اكتب كل تمرين الفيزيو مديهولك، هيظهرلك كل يوم كـ checklist.</p>
    ${store.physio.map((p, i) => `<div class="physio-edit"><span>${esc(p)}</span><button class="link danger" data-act="delPhysio" data-i="${i}">امسح</button></div>`).join("")}
    <div class="row-gap inputs"><input id="in-physio" placeholder="مثال: External rotation بالأستك 3×15"><button class="btn primary" data-act="addPhysio">ضيف</button></div>
  </section>
  <section class="card">
    <b>نسخة احتياطية</b>
    <p class="muted small">كل تسجيلاتك محفوظة على الموبايل ده بس. خد نسخة كل كام أسبوع.</p>
    <div class="row-gap"><button class="btn soft" data-act="export">احفظ نسخة</button><label class="btn soft">استرجع نسخة<input type="file" accept="application/json,.json" data-act="import" hidden></label></div>
  </section>
  <p class="muted small center">البرنامج: المرحلة الأولى • اتعمل 24/9/2026<br>لما الفيزيو يسمح بحاجة جديدة، أو تعمل InBody، قولّي وأحدّث البرنامج.</p>`;
}
function toggle(g, t, s) {
  return `<button class="toggle ${store.gates[g] ? "on" : ""}" data-act="gate" data-g="${g}"><span><b>${esc(t)}</b><small>${esc(s)}</small></span><i></i></button>`;
}

// ============ الأحداث ============
document.addEventListener("click", async ev => {
  const el = ev.target.closest("[data-act]");
  if (!el || el.tagName === "INPUT" || el.tagName === "SELECT") return;
  const a = el.dataset.act, k = ui.date;
  if (a === "tab") { ui.tab = el.dataset.tab; if (ui.tab === "today") { ui.date = todayKey(); ui.follow = true; } if (ui.tab === "food") ui.foodDate = todayKey(); if (ui.tab === "week") ui.weekOff = 0; render(); if (ui.tab === "settings") offlineStatus(); return; }
  if (a === "toggle") { ui.open[el.dataset.id] = !ui.open[el.dataset.id]; rerender(); return; }
  if (a === "goToday") { ui.date = todayKey(); ui.follow = true; render(); return; }
  if (a === "openDay") { ui.date = el.dataset.k; ui.follow = ui.date === todayKey(); ui.tab = "today"; render(); return; }
  if (a === "check") { const r = day(k); r.checks[el.dataset.id] = !r.checks[el.dataset.id]; save(); rerender(); return; }
  if (a === "physio") { const r = day(k); r.physio[el.dataset.i] = !r.physio[el.dataset.i]; save(); rerender(); return; }
  if (a === "supp") { const r = day(ui.foodDate || todayKey()); r.supps[el.dataset.key] = !r.supps[el.dataset.key]; save(); rerender(); return; }
  if (a === "water") { const r = day(k); r.water = Math.max(0, Math.min(20, (r.water || 0) + +el.dataset.d)); save(); rerender(); return; }
  if (a === "cup") { const r = day(ui.foodDate || todayKey()); const i = +el.dataset.i; r.water = r.water === i + 1 ? i : i + 1; save(); rerender(); return; }
  if (a === "finish") { const r = day(k); r.done = !r.done; if (r.done && !r.session) r.session = sessionFor(k); save(); rerender(); if (r.done) toast("عاش! 💪 اتسجّل"); return; }
  if (a === "set") {
    const r = day(k), key = el.dataset.key, i = +el.dataset.i;
    if (inPhase3(k) && !r.session) r.session = sessionFor(k);
    r.sets[key] = r.sets[key] || [];
    const s = (r.sets[key][i] = r.sets[key][i] || {});
    // لو فاضي خد أرقام المرة اللي فاتت
    if (!s.d && !s.w && !s.r) { const l = lastTime(key, k); const ls = l && l.sets[i]; if (ls) { s.w = ls.w; s.r = ls.r; } }
    s.d = !s.d; save(); rerender();
    if (s.d) startTimer(+el.dataset.rest, el.dataset.name);
    return;
  }
  if (a === "video") { openVideo(el.dataset.ex); return; }
  if (a === "gate") { store.gates[el.dataset.g] = !store.gates[el.dataset.g]; save(); rerender(); return; }
  if (a === "addPhysio") { const v = $("#in-physio").value.trim(); if (v) { store.physio.push(v); save(); rerender(); } return; }
  if (a === "delPhysio") { store.physio.splice(+el.dataset.i, 1); save(); rerender(); return; }
  if (a === "saveBody") {
    const w = $("#in-w").value.trim().replace(",", "."), wa = $("#in-waist").value.trim().replace(",", ".");
    if (!w && !wa) return;
    const t = todayKey(); let e = store.body.find(x => x.d === t); if (!e) store.body.push(e = { d: t });
    if (w) e.w = w; if (wa) e.waist = wa; save(); rerender(); toast("اتسجّل"); return;
  }
  if (a === "saveCode") { saveCode(); return; }
  if (a === "downloadAll") { downloadAll(); return; }
  if (a === "export") { exportData(); return; }
  if (a === "timerAdd") { timer.end += 15000; timer.total += 15; return; }
  if (a === "timerSkip") { stopTimer(); return; }
  if (a === "closeVideo") { closeVideo(); return; }
  if (a === "analyze") { analyzeMeal(); return; }
  if (a === "unpick") { ui.pick = null; rerender(); return; }
  if (a === "coffee") { const fk = ui.foodDate || todayKey(); addMeal(fk, { t: timeFor(fk, 15), items: [{ ...AI.coffee }], quick: true }); rerender(); toast("اتضافت القهوة"); return; }
  if (a === "manual") { const fk = ui.foodDate || todayKey(); setDraft({ k: fk, t: timeFor(fk, 21) }, { items: [{ name: "", grams: 100, kcal: 0, protein: 0, fat: 0, carbs: 0 }] }); ui.open["de-0"] = true; rerender(); $("#draft")?.scrollIntoView({ block: "start" }); return; }
  if (a === "dadd") { const d = store.draft; d.items.push({ name: "", grams: 100, kcal: 0, protein: 0, fat: 0, carbs: 0, base: { grams: 100, kcal: 0, protein: 0, fat: 0, carbs: 0 } }); ui.open["de-" + (d.items.length - 1)] = true; save(); rerender(); return; }
  if (a === "fday") { const n = addDays(ui.foodDate || todayKey(), +el.dataset.d); ui.foodDate = n > todayKey() ? todayKey() : n; store.draft = null; save(); rerender(); return; }
  if (a === "wk") { ui.weekOff = el.dataset.d === "0" ? 0 : (ui.weekOff || 0) + +el.dataset.d; render(); return; }
  if (a === "skip") { if (!store.skips.includes(el.dataset.k)) store.skips.push(el.dataset.k); save(); rerender(); toast(el.dataset.k === todayKey() ? "اتأجّل لبكرة" : "تمام، اعمله النهارده"); return; }
  if (a === "unskip") { store.skips = store.skips.filter(s => s !== el.dataset.k); save(); rerender(); return; }
  if (a === "restday") {
    const g = +el.dataset.g, cur = restDays(), next = cur.includes(g) ? cur.filter(x => x !== g) : [...cur, g];
    if (next.length < 1 || next.length > 3) { toast("اختار من يوم لـ 3 أيام راحة"); return; }
    setRestDays(next.sort()); rerender(); toast(`تمام: ${7 - next.length} أيام تمرين في الأسبوع`); return;
  }
  if (a === "sel") { ui.sel = ui.sel || {}; ui.sel[el.dataset.c] = ui.sel[el.dataset.c] === +el.dataset.i ? -1 : +el.dataset.i; rerender(); return; }
  if (a === "useAlt") { store.swaps[el.dataset.key] = true; save(); rerender(); toast("اتبدّل بالبديل الآمن"); return; }
  if (a === "useOrig") { delete store.swaps[el.dataset.key]; save(); rerender(); return; }
  if (a === "ddel") { store.draft.items.splice(+el.dataset.i, 1); save(); rerender(); return; }
  if (a === "dcancel") { store.draft = null; save(); rerender(); return; }
  if (a === "dsave") {
    store.draft.items = store.draft.items.filter(x => (x.name || "").trim());
    if (!store.draft.items.length) { toast("اكتب اسم صنف واحد على الأقل"); rerender(); return; }
    const dr = store.draft, m = { t: dr.t, thumb: dr.thumb, note: dr.note, advice: dr.advice, confidence: dr.confidence, items: dr.items.map(({ base, ...x }) => x) };
    if (dr.editIndex != null) { day(dr.k).meals[dr.editIndex] = m; save(); } else addMeal(dr.k, m);
    store.draft = null; save(); rerender(); toast("اتسجّلت"); return;
  }
  if (a === "medit") { const fk = ui.foodDate || todayKey(), m = day(fk).meals[+el.dataset.i]; setDraft({ k: fk, t: m.t, thumb: m.thumb, note: m.note }, m, +el.dataset.i); rerender(); $("#draft")?.scrollIntoView({ block: "start" }); return; }
  if (a === "mdel") { if (confirm("تمسح الوجبة دي؟")) { day(ui.foodDate || todayKey()).meals.splice(+el.dataset.i, 1); save(); rerender(); } return; }
  if (a === "qdel") { store.queue.splice(+el.dataset.i, 1); save(); rerender(); return; }
  if (a === "qretry") { (store.queue || []).forEach(q => delete q.err); processQueue(); return; }
  if (a === "saveKey") { const raw = $("#in-key").value, v = cleanKey(raw); if (!v) return; store.ai = { ...(store.ai || {}), key: v }; save(); rerender(); if (v !== raw.trim()) toast("شلت مسافات أو حروف مخفية كانت في المفتاح", 3500); testKey(); processQueue(); return; }
  if (a === "clearKey") { if (confirm("تمسح المفتاح من الموبايل؟")) { delete store.ai.key; save(); rerender(); } return; }
  if (a === "testKey") { testKey(); return; }
});
document.addEventListener("input", ev => {
  const el = ev.target;
  if (el.id === "meal-note") { ui.note = el.value; return; }
  if (el.dataset.act === "dgrams") {
    const it = store.draft.items[+el.dataset.i], g = parseFloat(el.value.replace(",", "."));
    if (g > 0 && it.base.grams > 0) { const f = g / it.base.grams; it.grams = g; ["kcal", "protein", "fat", "carbs"].forEach(x => { it[x] = it.base[x] * f; }); save(); updateDraftDom(); }
    else if (g > 0) { it.grams = g; it.base = { grams: g, kcal: +it.kcal || 0, protein: +it.protein || 0, fat: +it.fat || 0, carbs: +it.carbs || 0 }; save(); }
    return;
  }
  if (el.dataset.act === "dname") { store.draft.items[+el.dataset.i].name = el.value; save(); return; }
  if (el.dataset.act === "dmac") {
    const it = store.draft.items[+el.dataset.i], v = parseFloat(el.value.replace(",", ".")) || 0;
    it[el.dataset.f] = v; it.base = { grams: +it.grams || 0, kcal: +it.kcal || 0, protein: +it.protein || 0, fat: +it.fat || 0, carbs: +it.carbs || 0 }; save(); updateDraftDom(); return;
  }
  if (el.dataset.act === "input") {
    const r = day(ui.date), key = el.dataset.key, i = +el.dataset.i;
    if (inPhase3(ui.date) && !r.session) r.session = sessionFor(ui.date);
    r.sets[key] = r.sets[key] || [];
    const s = (r.sets[key][i] = r.sets[key][i] || {});
    s[el.dataset.f] = el.value.replace(",", ".");
    save();
  }
});
document.addEventListener("change", ev => {
  const el = ev.target;
  if (el.dataset.act === "swap") { const r = day(ui.date); r.session = el.value === scheduledFor(ui.date) ? undefined : el.value; save(); rerender(); }
  if (el.dataset.act === "import") importData(el.files[0]);
  if (el.dataset.act === "fdate" && el.value) { ui.foodDate = el.value > todayKey() ? todayKey() : el.value; store.draft = null; save(); rerender(); }
  if (el.id === "in-model") { store.ai = { ...(store.ai || {}), model: el.value.trim() || AI.defaultModel }; save(); }
  if (el.dataset.act === "pick" && el.files[0]) {
    loadImage(el.files[0]).then(img => { ui.pick = { img: toJpeg(img, 1024, 0.8), thumb: toJpeg(img, 240, 0.6) }; rerender(); })
      .catch(() => toast("الصورة دي مش راضية تفتح، جرب واحدة تانية"));
  }
});
document.querySelector(".tabbar").addEventListener("click", ev => {
  const b = ev.target.closest("button"); if (!b) return;
  ui.tab = b.dataset.tab; if (ui.tab === "today") { ui.date = todayKey(); ui.follow = true; } if (ui.tab === "food") ui.foodDate = todayKey(); if (ui.tab === "week") ui.weekOff = 0; render(); if (ui.tab === "settings") offlineStatus();
});

function toast(t, ms = 1800) { const el = $("#toast"); el.textContent = t; el.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove("show"), ms); }

// ============ تايمر الراحة ============
const timer = { end: 0, total: 0, id: 0 };
let actx;
let wakeLock = null;
async function keepAwake() { try { if ("wakeLock" in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request("screen"); wakeLock.addEventListener("release", () => { wakeLock = null; }); } } catch (e) {} }
// iOS بيوقف المزيكا لو الصفحة فتحت صوت. "ambient" بيخلّي الصوت يتخلط مع المزيكا من غير ما يوقفها؛
// ولو الموبايل مش بيدعمها، منفتحش صوت خالص ونكتفي بالتنبيه على الشاشة.
const canMixAudio = () => { try { if (navigator.audioSession) { navigator.audioSession.type = "ambient"; return true; } } catch (e) {} return false; };
function startTimer(sec, name) {
  keepAwake();
  if (canMixAudio()) { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch (e) {} }
  timer.end = Date.now() + sec * 1000; timer.total = sec;
  $("#timer-name").textContent = "راحة • " + name;
  $("#timer").classList.add("show");
  clearInterval(timer.id); timer.id = setInterval(tick, 250); tick();
}
function tick() {
  const left = Math.max(0, (timer.end - Date.now()) / 1000);
  $("#timer-left").textContent = fmtTime(Math.ceil(left));
  $("#timer-bar").style.width = (100 - left / timer.total * 100) + "%";
  if (left <= 0) { beep(); setTimeout(stopTimer, 900); clearInterval(timer.id); toast("يلا المجموعة الجاية"); }
}
function stopTimer() { clearInterval(timer.id); $("#timer").classList.remove("show"); }
function beep() {
  const t = $("#timer"); t.classList.add("flash"); setTimeout(() => t.classList.remove("flash"), 900);
  if (actx) try {
    const now = actx.currentTime;
    [0, 0.25, 0.5].forEach(t => { const o = actx.createOscillator(), g = actx.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.25, now + t); g.gain.exponentialRampToValueAtTime(0.001, now + t + 0.18); o.connect(g).connect(actx.destination); o.start(now + t); o.stop(now + t + 0.2); });
  } catch (e) {}
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
}

// ============ الفيديوهات المتشفرة ============
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
let keyPromise = null;
function getKey(code) {
  return crypto.subtle.importKey("raw", new TextEncoder().encode(code), "PBKDF2", false, ["deriveKey"])
    .then(base => crypto.subtle.deriveKey({ name: "PBKDF2", salt: b64(CRYPTO.salt), iterations: CRYPTO.iterations, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]));
}
async function decrypt(key, buf) {
  const u = new Uint8Array(buf);
  return crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(0, 12) }, key, u.slice(12));
}
async function checkCode(code) {
  try { const key = await getKey(code); const pt = await decrypt(key, b64(CRYPTO.check)); return new TextDecoder().decode(pt) === "ok" ? key : null; } catch (e) { return null; }
}
async function saveCode() {
  const code = $("#in-code").value.trim().toLowerCase();
  const key = await checkCode(code);
  if (!key) { $("#code-err").textContent = "الكود غلط، جرب تاني"; return; }
  store.code = code; save(); keyPromise = Promise.resolve(key); rerender(); offlineStatus(); toast("تمام، الفيديوهات اشتغلت"); downloadAll();
}
function ensureKey() { if (!store.code) return null; return (keyPromise = keyPromise || getKey(store.code)); }
const blobCache = {};
async function openVideo(exId) {
  const e = EX[exId], m = $("#video-modal");
  $("#vm-title").innerHTML = `<b dir="ltr">${esc(e.en)}</b><span>${esc(e.ar)}</span>`;
  $("#vm-cues").innerHTML = e.cues.map(c => `<li>${esc(c)}</li>`).join("") + (e.safe ? `<li class="safe">${esc(e.safe)}</li>` : "");
  const v = $("#vm-video"), msg = $("#vm-msg");
  v.removeAttribute("src"); v.load(); msg.textContent = ""; m.classList.add("show"); document.body.classList.add("noscroll");
  if (!ensureKey()) { msg.innerHTML = `محتاج كود الفيديوهات الأول. <button class="link" data-act="tab" data-tab="settings" onclick="closeVideo()">روح للإعدادات</button>`; return; }
  msg.textContent = "بيحمّل…";
  try {
    if (!blobCache[e.video]) {
      const res = await fetch(`v2/${e.video}.bin`);
      if (!res.ok) throw new Error("net");
      const pt = await decrypt(await ensureKey(), await res.arrayBuffer());
      blobCache[e.video] = URL.createObjectURL(new Blob([pt], { type: "video/mp4" }));
    }
    if (!m.classList.contains("show")) return;
    v.src = blobCache[e.video]; msg.textContent = ""; v.play().catch(() => {});
  } catch (err) { msg.textContent = navigator.onLine ? "حصلت مشكلة في الفيديو، جرب تاني" : "الفيديو ده مش متنزل. افتح التطبيق مرة على واي فاي ونزّل الفيديوهات من الإعدادات"; }
}
function closeVideo() { const v = $("#vm-video"); v.pause(); $("#video-modal").classList.remove("show"); document.body.classList.remove("noscroll"); }
window.closeVideo = closeVideo;

const VIDEOS = [...new Set(Object.values(EX).map(e => e.video))];
async function offlineStatus() {
  if (!("caches" in window)) return;
  const el = $("#offline-status");
  const c = await caches.open("gym-videos");
  let n = 0; for (const v of VIDEOS) if (await c.match(new URL(`v2/${v}.bin`, location.href).href)) n++;
  const chip = $("#net-chip"); chip.hidden = n !== VIDEOS.length; chip.classList.toggle("ready", n === VIDEOS.length);
  if (el) el.textContent = n === VIDEOS.length ? `✓ كل الفيديوهات متنزلة (${n}) وشغالة من غير نت` : `متنزل ${n} من ${VIDEOS.length} فيديو`;

  return n;
}
let downloading = false;
async function downloadAll() {
  if (downloading || !("caches" in window)) return; downloading = true;
  const c = await caches.open("gym-videos"); let i = 0;
  // امسح الفيديوهات القديمة اللي اتشالت من البرنامج
  const keep = new Set(VIDEOS.map(v => new URL(`v2/${v}.bin`, location.href).href));
  for (const req of await c.keys()) if (!keep.has(req.url)) await c.delete(req);
  for (const v of VIDEOS) {
    const url = new URL(`v2/${v}.bin`, location.href).href;
    if (!(await c.match(url))) { try { const r = await fetch(url, { cache: "reload" }); if (r.ok) await c.put(url, r.clone()); } catch (e) {} }
    i++; const el = $("#offline-status"); if (el) el.textContent = `بينزّل… ${i}/${VIDEOS.length}`;
  }
  downloading = false; offlineStatus();
}

// ============ الأكل بالـAI ============
const AI_URL = "https://api.openai.com/v1/responses";
const MEAL_SCHEMA = {
  type: "object", additionalProperties: false, required: ["items", "advice", "confidence"],
  properties: {
    items: { type: "array", items: { type: "object", additionalProperties: false, required: ["name", "grams", "kcal", "protein", "fat", "carbs"],
      properties: { name: { type: "string" }, grams: { type: "number" }, kcal: { type: "number" }, protein: { type: "number" }, fat: { type: "number" }, carbs: { type: "number" } } } },
    advice: { type: "string" },
    confidence: { type: "string", enum: ["low", "medium", "high"] }
  }
};
const MEAL_SYSTEM = `You estimate the nutrition of one meal for a 25-year-old Egyptian man (77 kg) who is losing fat while keeping muscle and recovering from a shoulder injury.
He eats one meal a day (OMAD) around 9 pm, low-carb, Egyptian home cooking: whole roasted or grilled chicken, beef, fish, eggs, salads, cooked vegetables, cooked with butter, ghee (samna) or olive oil; sometimes cashews or macadamia. Daily targets: ${AI.targets.kcalMin}-${AI.targets.kcalMax} kcal and ${AI.targets.protMin}-${AI.targets.protMax} g protein, ${AI.targets.fatMin}-${AI.targets.fatMax} g fat, ${AI.targets.carbMin}-${AI.targets.carbMax} g carbs (mostly from vegetables).

For every food in the photo and/or the note:
- Estimate the edible cooked weight in grams (no bones), then kcal, protein, fat and carbs for that weight.
- Judge scale from the plate (about 26 cm), cutlery, hands and containers. A whole medium chicken is 1.2-1.4 kg raw, about 550-650 g of edible cooked meat.
- Cooking fat is usually invisible. If the food looks glossy or fried, or the note mentions butter, ghee or oil, add the fat as its own item. If unsure, add a conservative amount (1 tablespoon) and mention it in the advice.
- When the note gives quantities, trust the note over the photo.
- Round grams to the nearest 5 and kcal to the nearest 5.
- Write item names as short Egyptian Arabic food names.

advice: one or two short sentences in Egyptian Arabic on how the day looks after this meal, using the totals already logged today, with one concrete fix if protein is short or calories are over (for example "زوّد 3 بيضات"). No medical claims.
confidence: how sure you are about the portions.
If the photo is not food, return an empty items list and say so in advice.`;

const mealTotals = items => items.reduce((t, i) => ({ kcal: t.kcal + (+i.kcal || 0), protein: t.protein + (+i.protein || 0), fat: t.fat + (+i.fat || 0), carbs: t.carbs + (+i.carbs || 0) }), { kcal: 0, protein: 0, fat: 0, carbs: 0 });
const dayTotals = k => mealTotals((day(k).meals || []).flatMap(m => m.items));
const r0 = v => Math.round(v);

function loadImage(file) {
  return new Promise((res, rej) => { const url = URL.createObjectURL(file); const img = new Image(); img.onload = () => { URL.revokeObjectURL(url); res(img); }; img.onerror = rej; img.src = url; });
}
function toJpeg(img, max, q) {
  const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement("canvas"); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", q);
}

// المفتاح بيتنسخ أحيانًا ومعاه مسافات أو حروف مخفية، ودول بيوقّعوا الطلب قبل ما يطلع
const cleanKey = k => String(k || "").replace(/[^\x21-\x7E]/g, "");
const authKey = () => cleanKey((store.ai || {}).key);
// موديلات بديلة لو الموديل المختار مش متاح للحساب (بنختار أول واحد موجود فعلًا)
const AI_FALLBACKS = ["gpt-6-sol", "gpt-6-luna", "gpt-5.6-sol", "gpt-5.6-luna", "gpt-5.5", "gpt-5.4-mini", "gpt-5-mini", "gpt-4.1-mini", "gpt-4o-mini"];
// OpenAI بيبعت ردود الأخطاء (مفتاح غلط، مفيش رصيد…) من غير CORS، فالمتصفح بيخبّيها ويقول "Failed to fetch".
// طلب no-cors بينجح طول ما النت شغال، فبيفرّق بين مفيش نت وبين إن OpenAI رفض.
async function reachable() { try { await fetch("https://api.openai.com/v1/models", { mode: "no-cors", cache: "no-store" }); return true; } catch (e) { return false; } }
async function aiFetch(url, opts) {
  try { return await fetch(url, opts); }
  catch (e) { throw Object.assign(new Error("net"), { code: (await reachable()) ? "blocked" : "offline" }); }
}

async function callMealAI({ img, note, k }) {
  const ai = store.ai || {}, key = authKey();
  if (!key) throw Object.assign(new Error("nokey"), { code: "nokey" });
  const so = dayTotals(k);
  const text = `Already logged today before this meal: ${r0(so.kcal)} kcal, ${r0(so.protein)} g protein.\nUser note: ${note || "(none)"}${img ? "" : "\nNo photo: estimate from the note only."}`;
  const content = [{ type: "input_text", text }];
  if (img) content.push({ type: "input_image", image_url: img });
  const body = {
    model: ai.model || AI.defaultModel,
    input: [{ role: "system", content: MEAL_SYSTEM }, { role: "user", content }],
    reasoning: { effort: "low" },
    text: { format: { type: "json_schema", name: "meal", schema: MEAL_SCHEMA, strict: true } },
    max_output_tokens: 6000
  };
  const post = b => aiFetch(AI_URL, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` }, body: JSON.stringify(b) });
  let res = await post(body);
  // لو الموديل مش بيقبل reasoning نعيد من غيره
  if (res.status === 400 && /reasoning/i.test(await res.clone().text())) { delete body.reasoning; res = await post(body); }
  if (!res.ok) { const err = new Error("http"); err.code = res.status; try { err.detail = (await res.json()).error?.message; } catch (e) {} throw err; }
  const data = await res.json();
  const msg = (data.output || []).find(o => o.type === "message");
  const part = msg && (msg.content || []).find(c => c.type === "output_text");
  if (!part) throw Object.assign(new Error("empty"), { code: "empty" });
  const out = JSON.parse(part.text);
  out.items = (out.items || []).filter(i => i && i.name);
  return out;
}
function aiErrorText(e) {
  if (e.code === "nokey") return "ضيف مفتاح OpenAI من الإعدادات الأول";
  if (e.code === "offline") return "مفيش نت";
  if (e.code === "blocked") return "النت شغال بس OpenAI رفض الطلب. روح الإعدادات ودوس «اختبر» عشان تعرف السبب بالظبط";
  if (e.code === 401) return "المفتاح غلط أو اتلغى، راجعه في الإعدادات";
  if (e.code === 429) return "الرصيد خلص أو الحد الشهري اتعدّى، أو طلبات كتير. جرب كمان شوية";
  if (e.code === 404) return "الموديل ده مش متاح لحسابك، غيّره من الإعدادات";
  if (e.code === 400) return "الطلب اترفض: " + (e.detail || "");
  if (e.code === "empty") return "مقدرش يحلل ده. جرب صورة أوضح أو اكتب الأكل";
  if (e instanceof SyntaxError) return "الرد جه ناقص، جرب تاني";
  return "حصلت مشكلة، جرب تاني";
}

function addMeal(k, m) {
  const r = day(k); r.meals = r.meals || []; r.meals.push(m);
  // الصور الصغيرة بتتمسح بعد 45 يوم عشان المساحة
  const cut = new Date(); cut.setDate(cut.getDate() - 45); const ck = keyOf(cut);
  for (const [dk, rec] of Object.entries(store.days)) if (dk < ck && rec.meals) rec.meals.forEach(x => delete x.thumb);
  save();
}
function setDraft(job, out, editIndex) {
  store.draft = { k: job.k, t: job.t || Date.now(), thumb: job.thumb || null, note: job.note || "", advice: out.advice || "", confidence: out.confidence || "", editIndex,
    items: out.items.map(i => ({ ...i, base: { grams: +i.grams, kcal: +i.kcal, protein: +i.protein, fat: +i.fat, carbs: +i.carbs } })) };
  save();
}
async function analyzeMeal() {
  const note = (ui.note || "").trim();
  if (!ui.pick && !note) { toast("صوّر الأكل أو اكتب أكلت إيه"); return; }
  if (!authKey()) { toast("ضيف مفتاح OpenAI من الإعدادات الأول"); return; }
  const fk = ui.foodDate || todayKey();
  const job = { t: timeFor(fk, 21), k: fk, img: ui.pick ? ui.pick.img : null, thumb: ui.pick ? ui.pick.thumb : null, note };
  if (!navigator.onLine) { queueJob(job); return; }
  ui.busy = true; rerender();
  try { const out = await callMealAI(job); setDraft(job, out); ui.pick = null; ui.note = ""; }
  catch (e) { if (e.code === "offline") queueJob(job); else toast(aiErrorText(e), 6000); }
  ui.busy = false; if (ui.tab === "food") rerender();
}
function queueJob(job) {
  store.queue = store.queue || []; store.queue.push(job); ui.pick = null; ui.note = ""; save();
  toast("مفيش نت، هتتحسب لوحدها أول ما النت يرجع", 3500); if (ui.tab === "food") rerender();
}
async function processQueue() {
  if (!navigator.onLine || !(store.queue || []).length || !authKey() || processQueue.running) return;
  processQueue.running = true;
  while (store.queue.length) {
    const job = store.queue[0];
    try {
      const out = await callMealAI(job);
      addMeal(job.k, { t: job.t, thumb: job.thumb, note: job.note, items: out.items, advice: out.advice, confidence: out.confidence, auto: true });
      store.queue.shift(); save();
    } catch (e) { job.err = e.code === "offline" ? "" : aiErrorText(e); save(); break; }
  }
  processQueue.running = false; if (ui.tab === "food") rerender();
}
window.addEventListener("online", processQueue);

function bar(v, min, max) {
  const cls = v > max * 1.03 ? "over" : v >= min ? "ok" : "";
  return `<div class="bar"><i class="${cls}" style="width:${Math.min(100, v / max * 100)}%"></i></div>`;
}
const CONF = { low: "تقدير تقريبي", medium: "دقة متوسطة", high: "دقة كويسة" };

function foodLogHTML(k) {
  const r = day(k), tot = dayTotals(k), meals = r.meals || [], T = AI.targets, dr = store.draft;
  let h = `<section class="card">
    <b>أكل ${esc(dayLabel(k))}</b>
    <div class="nut-row"><span>السعرات</span><span><b>${r0(tot.kcal)}</b> / ${T.kcal}</span></div>${bar(tot.kcal, T.kcalMin, T.kcalMax)}
    <div class="nut-row"><span>البروتين</span><span><b>${r0(tot.protein)}</b> / ${T.protMin}–${T.protMax} جم</span></div>${bar(tot.protein, T.protMin, T.protMax)}
    <div class="nut-row"><span>الدهون</span><span><b>${r0(tot.fat)}</b> / ${T.fatMin}–${T.fatMax} جم</span></div>${bar(tot.fat, T.fatMin, T.fatMax)}
    <div class="nut-row"><span>الكارب</span><span><b>${r0(tot.carbs)}</b> / ${T.carbMin}–${T.carbMax} جم</span></div>${bar(tot.carbs, T.carbMin, T.carbMax)}
  </section>`;
  if (dr) {
    const dt = mealTotals(dr.items);
    h += `<section class="card draft" id="draft">
      <div class="row-between"><b>${dr.editIndex != null ? "عدّل الوجبة" : "راجع قبل ما تحفظ"}${dr.k !== todayKey() ? " • " + esc(dayLabel(dr.k)) : ""}</b>${dr.confidence ? `<span class="pill">${esc(CONF[dr.confidence] || dr.confidence)}</span>` : ""}</div>
      ${dr.thumb ? `<img class="draft-img" src="${dr.thumb}" alt="">` : ""}
      <p class="muted small">غيّر الجرامات والسعرات هتتحسب لوحدها، أو دوس «الأرقام» تعدّلها بإيدك.</p>
      ${dr.items.map((it, i) => `<div class="ditem">
        <div class="row-between"><input class="dname" data-act="dname" data-i="${i}" value="${esc(it.name)}" placeholder="اسم الأكل"><button class="link danger" data-act="ddel" data-i="${i}" aria-label="امسح">امسح</button></div>
        <div class="dnums"><label><input inputmode="numeric" data-act="dgrams" data-i="${i}" value="${r0(it.grams)}"><span>جم</span></label>
        <span id="dn-${i}">${r0(it.kcal)} سعر • ${r0(it.protein)} بروتين • ${r0(it.fat)} دهون • ${r0(it.carbs)} نشويات</span>
        <button class="link" data-act="toggle" data-id="de-${i}">الأرقام</button></div>
        ${ui.open["de-" + i] ? `<div class="dmacros">${[["kcal", "سعرات"], ["protein", "بروتين"], ["fat", "دهون"], ["carbs", "كارب"]].map(([f, l]) => `<label><span>${l}</span><input inputmode="decimal" data-act="dmac" data-i="${i}" data-f="${f}" value="${r0(it[f])}"></label>`).join("")}</div>` : ""}
      </div>`).join("")}
      <button class="btn soft" data-act="dadd">+ ضيف صنف</button>
      <p class="dtotal" id="dtotal">الإجمالي: <b>${r0(dt.kcal)}</b> سعر • <b>${r0(dt.protein)}</b> جم بروتين</p>
      ${dr.advice ? `<p class="advice">${esc(dr.advice)}</p>` : ""}
      <div class="row-gap"><button class="btn soft" data-act="dcancel">إلغاء</button><button class="btn primary" data-act="dsave">احفظ</button></div>
    </section>`;
  } else {
    h += `<section class="card">
      <b>سجّل وجبة</b>
      <div class="row-gap">
        <label class="btn primary">${ICON.camera} صوّر أو اختار صورة<input type="file" accept="image/*" data-act="pick" hidden></label>
        <button class="btn soft" data-act="coffee">+ قهوة 3 العصر</button>
      </div>
      <button class="btn soft wide" data-act="manual">✍️ سجّل يدوي من غير AI</button>
      ${ui.pick ? `<div class="pick"><img src="${ui.pick.thumb}" alt=""><button data-act="unpick" aria-label="شيل الصورة">×</button></div>` : ""}
      <textarea id="meal-note" rows="2" placeholder="ملاحظة (اختياري): اتطبخ بمعلقتين سمنة… أو اكتب أكلت إيه من غير صورة">${esc(ui.note || "")}</textarea>
      <button class="btn primary big" data-act="analyze" ${ui.busy ? "disabled" : ""}>${ui.busy ? "بيحسب… ممكن ياخد 10–20 ثانية" : "احسب السعرات"}</button>
      ${!(store.ai && store.ai.key) ? `<p class="muted small">محتاج مفتاح OpenAI الأول. <button class="link" data-act="tab" data-tab="settings">ضيفه من الإعدادات</button></p>` : ""}
    </section>`;
  }
  if ((store.queue || []).length) h += `<section class="card"><b>مستنية النت (${store.queue.length})</b>${store.queue.map((q, i) => `<div class="meal">${q.thumb ? `<img src="${q.thumb}" alt="">` : ""}<div class="mbody"><span>${esc(q.note || "صورة")}</span>${q.err ? `<small class="err">${esc(q.err)}</small>` : ""}</div><button class="link danger" data-act="qdel" data-i="${i}">امسح</button></div>`).join("")}
    <button class="btn soft" data-act="qretry">جرّب دلوقتي</button></section>`;
  if (!meals.length && k !== todayKey()) h += `<section class="card"><p class="muted small">مفيش أكل متسجل في اليوم ده.</p></section>`;
  if (meals.length) h += `<section class="card"><b>وجبات ${esc(dayLabel(k))}</b>${meals.map((m, i) => { const t = mealTotals(m.items), d = new Date(m.t); return `<div class="meal">
      ${m.thumb ? `<img src="${m.thumb}" alt="">` : ""}
      <div class="mbody"><span><b>${r0(t.kcal)}</b> سعر • <b>${r0(t.protein)}</b> جم بروتين <small class="inline">${pad(d.getHours())}:${pad(d.getMinutes())}</small></span><small>${esc(m.items.map(x => x.name).join("، "))}</small>${m.auto && m.advice ? `<small>${esc(m.advice)}</small>` : ""}</div>
      <div class="mact">${m.quick ? "" : `<button class="link" data-act="medit" data-i="${i}">عدّل</button>`}<button class="link danger" data-act="mdel" data-i="${i}">امسح</button></div>
    </div>`; }).join("")}</section>`;
  return h;
}
function updateDraftDom() {
  const dr = store.draft; if (!dr) return;
  dr.items.forEach((it, i) => { const el = $("#dn-" + i); if (el) el.textContent = `${r0(it.kcal)} سعر • ${r0(it.protein)} بروتين • ${r0(it.fat)} دهون • ${r0(it.carbs)} نشويات`; });
  dr.items.forEach((it, i) => { if (!ui.open["de-" + i]) return; ["kcal", "protein", "fat", "carbs"].forEach(f => { const inp = document.querySelector(`[data-act="dmac"][data-i="${i}"][data-f="${f}"]`); if (inp && document.activeElement !== inp) inp.value = r0(it[f]); }); });
  const t = mealTotals(dr.items), el = $("#dtotal"); if (el) el.innerHTML = `الإجمالي: <b>${r0(t.kcal)}</b> سعر • <b>${r0(t.protein)}</b> جم بروتين`;
}

function aiSettingsHTML() {
  const ai = store.ai || {};
  return `<section class="card">
    <b>حساب الأكل بالذكاء الاصطناعي</b>
    <p class="muted small">المفتاح بيتحفظ على الموبايل ده بس، ومش بيتبعت لأي حد غير OpenAI، ومش بيدخل في النسخة الاحتياطية. حط حد صرف شهري من platform.openai.com في صفحة Limits.</p>
    ${ai.key ? `<p class="okline">${ICON.check} مفتاح OpenAI متسجل <bdi dir="ltr">…${esc(ai.key.slice(-4))}</bdi></p>
      <div class="row-gap"><button class="btn soft" data-act="testKey">اختبر</button><button class="btn soft" data-act="clearKey">امسح المفتاح</button></div>`
    : `<div class="row-gap inputs"><input id="in-key" type="password" placeholder="sk-…" autocomplete="off" autocapitalize="off" spellcheck="false" dir="ltr"><button class="btn primary" data-act="saveKey">احفظ</button></div>`}
    <div class="row-gap inputs"><label>الموديل<input id="in-model" dir="ltr" autocapitalize="off" spellcheck="false" value="${esc(ai.model || AI.defaultModel)}"></label></div>
    <p class="err" id="key-msg"></p>
  </section>`;
}
async function testKey() {
  const el = $("#key-msg"), say = (cls, t) => { if (el) { el.className = cls; el.textContent = t; } };
  const key = authKey();
  if (!key) return say("err", "مفيش مفتاح متسجل");
  if (!key.startsWith("sk-")) return say("err", "ده مش شكل مفتاح OpenAI: المفروض يبدأ بـ sk-");
  say("muted small", "1/3 بيختبر النت…");
  if (!(await reachable())) return say("err", "مفيش نت فعلًا من التطبيق. جرّب واي فاي أو بيانات تانية");
  const H = { Authorization: `Bearer ${key}` };
  say("muted small", "2/3 بيختبر المفتاح…");
  let list;
  try {
    const r = await fetch("https://api.openai.com/v1/models", { headers: H });
    if (!r.ok) return say("err", aiErrorText({ code: r.status }));
    list = ((await r.json()).data || []).map(m => m.id);
  } catch (e) { return say("err", "OpenAI رفض المفتاح: غالبًا اتنسخ ناقص أو اتلغى. اعمل مفتاح جديد من platform.openai.com وانسخه كله بزرار Copy"); }
  let model = store.ai.model || AI.defaultModel, note = "";
  if (list.length && !list.includes(model)) {
    const pick = AI_FALLBACKS.find(m => list.includes(m)) || list.find(m => /^gpt-\d/.test(m) && !/(audio|realtime|transcribe|tts|search|image|codex)/.test(m));
    if (!pick) return say("err", `الموديل ${model} مش متاح لحسابك، ومفيش بديل مناسب`);
    note = ` • غيّرت الموديل لـ ${pick} لأن ${model} مش متاح لحسابك`;
    model = store.ai.model = pick; save(); const inp = $("#in-model"); if (inp) inp.value = pick;
  }
  say("muted small", "3/3 بيختبر الرصيد…");
  try {
    const r = await fetch(AI_URL, { method: "POST", headers: { ...H, "Content-Type": "application/json" }, body: JSON.stringify({ model, input: "Reply with: ok", max_output_tokens: 64 }) });
    if (!r.ok) { let d = ""; try { d = (await r.json()).error?.message || ""; } catch (e) {} return say("err", aiErrorText({ code: r.status, detail: d }) + note); }
  } catch (e) { return say("err", "المفتاح والموديل تمام، بس OpenAI رفض الطلب: غالبًا مفيش رصيد. اشحن من platform.openai.com ← Billing (5$ كفاية)" + note); }
  say("okline", "✓ كله شغال: المفتاح والموديل والرصيد" + note);
}

// ============ نسخة احتياطية ============
async function exportData() {
  const data = JSON.stringify({ ...store, code: undefined, ai: store.ai ? { ...store.ai, key: undefined } : undefined, queue: undefined, draft: undefined }, null, 1);
  const file = new File([data], `gym-backup-${todayKey()}.json`, { type: "application/json" });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: "Gym backup" }); return; } catch (e) { if (e.name === "AbortError") return; } }
  const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name; a.click();
}
function importData(f) {
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (!d.days) throw 0;
      const code = store.code, key = store.ai && store.ai.key;
      Object.keys(store).forEach(k => delete store[k]); Object.assign(store, d, { code, ai: { ...(d.ai || {}), key } });
      store.gates = store.gates || {}; store.physio = store.physio || []; store.body = store.body || [];
      save(); render(); toast("اترجعت النسخة");
    } catch (e) { toast("الملف ده مش نسخة صحيحة"); }
  };
  r.readAsText(f);
}

// ============ البداية ============
function header() {
  const d = new Date();
  $("#hdr-date").textContent = `${DAY_NAMES[d.getDay()]} ${short(d)}`;
}
header(); render();
if ("serviceWorker" in navigator) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js").then(() => { if (store.code) downloadAll(); else offlineStatus(); });
  // لما تنزل نسخة جديدة من التطبيق يعمل reload مرة واحدة
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (hadController && !ui.reloading) { ui.reloading = true; location.reload(); } });
}
processQueue();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
// لو اليوم اتغير والتطبيق مفتوح
document.addEventListener("visibilitychange", () => { if (!document.hidden) { header(); if (ui.tab === "today" && ui.follow && ui.date !== todayKey()) { ui.date = todayKey(); render(); } if (wakeLock === null && timer.id) keepAwake(); } });
// بانر الإضافة للشاشة الرئيسية
if (!navigator.standalone && !matchMedia("(display-mode: standalone)").matches) $("#a2hs").hidden = false;
