/* Pixel Agent Studio — Studio 08 Pixel Office Frontend (Demo Mode & Live Mode, EN/VI) */
const $ = (id) => document.getElementById(id);
const canvas = $("c");
const g = canvas.getContext("2d");
g.scale(4, 4);

const INK = "#37304d";
const SNOW = "#fffaf0";
const WOOD = "#b17557";
const GOLD = "#ffbf49";
const COLS = ["#8664ed", "#e76481", "#329d87", "#e78844", "#549fe1", "#d3569d", "#4173ba", "#79ae42"];
const HAIR = ["#473453", "#ab5043", "#4d3343", "#343146", "#624538", "#382e45", "#2c384b", "#943e4b"];

const I18N = {
  en: {
    roles: ["Producer", "Strategist", "Writer", "Director", "Visuals", "Sound", "Editor", "QA Review"],
    kinds: { start: "Started", update: "Updated", sent: "Sent", received: "Received", blocked: "Blocked", done: "Done", error: "Error" },
    eyebrow: "MULTI-AGENT PRODUCTION / STUDIO 08",
    headline: "Pixel Art Virtual Office",
    demoBanner: "DEMO MODE — SIMULATED DATA (no API keys, no real AI calls)",
    liveBanner: "LIVE MODE — REAL SQLITE EVENTS (zero fabricated events)",
    report: "Agent Report",
    log: "Activity Log",
    teamTitle: "8 AGENTS · ROLE · MODEL",
    allBtn: "All Agents",
    play: "Play",
    pause: "Pause",
    restart: "Restart",
    unknownModel: "Unknown",
    latest: "Latest",
    noReports: "No events reported yet.",
    sentCount: (n) => `${n} handoff${n === 1 ? "" : "s"}`,
    connected: (t) => `● Live · ${t}`,
    demoTag: "● Demo Active",
    disconnected: "Offline · Cached data",
    updated: (t) => `Updated ${t}`,
    sentBubble: "Handoff sent!",
    sendMsg: "Sending task!",
    note: "Status dot = last reported event (green: active, amber: sent, red: blocked/error, blue: done, gray: no events/offline). Click any character to inspect. Only 'Received' confirms the recipient read the handoff.",
  },
  vi: {
    roles: ["Sản xuất", "Xu hướng", "Biên kịch", "Đạo diễn", "Hình ảnh", "Âm thanh", "Dựng phim", "Kiểm duyệt"],
    kinds: { start: "Bắt đầu", update: "Cập nhật", sent: "Đã gửi", received: "Đã nhận", blocked: "Bị chặn", done: "Xong việc", error: "Lỗi" },
    eyebrow: "PHÒNG SẢN XUẤT / STUDIO 08",
    headline: "Phòng dựng trực tiếp",
    demoBanner: "CHẾ ĐỘ DEMO — DỮ LIỆU MÔ PHỎNG (không cần API key, không gọi AI thật)",
    liveBanner: "CHẾ ĐỘ TRỰC TIẾP — SỰ KIỆN SQLITE THẬT (không tạo dữ liệu giả)",
    report: "Báo cáo của agent",
    log: "Nhật ký hoạt động",
    teamTitle: "8 AGENT · VAI TRÒ · MODEL",
    allBtn: "Cả ekip",
    play: "Chạy",
    pause: "Tạm dừng",
    restart: "Chạy lại",
    unknownModel: "Chưa rõ model",
    latest: "Mới nhất",
    noReports: "Chưa có báo cáo nào.",
    sentCount: (n) => `${n} lượt gửi`,
    connected: (t) => `● Kết nối · ${t}`,
    demoTag: "● Demo đang chạy",
    disconnected: "Mất kết nối · Dữ liệu cũ",
    updated: (t) => `Cập nhật ${t}`,
    sentBubble: "Đã gửi bàn giao!",
    sendMsg: "Mình gửi việc nhé!",
    note: "Dấu chấm chỉ trạng thái báo cáo gần nhất (xanh lá: đang làm, cam: đã gửi, đỏ: lỗi/bị chặn, xanh dương: xong, xám: chưa có tin/mất kết nối). Bấm nhân vật để xem chi tiết. Chỉ nhật ký 'Đã nhận' xác nhận bên kia đã nhận.",
  },
};

