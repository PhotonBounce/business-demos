/* PhotonBounce Arena Hub: latest-only view, clickable asset links, gun audio and batched feedback (Order 109(1) + owner rule 4 Dec 08:17Z).
 * Everything here reads manifest.json (window.ARENA_MANIFEST from manifest-loader.js): no date on the hub is typed by hand any more.
 * Zero secrets: feedback opens a prefilled GitHub "new issue" page at manifest.feedback_issue_base; nothing is posted from this page. */
(function () {
  "use strict";
  const PANE_OF = { "AK-47": "range", "Fort-12": "range", "AK Accessories": "range", "NPCs": "range", "Nod": "nod", "Grisha": "grisha",
    "Hostomel": "occupant", "Benz 1886R": "patents", "TaleLoom": "taleloom", "Zona": "zona", "Wakeborn": "wakeborn" };
  const BATCH_KEY = "pb_arena_feedback_batch_v1";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  // every time on the hub is shown in CST (America/Chicago), e.g. "Dec 4, 7:43 PM CST" (owner, 5 Dec ~02:10Z)
  const CST_FMT = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" });
  const CST_DAY = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric" });
  const fmtDate = (d) => { if (!d) return "no time recorded"; const t = Date.parse(d); if (isNaN(t)) return esc(d);
    if (!/T/.test(String(d))) return CST_DAY.format(new Date(t)) + " (no time recorded)";
    return CST_FMT.format(new Date(t)).replace(/^(\w+ \d+), /, "$1, "); };
  window.arenaFmtCST = fmtDate;
  const mb = (b) => (b / 1e6).toFixed(b < 1e7 ? 1 : 0) + " MB";

  // ---------------------------------------------------------------- styles
  const css = document.createElement("style");
  css.textContent = `
  .lt-sec { background:#0f1a2b; border:1px solid #2b4162; border-radius:12px; padding:12px 14px; margin:0 0 16px; }
  .lt-sec h2 { margin:0 0 4px; font-size:16px; } .lt-sec .lt-sub { font-size:12px; color:#94a3b8; margin-bottom:10px; }
  .lt-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(300px,1fr)); gap:12px; }
  .lt-card { background:#131a26; border:1px solid #253247; border-radius:10px; padding:10px 12px; }
  .lt-card h3 { margin:0 0 6px; font-size:14px; } .lt-card .meta { font-size:12px; color:#94a3b8; margin-top:6px; }
  .lt-card img, .lt-card video { width:100%; border-radius:7px; background:#000; display:block; margin-top:6px; }
  .lt-card audio { width:100%; margin-top:6px; }
  .lt-links { display:flex; flex-wrap:wrap; gap:6px; margin-top:8px; }
  .lt-links a, .lt-links button { font-size:11.5px; }
  .lt-chip { display:inline-block; background:#162338; color:#7dd3fc; border:1px solid #294469; border-radius:6px; padding:3px 8px; cursor:pointer; font:600 11.5px system-ui,sans-serif; }
  .lt-chip:hover { background:#1d2f4a; text-decoration:none; }
  .lt-mlist { margin:6px 0 0; padding-left:16px; font-size:12px; line-height:1.6; color:#cbd5e1; }
  .lt-strip { background:#0d1422; border-bottom:1px solid #253247; padding:8px 14px; display:flex; gap:10px; overflow-x:auto; align-items:stretch; }
  .lt-strip .lt-card { min-width:250px; max-width:290px; flex:0 0 auto; padding:8px 10px; }
  .lt-strip .lt-card h3 { font-size:12.5px; } .lt-strip img { max-height:92px; object-fit:cover; }
  .lt-archive { margin-top:14px; } .lt-archive > summary { cursor:pointer; padding:10px 14px; background:#1e293b; color:#cbd5e1; border-radius:8px; font-weight:700; }
  .lt-archive[open] > summary { margin-bottom:12px; }
  .lt-none { font-size:13px; color:#fbbf24; background:#2a2312; border:1px solid #5b4a1a; border-radius:8px; padding:9px 12px; margin-bottom:12px; }
  #lt-audio { min-width:270px; }
  #lt-audio .lt-links button { min-width:0; }
  #lt-tray { position:fixed; left:12px; bottom:12px; z-index:99998; font:12px/1.35 system-ui,sans-serif; color:#e6edf3; }
  #lt-tray-btn { background:#b45309; color:#fff; border:0; border-radius:7px; padding:7px 11px; font-weight:700; cursor:pointer; box-shadow:0 4px 14px rgba(0,0,0,.4); }
  #lt-tray-panel { display:none; width:min(420px,calc(100vw - 24px)); max-height:70vh; overflow:auto; background:#101826; border:1px solid #334155; border-radius:10px; padding:10px; margin-bottom:8px; box-shadow:0 8px 24px rgba(0,0,0,.55); }
  #lt-tray.open #lt-tray-panel { display:block; }
  .lt-item { background:#0b1220; border:1px solid #294063; border-radius:7px; padding:7px; margin-top:7px; }
  .lt-item textarea { width:100%; background:#111a2b; color:#e2e8f0; border:1px solid #304565; border-radius:6px; padding:5px 7px; font:12px system-ui,sans-serif; resize:vertical; margin-top:5px; }
  .lt-item select { background:#111a2b; color:#e2e8f0; border:1px solid #304565; border-radius:5px; font-size:11.5px; }
  `;
  document.head.appendChild(css);

  // ---------------------------------------------------------------- batched feedback (one GitHub issue per batch, no token)
  const loadBatch = () => { try { return JSON.parse(localStorage.getItem(BATCH_KEY) || "[]"); } catch { return []; } };
  const saveBatch = (a) => { try { localStorage.setItem(BATCH_KEY, JSON.stringify(a)); } catch {} renderTray(); };
  function addToBatch(asset, project, kind) {
    const a = loadBatch();
    a.push({ id: Date.now() + "-" + Math.random().toString(36).slice(2, 6), asset, project, kind: kind || "BUG", text: "", ts: new Date().toISOString().slice(0, 19) + "Z" });
    saveBatch(a); openTray(true);
    const last = document.querySelector("#lt-items .lt-item:last-child textarea"); if (last) last.focus();
  }
  window.arenaAddFeedback = addToBatch;
  function issueUrls(items) {
    const M = window.ARENA_MANIFEST || {};
    const base = M.feedback_issue_base || "https://github.com/PhotonBounce/photonbounce/issues/new";
    const label = M.feedback_label || "arena-feedback";
    const head = (n, of) => `[arena] ${items.length} feedback item(s)${of > 1 ? ` (part ${n}/${of})` : ""} · manifest ${M.updated_utc || "?"}`;
    const line = (x, i) => `### ${i + 1}. [${x.kind}] ${x.asset}${x.project ? ` (${x.project})` : ""}\n${(x.text || "").trim() || "_(no text)_"}\n`;
    const intro = `**Page:** ${location.href.split("#")[0]}\n**Manifest:** ${M.order || "?"} · ${M.updated_utc || "?"}\n**Batched:** ${new Date().toISOString().slice(0, 19)}Z\n\n`;
    // GitHub's new-issue URL tops out around 8 KB: split long batches into several prefilled issues
    const chunks = []; let cur = [];
    items.forEach((x, i) => { const t = line(x, i); if (cur.length && encodeURIComponent(intro + cur.join("\n") + t).length > 6000) { chunks.push(cur); cur = []; } cur.push(t); });
    if (cur.length) chunks.push(cur);
    return chunks.map((c, n) => `${base}?${new URLSearchParams({ title: head(n + 1, chunks.length), body: intro + c.join("\n"), labels: label })}`);
  }
  function renderTray() {
    const tray = document.getElementById("lt-tray"); if (!tray) return;
    const a = loadBatch();
    tray.querySelector("#lt-tray-btn").textContent = `Feedback batch (${a.length})`;
    const box = tray.querySelector("#lt-items");
    box.innerHTML = a.length ? "" : '<div style="color:#94a3b8;margin-top:6px;">Empty. Press "+ Bug" on any build to add it here, write one note per bug, then send them all at once.</div>';
    a.forEach((x) => {
      const d = document.createElement("div"); d.className = "lt-item"; d.dataset.id = x.id;
      d.innerHTML = `<div style="display:flex;justify-content:space-between;gap:6px;align-items:center;"><b>${esc(x.asset)}</b>
        <span><select aria-label="Kind">${["BUG", "NOTE", "ORDER", "APPROVAL"].map((k) => `<option${k === x.kind ? " selected" : ""}>${k}</option>`).join("")}</select>
        <button type="button" class="btn-sec lt-del" title="Remove">&times;</button></span></div>
        <textarea rows="2" placeholder="What is wrong with ${esc(x.asset)}?">${esc(x.text)}</textarea>`;
      d.querySelector("textarea").addEventListener("input", (e) => { const b = loadBatch(); const it = b.find((y) => y.id === x.id); if (it) { it.text = e.target.value; try { localStorage.setItem(BATCH_KEY, JSON.stringify(b)); } catch {} } });
      d.querySelector("select").addEventListener("change", (e) => { const b = loadBatch(); const it = b.find((y) => y.id === x.id); if (it) { it.kind = e.target.value; saveBatch(b); } });
      d.querySelector(".lt-del").addEventListener("click", () => saveBatch(loadBatch().filter((y) => y.id !== x.id)));
      box.appendChild(d);
    });
    tray.querySelector("#lt-send").disabled = !a.length;
  }
  function openTray(on) { const t = document.getElementById("lt-tray"); if (t) t.classList.toggle("open", on == null ? !t.classList.contains("open") : on); }
  function mountTray() {
    if (document.getElementById("lt-tray")) return;
    const t = document.createElement("div"); t.id = "lt-tray";
    t.innerHTML = `<div id="lt-tray-panel" role="dialog" aria-label="Feedback batch"><b>Feedback batch</b> <span style="color:#94a3b8;">one GitHub issue for all your notes</span>
      <div id="lt-items"></div>
      <div class="lt-links"><button type="button" class="btn-pri" id="lt-send">Send batch to GitHub</button><button type="button" class="btn-sec" id="lt-add-gen">+ General note</button><button type="button" class="btn-sec" id="lt-clear">Clear</button></div>
      <div id="lt-sent" class="meta"></div></div>
      <button type="button" id="lt-tray-btn">Feedback batch (0)</button>`;
    document.body.appendChild(t);
    t.querySelector("#lt-tray-btn").addEventListener("click", () => openTray());
    t.querySelector("#lt-add-gen").addEventListener("click", () => addToBatch("general", "", "NOTE"));
    t.querySelector("#lt-clear").addEventListener("click", () => { if (confirm("Clear every note in the batch?")) saveBatch([]); });
    t.querySelector("#lt-send").addEventListener("click", () => {
      const a = loadBatch(); if (!a.length) return;
      const urls = issueUrls(a);
      window.__arenaLastFeedbackUrls = urls;
      window.open(urls[0], "_blank", "noopener");
      t.querySelector("#lt-sent").innerHTML = `Opened GitHub with ${a.length} note(s)${urls.length > 1 ? "; the batch is long, open the other parts too: " : ". "}` +
        urls.map((u, i) => `<a href="${esc(u)}" target="_blank" rel="noopener">part ${i + 1}</a>`).join(" · ") + ` · press <b>Submit new issue</b> there, then Clear here.`;
    });
    renderTray();
  }

  // ---------------------------------------------------------------- gun audio (existing sounds/ bundles, nothing new downloaded)
  const AUD = { ctx: null, maps: {}, bundles: {}, bufs: {} };
  async function sample(set, name) {
    const base = `sounds/${set}/`;
    AUD.maps[set] ||= fetch(base + "MANIFEST.json").then((r) => r.json()).then((j) => j.files || {});
    const ref = (await AUD.maps[set])[name]; if (!ref) throw new Error(`${set}/${name} missing`);
    const key = set + "/" + name; if (AUD.bufs[key]) return AUD.bufs[key];
    const [bf, inner] = ref.split("#");
    AUD.bundles[base + bf] ||= fetch(base + bf).then((r) => r.json()).then((j) => j.files || {});
    const files = await AUD.bundles[base + bf]; const b64 = files[inner]; if (!b64) throw new Error(`${inner} missing in ${bf}`);
    const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    AUD.ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    return (AUD.bufs[key] = await AUD.ctx.decodeAudioData(u.buffer));
  }
  async function play(set, names, gap) {
    const st = document.getElementById("lt-audio-status");
    try {
      if (st) st.textContent = "Loading samples…";
      const bufs = []; for (const n of names) bufs.push(await sample(set, n));
      if (AUD.ctx.state === "suspended") await AUD.ctx.resume();
      const g = AUD.ctx.createGain(); g.gain.value = 0.55; g.connect(AUD.ctx.destination);
      bufs.forEach((b, i) => { const s = AUD.ctx.createBufferSource(); s.buffer = b; s.connect(g); s.start(AUD.ctx.currentTime + i * (gap || 0)); });
      window.__arenaAudioPlayed = (window.__arenaAudioPlayed || 0) + names.length;
      if (st) st.textContent = `Played ${names.join(", ")} (${set} samples)`;
    } catch (e) { if (st) st.textContent = "Audio failed: " + e.message; console.warn("[arena-audio]", e); }
  }
  function audioCard() {
    const d = document.createElement("div"); d.className = "lt-card"; d.id = "lt-audio";
    const btn = (label, names, gap) => `<button type="button" class="lt-chip" data-names="${names.join(",")}" data-gap="${gap || 0}">${label}</button>`;
    d.innerHTML = `<h3>Gun audio <span class="pill ok">range samples</span></h3>
      <label style="font-size:11.5px;color:#94a3b8;">Set <select id="lt-audio-set" class="o-type" style="padding:2px 4px;"><option value="recorded">Recorded</option><option value="ai">AI</option></select></label>
      <div class="lt-links">${btn("AK-47 shot", ["ak_shot_1"])}${btn("AK burst x3", ["ak_shot_1", "ak_shot_2", "ak_shot_3"], 0.1)}${btn("Makarov / Fort-12 shot", ["mak_shot_1"])}
      ${btn("AK mag out/in + bolt", ["ak_mag_out", "ak_mag_in", "ak_bolt"], 0.7)}${btn("Pistol mag + slide", ["mak_mag_out", "mak_mag_in", "mak_slide"], 0.6)}${btn("Dry click", ["dry_click"])}</div>
      <div class="meta" id="lt-audio-status">The same samples the range fires with (sounds/recorded and sounds/ai).</div>`;
    d.querySelectorAll("button[data-names]").forEach((b) => b.addEventListener("click", () => play(d.querySelector("#lt-audio-set").value, b.dataset.names.split(","), +b.dataset.gap)));
    return d;
  }

  // ---------------------------------------------------------------- cards
  function openInRange(id) {
    if (typeof window.openTab === "function") window.openTab("range");
    const f = document.getElementById("range-frame");
    if (f && f.contentWindow) f.contentWindow.postMessage({ type: "range-asset", key: id }, "*");
  }
  window.arenaOpenInRange = openInRange;
  function card(b, M, compact) {
    const byId = window.ARENA_MODELS_BY_ID || {};
    // never "in progress" on a build card: running work is shown only in the "now" panel, from the live queue (CC-W QA, 5 Dec)
    // an owner verdict (recorded in MASTER) overrides the manifest's passed / awaiting status (CC-W QA, 5 Dec)
    const ov = b.owner_verdict && b.owner_verdict.verdict === "rejected" ? b.owner_verdict : null;
    const pill = ov ? `<span class="pill bad">Rejected by owner, ${fmtDate(ov.at_utc)}</span>` : (b.status === "passed" ? '<span class="pill ok">done · passed</span>' : b.status === "idle" ? '<span class="pill bad">no new build</span>' : '<span class="pill ok">done · awaiting review</span>') + (b._latest ? ' <span class="pill warn">newest deliverable</span>' : "");
    const d = document.createElement("div"); d.className = "lt-card"; d.dataset.project = b.project;
    let h = `<h3>${esc(b.title)} ${pill}</h3><div class="meta" style="margin-top:0;">${esc(b.project)} · ${fmtDate(b.date_utc)}</div>`;
    const media = b.media || [];
    const img = media.filter((u) => /\.(jpe?g|png|webp)$/i.test(u)), vid = media.filter((u) => /\.mp4$/i.test(u)), aud = media.filter((u) => /\.mp3$/i.test(u));
    (compact ? img.slice(0, 1) : img).forEach((u) => { h += `<a href="${esc(u)}" target="_blank" rel="noopener"><img src="${esc(u)}" loading="lazy" alt="${esc(b.title)}"></a>`; });
    if (!compact) vid.forEach((u) => { h += `<video controls preload="metadata" src="${esc(u)}"></video>`; });
    if (!compact) aud.forEach((u) => { h += `<audio controls preload="none" src="${esc(u)}"></audio>`; });
    const models = (b.models || []).map((id) => byId[id]).filter(Boolean);
    if (models.length && !compact) h += `<ul class="lt-mlist">${models.map((m) => `<li><a href="#" data-open="${esc(m.id)}">${esc(m.label)}</a> · <a href="${esc(m.url)}" download>${m.format === "glb" ? "GLB" : "GLB (gz+b64)"} ${mb(m.size_bytes)}</a> · <a href="range.html#asset=${esc(m.id)}" target="_blank" rel="noopener">new tab</a></li>`).join("")}</ul>`;
    if (ov && ov.next) h += `<div class="meta" style="color:#fca5a5;"><b>Next:</b> ${esc(ov.next)}</div>`;
    if (b.note && !compact) h += `<div class="meta">${esc(b.note)}</div>`;
    h += `<div class="lt-links">`;
    if (b.range_key && /^veh:/.test(b.range_key)) h += `<button type="button" class="lt-chip" data-open="${esc(b.range_key.slice(4))}">&#9654; Open in range</button>`;
    media.forEach((u) => { h += `<a class="lt-chip" href="${esc(u)}" target="_blank" rel="noopener">${esc(u.split("/").pop())}</a>`; });
    h += `<button type="button" class="lt-chip" data-bug="1">+ Bug</button></div>`;
    d.innerHTML = h;
    d.querySelectorAll("[data-open]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); openInRange(a.dataset.open); }));
    d.querySelector("[data-bug]").addEventListener("click", () => addToBatch(b.title, b.project, "BUG"));
    return d;
  }
  // ---------------------------------------------------------------- current / archive split (owner, 5 Dec ~02:30Z)
  // current = running or queued now, finished in the last 24 h (queue), builds of the last 24 h, else the single newest
  // deliverable; everything older or superseded goes into ONE closed "Archive" fold at the bottom of each page.
  const CURRENT_MS = 24 * 3600 * 1000;
  const PANE_EXTRA = { "Vehicles": "range", "SVD": "range", "Makarov": "range", "PKM": "range", "Special Arms": "range", "Malyuk": "range",
    "Tempest-7": "range", "Drones": "range", "Ammo": "range" };
  const paneOfProject = (p) => PANE_OF[p] || PANE_EXTRA[p] || null;
  const ago = (iso) => { const t = Date.parse(iso || ""); if (isNaN(t)) return ""; const m = Math.round((Date.now() - t) / 60000);
    return m < 60 ? `${m} min ago` : m < 2880 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`; };
  const tsTag = (iso) => `<span class="lt-ts" data-utc="${esc(iso || "")}">${fmtDate(iso)}</span>`;
  const css2 = document.createElement("style");
  css2.textContent = `
  .lt-now { background:#0f1a2b; border:1px solid #2b4162; border-radius:12px; padding:12px 14px; margin:0 0 14px; }
  .lt-now h2 { margin:0 0 4px; font-size:16px; display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
  .lt-now .lt-sub { font-size:12px; color:#94a3b8; margin-bottom:8px; }
  .lt-cols { display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:10px; }
  .lt-col { background:#0e1420; border:1px solid #223047; border-radius:9px; padding:9px 11px; min-width:0; }
  .lt-col h4 { margin:0 0 6px; font-size:11.5px; text-transform:uppercase; letter-spacing:.5px; color:#7dd3fc; }
  .lt-col ul { margin:0; padding-left:16px; font-size:12.5px; line-height:1.5; color:#cbd5e1; }
  .lt-col li { margin-bottom:3px; overflow-wrap:anywhere; }
  .lt-ts { color:#fbbf24; font-weight:600; white-space:nowrap; font-size:11.5px; }
  .lt-note { background:#1a1f2e; border:1px solid #3b4a6b; border-radius:9px; padding:9px 11px; margin-bottom:10px; font-size:12.5px; line-height:1.55; color:#e2e8f0; }
  .lt-note b { color:#fbbf24; }
  .lt-arch { margin-top:18px; border:1px solid #334155; border-radius:10px; background:#0d131f; }
  .lt-arch > summary { cursor:pointer; padding:11px 14px; color:#cbd5e1; font-weight:800; font-size:14px; }
  .lt-arch[open] > summary { border-bottom:1px solid #334155; }
  .lt-arch .lt-arch-body { padding:12px 14px; }
  .lt-arch h3.lt-ah { font-size:13px; color:#94a3b8; margin:14px 0 8px; text-transform:uppercase; letter-spacing:.4px; }
  .lt-cine { display:grid; grid-template-columns:repeat(auto-fill,minmax(300px,1fr)); gap:12px; }
  .lt-cine .lt-card img { aspect-ratio:16/9; object-fit:cover; }
  .lt-kal table { font-size:12.5px; } .lt-stale { background:#7f1d1d; color:#fecaca; border:1px solid #ef4444; }
  .lt-tctrl { display:inline-flex; flex-wrap:wrap; gap:4px; margin-left:6px; vertical-align:middle; }
  .lt-tbtn { font-size:10.5px; font-weight:700; padding:2px 7px; border-radius:5px; cursor:pointer; border:1px solid #334155; background:#1e293b; color:#e2e8f0; line-height:1.3; }
  .lt-tbtn:hover { filter:brightness(1.18); }
  .lt-tbtn.ok { background:#14532d; border-color:#22c55e; color:#dcfce7; }
  .lt-tbtn.warn { background:#78350f; border-color:#f59e0b; color:#fef3c7; }
  .lt-tbtn.bad { background:#7f1d1d; border-color:#ef4444; color:#fee2e2; }
  .lt-tbtn.cmt { background:#0c4a6e; border-color:#38bdf8; color:#e0f2fe; }
  .lt-tcmt-box { display:none; margin-top:5px; padding:6px 8px; background:#0b1220; border:1px solid #2b4162; border-radius:7px; }
  .lt-tcmt-box.open { display:flex; gap:6px; flex-wrap:wrap; align-items:center; }
  .lt-tcmt-box input { flex:1; min-width:180px; background:#0f172a; color:#f8fafc; border:1px solid #334155; border-radius:5px; padding:4px 8px; font-size:12px; }
  .lt-tstat { display:block; font-size:11px; margin-top:3px; color:#94a3b8; }
  @media (max-width:520px) { .lt-grid, .lt-cine { grid-template-columns:1fr; } .lt-cols { grid-template-columns:1fr; } }
  `;
  document.head.appendChild(css2);

  async function getJSON(url) {
    try { const r = await fetch(`${url}?ts=${Date.now()}`, { cache: "no-store" }); if (!r.ok) return null; return await r.json(); } catch { return null; }
  }
  const pillFor = (state) => state === "running" ? '<span class="pill ok">running now</span>' : state === "queued" ? '<span class="pill warn">queued</span>'
    : state === "finished today" ? '<span class="pill ok">finished today</span>' : '<span class="pill bad">idle: nothing running or queued</span>';
  const taskAssetLink = (j) => {
    const s = `${j.id || ""} ${j.title || ""} ${(j.outputs || []).join(" ")}`.toLowerCase();
    const rangeMap = [
      [/makarov/, "makarov-hd-cutaway", "Open Makarov in Range"],
      [/ak-?47|ak47|ak_t2|t2m8|t2m7/, "ak47-type2-m7", "Open AK-47 in Range"],
      [/svd|dragunov/, "svd-16k-hd", "Open SVD in Range"],
      [/fort-?12|fort12/, "fort12-v51", "Open Fort-12 in Range"],
      [/magnum|revolver/, "owner-magnum-revolver", "Open Magnum in Range"],
      [/pkm|km762/, "pkm-8k", "Open PKM in Range"],
      [/hostomel/, "hostomel-l1-hangar-r2", "Open Hostomel L1 in Range"],
      [/npc[-_]?ru/, "npc-ru-rifleman-r2", "Open RU NPC in Range"],
      [/npc[-_]?ua/, "npc-ua-rifleman-r2", "Open UA NPC in Range"],
      [/bm-?21|grad/, "bm21-hdskin", "Open BM-21 in Range"],
      [/bmp-?3|bmp3/, "bmp3-hdskin", "Open BMP-3 in Range"],
      [/t-?64|t64/, "t64bv-hdskin", "Open T-64BV in Range"],
      [/benz|1886/, "benz1886r", "Open Benz 1886R in Range"],
      [/drone|fpv|shahed|vampire|vykhor/, "drone-fpv10-v5", "Open Drones in Range"],
    ];
    for (const [rx, key, lbl] of rangeMap) {
      if (rx.test(s)) return ` <a class="lt-tbtn cmt" href="range.html#veh:${key}" target="_blank" rel="noopener" style="text-decoration:none;">&#127919; ${lbl}</a>`;
    }
    if (/grisha/.test(s)) return ` <a class="lt-tbtn cmt" href="https://drive.google.com/drive/folders/1uTvuJR6AGlf5cG94gqBKzYXsuKcEqInC" target="_blank" rel="noopener" style="text-decoration:none;">&#128194; Grisha Drive Assets</a>`;
    const out0 = j.outputs && j.outputs[0];
    if (out0) {
      const ghUrl = `https://github.com/PhotonBounce/photonbounce/blob/media-exacto/${out0}`;
      return ` <a class="lt-tbtn cmt" href="${esc(ghUrl)}" target="_blank" rel="noopener" style="text-decoration:none;">&#8599; Open Output</a>`;
    }
    const jobUrl = `https://github.com/PhotonBounce/photonbounce-prod/search?q=${encodeURIComponent(j.id || "")}`;
    return ` <a class="lt-tbtn" href="${esc(jobUrl)}" target="_blank" rel="noopener" style="text-decoration:none;">&#8599; Repo</a>`;
  };
  const jobLi = (j, when, extra) => `<li class="lt-task-item" data-job-id="${esc(j.id)}" data-job-title="${esc(j.title)}">${tsTag(when)} · ${esc(j.title)} <code style="font-size:10.5px;color:#64748b;">${esc(j.id)}</code>${extra || ""}${taskAssetLink(j)}` +
    `<span class="lt-tctrl">` +
    `<button type="button" class="lt-tbtn ok" data-task-act="APPROVE" title="Approve task &amp; notify Fleet Brain">&#10003; Approve</button>` +
    `<button type="button" class="lt-tbtn warn" data-task-act="PAUSE" title="Pause task &amp; notify Fleet Brain">&#10074;&#10074; Pause</button>` +
    `<button type="button" class="lt-tbtn bad" data-task-act="STOP" title="Stop task &amp; notify Fleet Brain">&#9632; Stop</button>` +
    `<button type="button" class="lt-tbtn cmt" data-task-act="COMMENT" title="Comment straight to Fleet Brain">&#128172; Comment</button>` +
    `</span>` +
    `<div class="lt-tcmt-box"><input type="text" placeholder="Comment / instruction straight to Fleet Brain..." /><button type="button" class="lt-tbtn cmt" data-task-send="1">Send to Brain</button></div>` +
    `<span class="lt-tstat"></span></li>`;

  function dispatchTaskControl(li, act, customText) {
    const jid = li.dataset.jobId || "task";
    const title = li.dataset.jobTitle || jid;
    const paneEl = li.closest("[data-pane]") || li.closest(".pane");
    const pane = (paneEl && (paneEl.dataset.pane || (paneEl.id || "").replace("pane-", ""))) || "range";
    const stat = li.querySelector(".lt-tstat");
    const msgMap = {
      APPROVE: `OWNER APPROVED task ${jid} (${title}) — proceed / mark approved. [FLEET BOSS / ALL BRAINS]`,
      PAUSE: `OWNER PAUSED task ${jid} (${title}) — hold lane until resumed. [FLEET BOSS / ALL BRAINS]`,
      STOP: `OWNER STOPPED task ${jid} (${title}) — halt/cancel immediately. [FLEET BOSS / ALL BRAINS]`,
      COMMENT: `OWNER COMMENT on task ${jid} (${title}): ${customText} [FLEET BOSS / ALL BRAINS]`
    };
    const body = msgMap[act] || `${act}: ${jid} (${title}) ${customText || ""} [FLEET BOSS / ALL BRAINS]`;
    if (typeof window.sendToFleet === "function") {
      window.sendToFleet(pane, jid, act, body, stat);
    } else {
      const ghUrl = "https://github.com/PhotonBounce/photonbounce/issues/2246#new_comment_field";
      if (navigator.clipboard) navigator.clipboard.writeText(body).catch(() => {});
      if (stat) stat.innerHTML = `<span style="color:#4ade80;">Copied ${esc(act)} order.</span> <a href="${ghUrl}" target="_blank" rel="noopener">Post to #2246 &rarr;</a>`;
    }
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-task-act]");
    if (btn) {
      const li = btn.closest(".lt-task-item");
      if (!li) return;
      const act = btn.dataset.taskAct;
      if (act === "COMMENT") {
        const box = li.querySelector(".lt-tcmt-box");
        if (box) { box.classList.toggle("open"); if (box.classList.contains("open")) box.querySelector("input")?.focus(); }
        return;
      }
      dispatchTaskControl(li, act, "");
      return;
    }
    const sendBtn = e.target.closest("[data-task-send]");
    if (sendBtn) {
      const li = sendBtn.closest(".lt-task-item");
      const inp = li && li.querySelector(".lt-tcmt-box input");
      const txt = (inp && inp.value || "").trim();
      if (!txt) { if (inp) inp.focus(); return; }
      dispatchTaskControl(li, "COMMENT", txt);
      if (inp) inp.value = "";
      li.querySelector(".lt-tcmt-box")?.classList.remove("open");
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.matches(".lt-tcmt-box input")) {
      e.preventDefault();
      e.target.closest(".lt-tcmt-box")?.querySelector("[data-task-send]")?.click();
    }
  });

  function nowSection(pane, name, S, builds) {
    const P = (S && S.projects && S.projects[pane]) || null;
    const sec = document.createElement("div"); sec.className = "lt-now"; sec.dataset.pane = pane;
    const src = S ? `fleet queue (mudel-master ${esc((S.source || {}).commit || "")}), generated ${tsTag(S.generated_utc)} (${ago(S.generated_utc)})` : "the fleet queue status file could not be read";
    let h = `<h2>${esc(name)}: now ${P ? pillFor(P.state) : '<span class="pill bad">no queue data</span>'}</h2><div class="lt-sub">Live job state from the ${src}. Times are CST.</div>`;
    if (P && P.note) {
      const n = P.note;
      h += `<div class="lt-note">${n.why_stalled ? `<div><b>Why it had stalled:</b> ${esc(n.why_stalled)}</div>` : ""}${n.now ? `<div><b>Started:</b> ${esc(n.now)}</div>` : ""}${n.next ? `<div><b>Next:</b> ${esc(n.next)}</div>` : ""}<div class="meta">Diagnosis by ${esc(n.by || "CC-W")}, ${tsTag(n.written_utc)}</div></div>`;
    }
    if (P) {
      const cols = [];
      cols.push(`<div class="lt-col"><h4>Running now (${P.running.length})</h4><ul>${P.running.map((j) => jobLi(j, j.started_utc, ` · ${esc(j.runtime || "")} · started${j.overdue ? ' <span class="pill bad">over its time limit</span>' : ""}`)).join("") || "<li>nothing running</li>"}</ul></div>`);
      cols.push(`<div class="lt-col"><h4>Queued (${P.queued_total})</h4><ul>${P.queued.slice(0, 8).map((j) => jobLi(j, j.queued_utc, " · queued")).join("") || "<li>nothing queued</li>"}${P.queued_total > 8 ? `<li>and ${P.queued_total - 8} more</li>` : ""}</ul></div>`);
      cols.push(`<div class="lt-col"><h4>Finished in the last 24 h (${P.done_24h_total}${P.failed_24h_total ? `, ${P.failed_24h_total} failed` : ""})</h4><ul>${P.done_24h.slice(0, 10).map((j) => jobLi(j, j.finished_utc, j.outputs && j.outputs.length ? ` · <span style="color:#94a3b8">${esc(j.outputs[0].split("/").slice(-1)[0])}${j.outputs.length > 1 ? ` +${j.outputs.length - 1}` : ""}</span>` : "")).join("") || "<li>none</li>"}${P.failed_24h.slice(0, 5).map((j) => jobLi(j, j.finished_utc, ` · <span class="neg">failed ${esc(j.reason || "")}</span>`)).join("")}</ul></div>`);
      if (P.latest_done && !P.done_24h.length) cols.push(`<div class="lt-col"><h4>Latest finished job</h4><ul>${jobLi(P.latest_done, P.latest_done.finished_utc)}</ul></div>`);
      h += `<div class="lt-cols">${cols.join("")}</div>`;
    }
    sec.innerHTML = h;
    return sec;
  }

  function cinemaCard(it) {
    const d = document.createElement("div"); d.className = "lt-card";
    d.innerHTML = `<h3>${esc(it.title)}</h3><div class="meta" style="margin-top:0;">${esc(it.group)} · ${tsTag(it.date_utc)}</div>
      <a href="${esc(it.full)}" target="_blank" rel="noopener" title="Open the full-size original (${esc(it.full_px)})"><img src="${esc(it.src)}" loading="lazy" alt="${esc(it.title)}"></a>
      <div class="meta">Web copy 2560 px WebP · full size ${esc(it.full_px)}, ${mb(it.full_bytes)} · <a href="${esc(it.full)}" target="_blank" rel="noopener">open full size</a>${it.note ? " · " + esc(it.note) : ""}</div>
      <div class="lt-links"><button type="button" class="lt-chip" data-bug="1">+ Bug</button></div>`;
    d.querySelector("[data-bug]").addEventListener("click", () => addToBatch(it.title, "Weapon Cinema", "BUG"));
    return d;
  }

  function kalshiCard(K) {
    const d = document.createElement("div"); d.className = "lt-now lt-kal";
    if (!K) { d.innerHTML = `<h2>Kalshi paper trading: live status <span class="pill warn">awaiting data</span></h2><div class="lt-sub">kalshi-status.json has not been published yet. No numbers are shown until it exists.</div>`; return d; }
    const when = K.generated_utc || K.updated_utc || K.as_of_utc || K.timestamp_utc || K.ts || null;
    const t = Date.parse(when || ""); const stale = isNaN(t) || Date.now() - t > 3 * 3600 * 1000;
    const rows = [], tables = [], lists = [];
    const cell = (k, v) => (v && typeof v === "object") ? esc(JSON.stringify(v)) : (/(_utc|_at)$/i.test(k) && v ? tsTag(String(v)) : esc(v));
    const walk = (o, pre, depth) => Object.entries(o || {}).forEach(([k, v]) => {
      const key = (pre ? pre + "." : "") + k;
      if (Array.isArray(v)) { if (v.length && typeof v[0] === "object") tables.push([key, v]); else if (v.length) lists.push([key, v]); }
      else if (v && typeof v === "object" && depth < 2) walk(v, key, depth + 1);
      else rows.push([key, v]);
    });
    walk(K, "", 0);
    const tbl = ([key, arr]) => { const cols = Array.from(new Set(arr.flatMap((r) => Object.keys(r)))).slice(0, 10);
      return `<h4 style="margin:10px 0 4px;font-size:12px;color:#7dd3fc;text-transform:uppercase;">${esc(key)}</h4><div style="overflow-x:auto;"><table><thead><tr>${cols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${arr.slice(0, 40).map((r) => `<tr>${cols.map((c) => `<td>${cell(c, r[c])}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`; };
    d.innerHTML = `<h2>Kalshi paper trading: live status ${stale ? '<span class="pill lt-stale">stale: older than 3 h</span>' : '<span class="pill ok">fresh</span>'} <span class="pill warn">paper only</span></h2>
      <div class="lt-sub">From kalshi-status.json, written ${tsTag(when)} (${ago(when) || "time unknown"}). Nothing on this card is typed by hand.</div>
      <div style="overflow-x:auto;"><table><tbody>${rows.slice(0, 30).map(([k, v]) => `<tr><th>${esc(k)}</th><td>${cell(k, v)}</td></tr>`).join("")}</tbody></table></div>
      ${lists.map(([k, v]) => `<div class="meta"><b>${esc(k)}:</b> ${v.map((x) => esc(x)).join(" · ")}</div>`).join("")}
      ${tables.map(tbl).join("")}`;
    return d;
  }

  function archiveFold(container, label, extraNodes, legacyNodes) {
    const det = document.createElement("details"); det.className = "lt-arch lt-archive";
    det.innerHTML = `<summary>&#128230; Archive: ${esc(label)} (older or superseded, newest first; closed by default)</summary><div class="lt-arch-body"></div>`;
    const body = det.querySelector(".lt-arch-body");
    extraNodes.forEach((n) => n && body.appendChild(n));
    if (legacyNodes.length) {
      const h = document.createElement("h3"); h.className = "lt-ah";
      h.innerHTML = `Hand-written notes from earlier builds of this page (page last published ${tsTag(new Date(document.lastModified).toISOString())}; not current)`;
      body.appendChild(h); legacyNodes.forEach((n) => body.appendChild(n));
    }
    container.appendChild(det);
    return det;
  }

  function archivedJobs(P) {
    if (!P || !P.archive || !P.archive.length) return null;
    const d = document.createElement("div");
    d.innerHTML = `<h3 class="lt-ah">Finished jobs older than 24 h (${P.archive_total}${P.archive_total > P.archive.length ? `, newest ${P.archive.length} shown` : ""})</h3><div class="lt-col"><ul>${P.archive.map((j) => jobLi(j, j.finished_utc, j.ok ? "" : ` · <span class="neg">failed ${esc(j.reason || "")}</span>`)).join("")}</ul></div>`;
    return d;
  }
  function supersededModels(M, pane) {
    const ms = (M.models || []).filter((m) => m.superseded && paneOfProject(m.project) === pane);
    if (!ms.length) return null;
    const d = document.createElement("div");
    d.innerHTML = `<h3 class="lt-ah">Superseded models (${ms.length}; the manifest records no build time for these)</h3><div class="lt-col"><ul>${ms.map((m) => `<li><span class="lt-ts">no time recorded</span> · ${esc(m.label)}${m.superseded_by ? ` → replaced by <code>${esc(m.superseded_by)}</code>` : ""}${m.archived_reason ? ` · ${esc(m.archived_reason)}` : ""}</li>`).join("")}</ul></div>`;
    return d;
  }
  function splitBuilds(list) {
    const now = Date.now(), cur = [], old = [];
    const sorted = list.slice().sort((a, b) => String(b.date_utc || "").localeCompare(String(a.date_utc || "")));
    sorted.forEach((b) => { const t = Date.parse(b.date_utc || ""); if (b.status === "idle") return; (!isNaN(t) && now - t <= CURRENT_MS ? cur : old).push(b); });
    if (!cur.length && old.length) cur.push(Object.assign({}, old.shift(), { _latest: true }));   // nothing in 24 h: the single newest finished deliverable
    return [cur, old];
  }
  function buildGrid(title, sub, list, M) {
    const sec = document.createElement("div"); sec.className = "lt-sec";
    sec.innerHTML = `<h2>${title}</h2><div class="lt-sub">${sub}</div><div class="lt-grid"></div>`;
    list.forEach((b) => sec.querySelector(".lt-grid").appendChild(card(b, M, false)));
    return sec;
  }

  function render(M, S, K, C) {
    if (document.body.dataset.ltDone) return; document.body.dataset.ltDone = "1";
    const builds = Array.isArray(M.latest_builds) ? M.latest_builds : [];
    const tk = document.getElementById("range-ticker");
    if (tk) {
      const newest = builds.filter((b) => b.date_utc).map((b) => b.date_utc).sort().pop();
      tk.innerHTML = `<b>Arena manifest ${fmtDate(M.updated_utc)}:</b> ${M.counts.models} current models (${M.counts.passed} passed, ${M.counts.wip} in progress), ${M.counts.superseded_hidden || 0} older versions archived · newest build ${fmtDate(newest)}${S ? ` · queue status ${fmtDate(S.generated_utc)}` : ""} · ` +
        builds.filter((b) => b.kind === "model" && paneOfProject(b.project) === "range").map((b) => `<a href="#" data-open="${esc((b.range_key || "").slice(4))}">${esc(b.title.split(" (")[0])}</a>`).join(" · ");
      tk.querySelectorAll("[data-open]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); openInRange(a.dataset.open); }));
    }
    const nameOf = (id) => ((document.querySelector(`#project-select option[value="${id}"]`) || {}).textContent || id).trim();
    const panes = {};
    builds.forEach((b) => { const p = paneOfProject(b.project); if (p) (panes[p] ||= []).push(b); });

    // range: keep the 3D Shooting Range tab clean (shooting range + controls only; overview/archive stays inside collapsible drawer)
    const rp = document.getElementById("pane-range");
    if (rp) {
      const [cur, old] = splitBuilds(panes.range || []);
      const drawer = document.getElementById("range-drawer"), panel = drawer && drawer.querySelector(".proj-panel");
      if (panel) {
        const legacy = Array.from(panel.children).filter((el) => !el.classList.contains("order-box"));
        panel.insertBefore(buildGrid("Current builds: 3D Range &amp; Armory", `Builds of the last 24 h, or else the single newest finished deliverable, from manifest ${esc(M.order)} (${fmtDate(M.updated_utc)}).`, cur, M), panel.firstChild);
        panel.insertBefore(nowSection("range", nameOf("range"), S, cur), panel.firstChild);
        archiveFold(panel, "3D Range & Armory", [old.length ? buildGrid("Older builds", "More than 24 h old.", old, M) : null, archivedJobs(S && S.projects.range), supersededModels(M, "range")], legacy);
      }
      document.getElementById("range-drawer")?.classList.remove("open");
    }

    document.querySelectorAll(".pane").forEach((pane) => {
      const id = pane.id.replace("pane-", ""); if (id === "range") return;
      const c = pane.querySelector(":scope > .wrap") || pane;
      const name = nameOf(id);
      if (id === "fleet") {
        const sec = document.createElement("div"); sec.className = "lt-now";
        const P = (S && S.projects) || {};
        sec.innerHTML = `<h2>Fleet: every project now</h2><div class="lt-sub">From the fleet queue, generated ${S ? tsTag(S.generated_utc) : "(status file missing)"}. Times are CST.</div><div class="lt-col"><ul>${Object.entries(P).map(([k, v]) => `<li><b>${esc(nameOf(k))}</b>: ${pillFor(v.state)} ${v.running.length} running, ${v.queued_total} queued, ${v.done_24h_total} finished and ${v.failed_24h_total} failed in 24 h${v.running[0] ? ` · newest start ${tsTag(v.running[0].started_utc)}` : v.latest_done ? ` · last finish ${tsTag(v.latest_done.finished_utc)}` : ""}</li>`).join("")}</ul></div>`;
        c.insertBefore(sec, c.firstChild);
        return;
      }
      const legacy = Array.from(c.children).filter((el) => !el.classList.contains("lt-sec"));
      const orderBoxes = Array.from(c.querySelectorAll(".order-box"));
      const top = document.createDocumentFragment();
      const extra = [];
      if (id === "kalshi") top.appendChild(kalshiCard(K));
      top.appendChild(id === "cinema" ? nowSection("range", name + ": render jobs (shared queue with 3D Range)", S, []) : nowSection(id, name, S, panes[id] || []));
      if (id === "cinema") {
        const items = (C || []).slice().sort((a, b) => String(b.date_utc || "").localeCompare(String(a.date_utc || "")));
        const cur = items.filter((x) => !x.earlier), old = items.filter((x) => x.earlier);
        const sec = document.createElement("div"); sec.className = "lt-sec";
        sec.innerHTML = `<h2>Weapon &amp; vehicle cinema: newest first (${cur.length})</h2><div class="lt-sub">Web copies (2560 px WebP); click a picture for the full-size original on media-exacto (sign in to GitHub). Each time is the commit that stored the original.</div><div class="lt-cine"></div>`;
        cur.forEach((x) => sec.querySelector(".lt-cine").appendChild(cinemaCard(x)));
        top.appendChild(sec);
        if (old.length) { const o = document.createElement("div"); o.innerHTML = `<h3 class="lt-ah">Earlier cinema stills (superseded or before 3 Dec)</h3><div class="lt-cine"></div>`; old.forEach((x) => o.querySelector(".lt-cine").appendChild(cinemaCard(x))); extra.push(o); }
      } else {
        const [cur, old] = splitBuilds(panes[id] || []);
        if (cur.length) top.appendChild(buildGrid(`Current: ${esc(name)}`, `Builds of the last 24 h, or else the single newest finished deliverable, from the manifest (${fmtDate(M.updated_utc)}).`, cur, M));
        if (old.length) extra.push(buildGrid("Older builds", "More than 24 h old.", old, M));
      }
      orderBoxes.forEach((ob) => top.appendChild(ob));
      c.insertBefore(top, c.firstChild);
      extra.push(archivedJobs(S && S.projects && S.projects[id]), supersededModels(M, id));
      archiveFold(c, name, extra, legacy.filter((el) => !orderBoxes.includes(el)));
    });
    const stale = Array.from(document.querySelectorAll(".pane h3, .pane h2, .drawer-bar")).filter((el) => !el.closest(".lt-archive") && /\b(2[0-9]|30) Nov\b/.test(el.textContent));
    window.__arenaStaleVisible = stale.map((el) => el.textContent.trim().slice(0, 80));
    const fixBadges = () => {
      document.querySelectorAll("[data-manifest-ts]").forEach((el) => { el.textContent = `Manifest ${fmtDate(M.updated_utc)}${S ? ` · queue ${fmtDate(S.generated_utc)}` : ""}`; });
      const bb = document.querySelector("#pb-arena-manifest-bar span"); if (bb) bb.textContent = `Manifest: ${M.counts.passed} passed / ${M.counts.models} · ${fmtDate(M.updated_utc)}`;
    };
    fixBadges(); setTimeout(fixBadges, 1500);
    mountTray();
    window.__arenaLatestRendered = builds.length;
    window.__arenaStatus = S ? S.generated_utc : null;
  }

  async function go(M) {
    const [S, K, CI] = await Promise.all([getJSON("project-status.json"), getJSON("kalshi-status.json"), getJSON("cinema.json")]);
    render(M, S, K, CI && Array.isArray(CI.items) ? CI.items : []);
  }
  function start() { if (window.ARENA_MANIFEST) go(window.ARENA_MANIFEST); else window.addEventListener("arena:manifest-ready", (e) => go(e.detail), { once: true }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
