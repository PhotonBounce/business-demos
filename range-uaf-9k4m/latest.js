/* PhotonBounce Arena Hub: latest-only view, clickable asset links, gun audio and batched feedback (Order 109(1) + owner rule 4 Dec 08:17Z).
 * Everything here reads manifest.json (window.ARENA_MANIFEST from manifest-loader.js): no date on the hub is typed by hand any more.
 * Zero secrets: feedback opens a prefilled GitHub "new issue" page at manifest.feedback_issue_base; nothing is posted from this page. */
(function () {
  "use strict";
  const PANE_OF = { "AK-47": "range", "Fort-12": "range", "AK Accessories": "range", "NPCs": "range", "Nod": "nod", "Grisha": "grisha",
    "Hostomel": "occupant", "Benz 1886R": "patents", "TaleLoom": "taleloom", "Zona": "taleloom", "Wakeborn": "taleloom" };
  const NO_NEW = { cinema: "4K Weapon Cinema", kalshi: "Kalshi Sentinel", kdp: "Calendars & CPU Fleet" };
  const BATCH_KEY = "pb_arena_feedback_batch_v1";
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmtDate = (d) => { if (!d) return "no date"; const t = Date.parse(d); if (isNaN(t)) return esc(d); const x = new Date(t); return /T/.test(d) ? x.toISOString().slice(0, 16).replace("T", " ") + "Z" : x.toISOString().slice(0, 10); };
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
    const pill = b.status === "passed" ? '<span class="pill ok">passed</span>' : b.status === "idle" ? '<span class="pill bad">no new build</span>' : '<span class="pill warn">in progress</span>';
    const d = document.createElement("div"); d.className = "lt-card"; d.dataset.project = b.project;
    let h = `<h3>${esc(b.title)} ${pill}</h3><div class="meta" style="margin-top:0;">${esc(b.project)} · ${fmtDate(b.date_utc)}</div>`;
    const media = b.media || [];
    const img = media.filter((u) => /\.(jpe?g|png|webp)$/i.test(u)), vid = media.filter((u) => /\.mp4$/i.test(u)), aud = media.filter((u) => /\.mp3$/i.test(u));
    (compact ? img.slice(0, 1) : img).forEach((u) => { h += `<a href="${esc(u)}" target="_blank" rel="noopener"><img src="${esc(u)}" loading="lazy" alt="${esc(b.title)}"></a>`; });
    if (!compact) vid.forEach((u) => { h += `<video controls preload="metadata" src="${esc(u)}"></video>`; });
    if (!compact) aud.forEach((u) => { h += `<audio controls preload="none" src="${esc(u)}"></audio>`; });
    const models = (b.models || []).map((id) => byId[id]).filter(Boolean);
    if (models.length && !compact) h += `<ul class="lt-mlist">${models.map((m) => `<li><a href="#" data-open="${esc(m.id)}">${esc(m.label)}</a> · <a href="${esc(m.url)}" download>${m.format === "glb" ? "GLB" : "GLB (gz+b64)"} ${mb(m.size_bytes)}</a> · <a href="range.html#asset=${esc(m.id)}" target="_blank" rel="noopener">new tab</a></li>`).join("")}</ul>`;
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
  function archive(container, label) {
    const det = document.createElement("details"); det.className = "lt-archive";
    det.innerHTML = `<summary>&#128230; Archive: ${esc(label)} (built before 3 Dec, kept for reference; not current)</summary>`;
    const keep = [];
    for (const el of Array.from(container.children)) { if (el.classList.contains("lt-sec") || el.classList.contains("lt-none")) continue; det.appendChild(el); }
    det.querySelectorAll(".order-box").forEach((ob) => keep.push(ob));   // the comment / order boxes stay usable
    container.appendChild(det);
    keep.forEach((ob) => container.insertBefore(ob, det));
    return det;
  }

  function render(M) {
    if (document.body.dataset.ltDone) return; document.body.dataset.ltDone = "1";
    const builds = Array.isArray(M.latest_builds) ? M.latest_builds : [];
    // header ticker: what changed, read from the manifest
    const tk = document.getElementById("range-ticker");
    if (tk) {
      const newest = builds.filter((b) => b.date_utc).map((b) => b.date_utc).sort().pop();
      tk.innerHTML = `<b>Arena ${esc(fmtDate(M.updated_utc))}:</b> ${M.counts.models} current models (${M.counts.passed} passed, ${M.counts.wip} in progress), ${M.counts.superseded_hidden || 0} older versions archived · newest build ${esc(fmtDate(newest))} · ` +
        builds.filter((b) => b.kind === "model" && PANE_OF[b.project] === "range").map((b) => `<a href="#" data-open="${esc((b.range_key || "").slice(4))}">${esc(b.title.split(" (")[0])}</a>`).join(" · ");
      tk.querySelectorAll("[data-open]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); openInRange(a.dataset.open); }));
    }
    // range pane: a strip of the latest builds + gun audio above the 3D range; the old overview goes to the archive
    const rp = document.getElementById("pane-range");
    if (rp) {
      const strip = document.createElement("div"); strip.className = "lt-strip"; strip.id = "lt-range-strip";
      builds.filter((b) => PANE_OF[b.project] === "range").forEach((b) => strip.appendChild(card(b, M, true)));
      strip.appendChild(audioCard());
      const frameWrap = document.getElementById("range-frame")?.parentElement;
      if (frameWrap) rp.insertBefore(strip, frameWrap);
      const drawer = document.getElementById("range-drawer"), panel = drawer && drawer.querySelector(".proj-panel");
      if (panel) {
        const sec = document.createElement("div"); sec.className = "lt-sec";
        sec.innerHTML = `<h2>Latest builds: 3D Range &amp; Armory</h2><div class="lt-sub">From manifest ${esc(M.order)} · updated ${esc(fmtDate(M.updated_utc))}. Only the latest passed version and the current in-progress version of each gun are listed; older versions are archived below and hidden from the range picker.</div><div class="lt-grid"></div>`;
        builds.filter((b) => PANE_OF[b.project] === "range").forEach((b) => sec.querySelector(".lt-grid").appendChild(card(b, M, false)));
        panel.insertBefore(sec, panel.firstChild);
        archive(panel, "3D Range overview, November");
      }
    }
    // the other project panes
    const panes = {};
    builds.forEach((b) => { const p = PANE_OF[b.project]; if (p && p !== "range") (panes[p] ||= []).push(b); });
    document.querySelectorAll(".pane").forEach((pane) => {
      const id = pane.id.replace("pane-", ""); if (id === "range" || id === "fleet") return;
      const c = pane.querySelector(":scope > .wrap") || pane;
      const list = panes[id] || [];
      const name = (document.querySelector(`#project-select option[value="${id}"]`) || {}).textContent || id;
      if (list.length) {
        const sec = document.createElement("div"); sec.className = "lt-sec";
        sec.innerHTML = `<h2>Latest builds: ${esc(name)}</h2><div class="lt-sub">Newest asset per project, from the manifest (updated ${esc(fmtDate(M.updated_utc))}).</div><div class="lt-grid"></div>`;
        list.forEach((b) => sec.querySelector(".lt-grid").appendChild(card(b, M, false)));
        c.insertBefore(sec, c.firstChild);
      } else {
        const n = document.createElement("div"); n.className = "lt-none";
        n.textContent = `${NO_NEW[id] || name}: no new build on 3-4 Dec. Everything below is from November and is archived, not current.`;
        c.insertBefore(n, c.firstChild);
      }
      archive(c, name + ", November");
    });
    // stale-date guard: any element still saying "NEW 2x Nov" outside an archive is reported (it should be none)
    const stale = Array.from(document.querySelectorAll(".pane h3, .pane h2, .drawer-bar")).filter((el) => !el.closest(".lt-archive") && /\b(2[0-9]|30) Nov\b/.test(el.textContent));
    window.__arenaStaleVisible = stale.map((el) => el.textContent.trim().slice(0, 80));
    mountTray();
    window.__arenaLatestRendered = builds.length;
  }

  function start() { if (window.ARENA_MANIFEST) render(window.ARENA_MANIFEST); else window.addEventListener("arena:manifest-ready", (e) => render(e.detail), { once: true }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