const POS = Array.from({ length: 8 }, (_, i) => [66 + (i % 4) * 116, i < 4 ? 122 : 258]);

let lang = localStorage.getItem("pas_lang") === "vi" ? "vi" : "en";
let mode = "demo";
let models = Array(8).fill(I18N[lang].unknownModel);
let events = [];
let latest = [];
let seq = [];
let step = 0;
let u = 0;
let t = 0;
let rate = 1;
let run = true;
let prev = performance.now();
let selected = -1;
let seen = 0;
let project = "";
let online = false;
let coords = POS.map(([x, y]) => [x + 12, y]);
let lastPollTs = "";
let demoScenario = null;
let demoIdx = 0;
let demoTimer = null;
let liveTimer = null;
let lastBubbleText = "";
let lastBubbleActor = -1;
let lastBubbleUntil = 0;

function tr() {
  return I18N[lang];
}

function dotColor(k) {
  if (mode === "live" && !online) return "#c4c2cf";
  if (!k) return "#c4c2cf";
  if (k === "done") return "#5bafff";
  if (k === "sent") return GOLD;
  if (k === "error" || k === "blocked") return "#fb5757";
  return "#54dc90";
}

function R(x, y, w, h, k) {
  g.fillStyle = k;
  g.fillRect(Math.round(x), Math.round(y), w, h);
}
function B(x, y, w, h, k) {
  R(x, y, w, h, INK);
  R(x + 1, y + 1, w - 2, h - 2, k);
}
function E(x, y, w, h, k) {
  g.fillStyle = k;
  g.beginPath();
  g.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  g.fill();
}
function T(s, x, y, z = 7, k = INK) {
  g.fillStyle = k;
  g.textAlign = "center";
  g.font = `bold ${z}px Arial`;
  g.fillText(s, x, y);
}

function plant(x, y) {
  E(x, y, 13, 3, "#62426840");
  B(x - 7, y - 12, 15, 13, "#de805c");
  B(x - 9, y - 15, 19, 5, "#ffb17c");
  for (let j = -1; j <= 1; j++) {
    R(x + j * 4, y - 24, 2, 10, "#385d59");
    E(x + j * 6, y - 24 + Math.abs(j) * 4, 5, 8, "#32766d");
    E(x + j * 6 - 1, y - 26 + Math.abs(j) * 4, 4, 6, "#66b779");
    R(x + j * 6 - 2, y - 28 + Math.abs(j) * 4, 2, 4, "#bfdf89");
  }
}

function drawRoom() {
  R(0, 0, 480, 310, "#f1c99f");
  for (let y = 62; y < 310; y += 13) {
    R(0, y, 480, 1, "#deb08d");
    for (let x = (y * 7) % 57; x < 480; x += 57) {
      R(x, y, 1, 13, "#deb08d");
      R(x + 5, y + 4, 12, 1, "#eac199");
      R(x + 20, y + 9, 7, 1, "#f9d7b0");
    }
  }
  R(0, 0, 480, 61, "#b5a1da");
  R(0, 3, 480, 51, "#d9c8ee");
  R(0, 56, 480, 6, "#806792");
  R(0, 62, 480, 4, "#563b6433");
  for (const x of [36, 141, 274, 379]) {
    B(x - 3, 6, 71, 45, "#917cae");
    B(x, 8, 65, 40, "#9bc9fa");
    R(x + 1, 23, 63, 14, "#ffcdbe");
    R(x + 1, 19, 63, 6, "#e4cbf4");
    E(x + 48, 24, 6, 6, "#fff1ae");
    for (let j = 0; j < 9; j++) {
      const h = 6 + ((j * 11 + x) % 13);
      R(x + 1 + j * 7, 47 - h, 7, h, "#918abc");
      R(x + 3 + j * 7, 49 - h, 2, 2, "#ffe6ab");
    }
    R(x + 31, 9, 3, 38, SNOW);
    R(x + 1, 29, 63, 2, SNOW);
    B(x - 4, 46, 73, 5, SNOW);
    for (const a of [x - 3, x + 57]) {
      R(a, 7, 11, 35, "#8670bd");
      R(a + 2, 8, 4, 32, "#ab91df");
    }
  }
  B(215, 11, 50, 31, INK);
  R(217, 13, 46, 27, "#625191");
  T("STUDIO", 240, 24, 8, SNOW);
  T("✦ 08 ✦", 240, 35, 9, "#ffde82");
  for (const x of [111, 351]) {
    B(x, 17, 24, 37, "#8b5d59");
    for (const j of [19, 35]) {
      R(x + 2, j, 20, 14, "#634860");
      for (let i = 0; i < 4; i++) R(x + 3 + i * 5, j + 3, 4, 11, COLS[(x + i + j) % 8]);
    }
  }
  for (const x of [17, 463]) {
    plant(x, 82);
    plant(x, 293);
  }
  E(240, 171, 83, 25, "#b68177");
  E(240, 169, 83, 25, "#af9adc");
  E(240, 169, 79, 22, "#e6d9f7");
  E(240, 169, 77, 20, "#b5a1df");
  T("✦   S T U D I O   0 8   ✦", 240, 172, 9, "#7861ae");
  for (const x of [17, 463]) {
    B(x - 11, 151, 22, 42, "#a77a65");
    B(x - 10, 149, 20, 36, "#ffd299");
    for (let j = 0; j < 3; j++) {
      B(x - 9, 154 + j * 10, 18, 9, "#d79767");
      R(x - 2, 156 + j * 10, 5, 2, INK);
    }
    plant(x, 152);
  }
}

function drawDesk(i) {
  const [x, y] = POS[i];
  const rLabel = tr().roles[i];
  const mLabel = models[i] || tr().unknownModel;
  g.save();
  g.translate(x, y);
  R(-43, -38, 86, 44, "#70435738");
  B(-40, -38, 80, 39, "#a57158");
  B(-38, -30, 19, 28, "#e49e69");
  for (let j = 0; j < 2; j++) {
    B(-37, -24 + j * 10, 17, 10, "#ffce90");
    R(-31, -21 + j * 10, 5, 2, WOOD);
  }
  B(-42, -48, 84, 23, "#bf7958");
  B(-42, -49, 84, 21, "#ffd596");
  R(-40, -48, 80, 2, "#fff0c0");
  B(-25, -67, 34, 25, INK);
  R(-23, -65, 30, 20, "#454264");
  R(-10, -42, 5, 3, INK);
  R(-16, -39, 17, 2, INK);
  for (let j = 0; j < 5; j++) {
    R(-21, -63 + j * 3, 4 + ((j * 7 + i * 5 + Math.floor(t / 480)) % 20), 2, [COLS[i], SNOW, "#85e2ca"][j % 3]);
  }
  B(17, -43, 10, 9, COLS[i]);
  B(26, -42, 4, 6, SNOW);
  R(18, -43, 8, 2, "#6a4653");
  R(20, -48, 1, 3, SNOW);
  B(-15, -36, 24, 6, "#efebff");
  for (let j = 0; j < 6; j++) R(-13 + j * 4, -34, 2, 2, "#aaa2bb");
  B(10, -23, 25, 17, "#635979");
  R(13, -21, 19, 3, "#9388aa");
  R(20, -6, 4, 5, INK);
  R(13, -2, 18, 2, INK);
  B(-56, 5, 112, 16, SNOW);
  R(-55, 6, 2, 14, COLS[i]);
  g.save();
  g.font = "bold 6.5px Arial";
  g.textAlign = "left";
  const left = `${rLabel} · `;
  const lw = g.measureText(left).width;
  g.font = "6.5px Arial";
  const total = lw + g.measureText(mLabel).width;
  const sc = Math.min(1, 104 / Math.max(total, 1));
  g.translate(1 - (total * sc) / 2, 15.3);
  g.scale(sc, 1);
  g.font = "bold 6.5px Arial";
  g.fillStyle = INK;
  g.fillText(left, 0, 0);
  g.font = "6.5px Arial";
  g.fillStyle = "#504480";
  g.fillText(mLabel, lw, 0);
  g.restore();
  g.restore();
}

function drawPerson(i, x, y, walk, carry, active) {
  g.save();
  g.translate(Math.round(x), Math.round(y));
  E(0, 0, 14, 3, "#5b3c5a55");
  const f = walk ? Math.round(2 * Math.sin(t / 62)) : 0;
  for (const j of [-1, 1]) {
    B(j * 5 - 3, -9, 7, 10 - Math.max(0, j * f), "#43466c");
    R(j * 5 - 2, -2 - Math.max(0, j * f), 5, 2, SNOW);
  }
  g.translate(0, walk ? -Math.abs(f) : Math.round(Math.sin(t / 460 + i) * 0.55));
  B(-9, -21, 19, 15, COLS[i]);
  R(-7, -19, 3, 11, "#ffffff40");
  R(-1, -18, 2, 7, SNOW);
  for (const j of [-1, 1]) {
    B(j * 10 - 3, -18 + j * f, 7, 10, COLS[i]);
    B(j * 10 - 2, -12 + j * f, 5, 5, "#ffd49f");
  }
  const h = HAIR[i];
  if (i % 2) B(-14, -30, 29, 16, h);
  B(-13, -37, 27, 19, h);
  B(-10, -40, 21, 5, h);
  B(-9, -33, 20, 16, "#ffd5a7");
  R(-8, -19, 18, 2, "#ffd5a7");
  R(-11, -36, 23, 6, h);
  R(-10, -32, 5 + (i % 3), 5, h);
  R(8, -32, 4, 5, h);
  if (i === 1 || i === 7) {
    B(-12, -43, 9, 7, h);
    B(4, -43, 8, 7, h);
  }
  if (i === 0 || i === 6) {
    R(-12, -37, 25, 4, COLS[i]);
    R(-4, -41, 11, 5, COLS[i]);
    R(2, -34, 14, 3, INK);
  }
  for (const j of [-1, 1]) {
    if (i === 3 || i === 0) B(j * 5 - 3, -29, 8, 7, "#fff2d7");
    R(j * 5, -27, 2, (t + i * 381) % 3200 < 125 ? 1 : 4, INK);
    R(j * 7, -22, 3, 2, "#ee9079");
    if (i === 5) B(j * 13 - 2, -31, 6, 10, "#f7c95d");
  }
  R(0, -21, 3, 1, INK);
  if (carry) {
    B(4, -15, 15, 11, GOLD);
    R(6, -16, 6, 3, GOLD);
    R(7, -11, 9, 2, SNOW);
  }
  if (active) T("▼", 0, -45 + Math.sin(t / 200) * 2, 10, "#592dcc");
  g.restore();
}

function drawBubble(x, y, text, alert = false) {
  const bx = Math.max(66, Math.min(414, x));
  const by = Math.max(8, y - 76);
  const w = Math.min(138, Math.max(84, text.length * 4.5 + 18));
  B(bx - w / 2, by, w, 20, alert ? "#ffe5e5" : SNOW);
  T(text.slice(0, 28), bx, by + 13, 6.8, alert ? "#a11616" : INK);
}

function route(a, b) {
  const [x, y] = POS[a];
  const [X, Y] = POS[b];
  const d = X >= x ? 1 : -1;
  let pts = [
    [x + 12, y],
    [x + 12, y + 24],
    [Math.max(15, Math.min(465, x + 54 * d)), y + 24],
    [Math.max(15, Math.min(465, x + 54 * d)), 170],
    [X - 54 * d, 170],
    [X - 54 * d, Y + 24],
    [X - 30 * d, Y + 24],
    [X - 30 * d, Y],
  ];
  if (y === Y) pts = [[x + 12, y], [x + 12, y + 29], [X - 30 * d, Y + 29], [X - 30 * d, Y]];
  return pts.filter((p, i) => !i || p[0] !== pts[i - 1][0] || p[1] !== pts[i - 1][1]);
}

function along(p, k) {
  const ds = p.slice(1).map(([x, y], i) => Math.hypot(x - p[i][0], y - p[i][1]));
  let n = k * ds.reduce((a, b) => a + b, 0);
  for (let j = 0; j < ds.length; j++) {
    if (n <= ds[j]) return p[j].map((v, i) => v + ((p[j + 1][i] - v) * n) / Math.max(ds[j], 0.001));
    n -= ds[j];
  }
  return p[p.length - 1];
}

function renderChrome() {
  const L = tr();
  document.documentElement.lang = lang;
  $("eyebrow").textContent = L.eyebrow;
  $("headline").textContent = L.headline;
  $("h-report").textContent = L.report;
  $("h-log").textContent = L.log;
  $("h-team").textContent = L.teamTitle;
  $("btn-all").textContent = L.allBtn;
  $("btn-play").textContent = run ? L.pause : L.play;
  $("btn-restart").textContent = L.restart;
  $("note").textContent = L.note;
  $("btn-demo").classList.toggle("active", mode === "demo");
  $("btn-live").classList.toggle("active", mode === "live");
  $("btn-en").classList.toggle("active", lang === "en");
  $("btn-vi").classList.toggle("active", lang === "vi");
  $("btn-play").classList.toggle("hidden", mode === "live");
  $("btn-restart").classList.toggle("hidden", mode === "live");
  const banner = $("mode-banner");
  banner.className = `banner ${mode}`;
  banner.textContent = mode === "demo" ? L.demoBanner : L.liveBanner;
  if (mode === "demo") {
    $("tag").textContent = L.demoTag;
    $("tag").classList.remove("offline");
  } else if (!online) {
    $("tag").textContent = L.disconnected;
    $("tag").classList.add("offline");
  } else {
    $("tag").textContent = L.connected(lastPollTs || "--:--:--");
    $("tag").classList.remove("offline");
  }
  $("last-updated").textContent = lastPollTs ? L.updated(lastPollTs) : L.updated("--:--:--");
}

function renderSidebar() {
  const L = tr();
  renderChrome();
  const teamEl = $("team");
  teamEl.replaceChildren();
  L.roles.forEach((role, i) => {
    const b = document.createElement("button");
    if (selected === i) b.className = "selected";
    b.style.borderLeft = `4px solid ${COLS[i]}`;
    const txt = document.createElement("span");
    txt.textContent = `${role} · ${models[i] || L.unknownModel}`;
    const dot = document.createElement("span");
    dot.className = "dot";
    dot.style.background = dotColor(latest[i]?.kind);
    b.append(txt, dot);
    b.onclick = () => {
      selected = selected === i ? -1 : i;
      renderSidebar();
    };
    teamEl.append(b);
  });

  const e = selected < 0 ? events[events.length - 1] : latest[selected];
  const header = selected < 0 ? L.latest : `${L.roles[selected]} · ${models[selected] || L.unknownModel}`;
  $("info").textContent = e
    ? `${header}\n${L.roles[e.actor]} · ${L.kinds[e.kind] || e.kind} · ${e.task}`
    : `${header}\n${L.noReports}`;
  $("count").textContent = L.sentCount(events.filter((ev) => ev.kind === "sent").length);

  const listEl = $("list");
  listEl.replaceChildren();
  for (const ev of events.slice(-100).reverse()) {
    const d = document.createElement("div");
    d.className = `kind-${ev.kind}`;
    const ts = new Date(ev.ts * 1000).toLocaleTimeString(lang === "vi" ? "vi-VN" : "en-US", { hour12: false });
    const arrow = ev.target !== null && ev.target !== undefined ? ` → ${L.roles[ev.target]}` : "";
    d.textContent = `${ts}  ${L.roles[ev.actor]}${arrow} · ${L.kinds[ev.kind] || ev.kind} · ${ev.task}`;
    listEl.append(d);
  }
}

function resetState() {
  events = [];
  latest = [];
  seq = [];
  step = 0;
  u = 0;
  seen = 0;
  selected = -1;
  lastBubbleActor = -1;
  lastBubbleUntil = 0;
  models = Array(8).fill(tr().unknownModel);
}

function stopTimers() {
  if (demoTimer) { clearTimeout(demoTimer); demoTimer = null; }
  if (liveTimer) { clearTimeout(liveTimer); liveTimer = null; }
}

function scheduleDemoStep() {
  if (mode !== "demo" || !demoScenario) return;
  if (!run) {
    demoTimer = setTimeout(scheduleDemoStep, 200);
    return;
  }
  const steps = demoScenario.steps;
  if (demoIdx >= steps.length) {
    demoTimer = setTimeout(() => {
      if (mode === "demo" && run) {
        demoIdx = 0;
        resetState();
        renderSidebar();
      }
      scheduleDemoStep();
    }, 3500 / rate);
    return;
  }
  const s = steps[demoIdx++];
  const ev = {
    id: demoIdx,
    ts: Math.floor(Date.now() / 1000),
    project: demoScenario.project_id,
    actor: s.actor,
    kind: s.kind,
    task: s.task[lang] || s.task.en,
    target: s.target !== undefined ? s.target : null,
    model: s.model || "",
  };
  events.push(ev);
  latest[ev.actor] = ev;
  if (ev.model) models[ev.actor] = ev.model;
  if (s.bubble) {
    lastBubbleActor = ev.actor;
    lastBubbleText = s.bubble[lang] || s.bubble.en;
    lastBubbleUntil = t + 2600;
  }
  if (ev.kind === "sent" && ev.target !== null) {
    seq.push([ev.actor, ev.target, ev.task, s.bubble ? (s.bubble[lang] || s.bubble.en) : tr().sendMsg]);
  }
  lastPollTs = new Date().toLocaleTimeString(lang === "vi" ? "vi-VN" : "en-US", { hour12: false });
  renderSidebar();
  demoTimer = setTimeout(scheduleDemoStep, Math.max(250, (s.delay_ms || 800) / rate));
}

async function startDemo() {
  stopTimers();
  mode = "demo";
  online = true;
  run = true;
  resetState();
  if (!demoScenario) {
    try {
      const r = await fetch("./api/demo", { cache: "no-store" });
      demoScenario = await r.json();
    } catch {
      demoScenario = { project_id: "demo", steps: [] };
    }
  }
  $("choose").replaceChildren(new Option(demoScenario.project_id || "demo", demoScenario.project_id || "demo"));
  demoIdx = 0;
  renderSidebar();
  scheduleDemoStep();
}

async function pollLive() {
  if (mode !== "live") return;
  try {
    const res = await fetch("./events", { cache: "no-store", signal: AbortSignal.timeout(4500) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const all = await res.json();
    const ids = [...new Set(all.map((e) => e.project).reverse())];
    if (!project || !ids.includes(project)) project = ids[0] || "";
    const choose = $("choose");
    if (ids.length === 0) {
      choose.replaceChildren(new Option(lang === "vi" ? "(Chưa có dự án)" : "(No projects yet)", ""));
    } else if (choose.options.length !== ids.length || !ids.includes(choose.value)) {
      choose.replaceChildren(...ids.map((id) => new Option(id, id)));
      choose.value = project;
    }
    const rows = project ? all.filter((e) => e.project === project) : [];
    const newestId = rows.length ? rows[rows.length - 1].id : 0;
    if (!online || seen !== newestId) {
      events = rows;
      latest = [];
      models = Array(8).fill(tr().unknownModel);
      for (const e of rows) {
        latest[e.actor] = e;
        if (e.kind === "start" || e.model) models[e.actor] = e.model || tr().unknownModel;
        if (e.kind === "sent" && e.target !== null && e.id > seen && (seen > 0 || Date.now() - e.ts * 1000 < 5000)) {
          seq.push([e.actor, e.target, e.task, tr().sendMsg]);
        }
      }
      seen = newestId;
      online = true;
      lastPollTs = new Date().toLocaleTimeString(lang === "vi" ? "vi-VN" : "en-US", { hour12: false });
      renderSidebar();
    } else {
      lastPollTs = new Date().toLocaleTimeString(lang === "vi" ? "vi-VN" : "en-US", { hour12: false });
      renderChrome();
    }
  } catch {
    online = false;
    renderChrome();
  }
  liveTimer = setTimeout(pollLive, 1000);
}

function startLive() {
  stopTimers();
  mode = "live";
  run = true;
  online = false;
  project = "";
  resetState();
  $("choose").replaceChildren(new Option(lang === "vi" ? "(Đang tải...)" : "(Loading...)", ""));
  renderSidebar();
  pollLive();
}

function frame(now) {
  const dt = Math.min(250, Math.max(0, now - prev)) * (run ? rate : 0);
  prev = now;
  t += dt;
  if (run && step < seq.length) {
    u += dt / 3200;
    if (u >= 1) { step++; u = 0; }
  }
  const done = step >= seq.length;
  const [a, b, , msg] = seq[step] || [];
  const handoff = u >= 0.57;
  const chat = u >= 0.44 && u < 0.72;

  drawRoom();
  POS.forEach((_, i) => drawDesk(i));
  coords = POS.map(([x, y]) => [x + 12, y]);

  if (!done) {
    const p = route(a, b);
    const q = Math.max(0, Math.min(1, (u - 0.1) / 0.38, (1 - u) / 0.34));
    coords[a] = along(p, q);
    if (!handoff) {
      g.save();
      g.beginPath();
      p.forEach(([x, y]) => g.lineTo(x, y));
      g.setLineDash([3, 4]);
      g.lineDashOffset = -t / 90;
      g.strokeStyle = "#754ac7";
      g.lineWidth = 1.6;
      g.stroke();
      g.restore();
    }
  }

  coords
    .map((_, i) => i)
    .sort((i, j) => coords[i][1] - coords[j][1])
    .forEach((i) => {
      const walking = !done && i === a && !chat && u > 0.1;
      const carrying = !done && !chat && ((i === a && !handoff) || (i === b && handoff));
      drawPerson(i, coords[i][0], coords[i][1], walking, carrying, i === a || i === selected);
    });

  if (chat && !done) {
    const f = Math.max(0, Math.min(1, (u - 0.44) / 0.28));
    const fx = coords[a][0] * (1 - f) + coords[b][0] * f + 4;
    const fy = POS[b][1] - 15 - 16 * Math.sin(f * Math.PI);
    B(fx, fy, 15, 11, GOLD);
    R(fx + 2, fy - 1, 6, 3, GOLD);
    R(fx + 3, fy + 4, 9, 2, SNOW);
    const isQcAlert = a === 7 && b === 6;
    drawBubble(POS[b][0], POS[b][1], handoff ? tr().sentBubble : msg, isQcAlert);
  } else if (lastBubbleActor >= 0 && t < lastBubbleUntil) {
    const ev = latest[lastBubbleActor];
    drawBubble(POS[lastBubbleActor][0], POS[lastBubbleActor][1], lastBubbleText, ev && (ev.kind === "blocked" || ev.kind === "error"));
  }

  POS.forEach(([x, y], i) => {
    const k = latest[i]?.kind;
    E(x + 40, y - 53, 5, 5, INK);
    E(x + 40, y - 53, 4, 4, dotColor(k));
  });

  requestAnimationFrame(frame);
}

canvas.onclick = (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) * 480) / rect.width;
  const y = ((e.clientY - rect.top) * 310) / rect.height;
  let hit = coords.findIndex(([X, Y]) => Math.abs(X - x) < 18 && y > Y - 46 && y < Y + 3);
  if (hit < 0) hit = POS.findIndex(([X, Y]) => Math.abs(X - x) < 56 && y > Y - 65 && y < Y + 25);
  selected = hit;
  renderSidebar();
};

$("btn-demo").onclick = () => startDemo();
$("btn-live").onclick = () => startLive();
$("btn-en").onclick = () => { lang = "en"; localStorage.setItem("pas_lang", "en"); renderSidebar(); };
$("btn-vi").onclick = () => { lang = "vi"; localStorage.setItem("pas_lang", "vi"); renderSidebar(); };
$("btn-all").onclick = () => { selected = -1; renderSidebar(); };
$("btn-play").onclick = () => { run = !run; renderChrome(); };
$("btn-restart").onclick = () => {
  if (mode === "demo") {
    demoIdx = 0;
    resetState();
    run = true;
    renderSidebar();
  }
};
$("btn-speed").onclick = () => {
  rate = rate === 0.5 ? 1 : rate === 1 ? 2 : rate === 2 ? 4 : 0.5;
  $("btn-speed").textContent = `${rate}×`;
};
$("choose").onchange = (e) => {
  if (mode === "live") {
    project = e.target.value;
    selected = -1;
    seen = step = u = 0;
    seq = [];
    online = false;
    events = [];
    latest = [];
    models = Array(8).fill(tr().unknownModel);
    renderSidebar();
  }
};

(async function boot() {
  const params = new URLSearchParams(window.location.search);
  let initial = params.get("mode");
  if (!initial) {
    try {
      const h = await fetch("./api/health", { cache: "no-store" });
      if (h.ok) initial = (await h.json()).default_mode;
    } catch {
      initial = "demo";
    }
  }
  if (initial === "live") startLive();
  else startDemo();
  requestAnimationFrame(frame);
})();
