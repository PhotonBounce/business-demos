/* PhotonBounce Arena Dynamic Manifest Loader + Order 35 Comment/Report Button (zero tokens) */
(function () {
  "use strict";

  const MANIFEST_URL = "./manifest.json";
  const ISSUE_BASE = "https://github.com/PhotonBounce/photonbounce/issues/new";
  const FEEDBACK_LABEL = "arena-feedback";

  function buildFeedbackUrl(tab, assetId, version) {
    const title = `[arena] ${tab || "range"}/${assetId || "general"}`;
    const body = [
      `**Asset ID:** \`${assetId || "general"}\``,
      `**Tab:** \`${tab || "range"}\``,
      `**Version:** \`${version || "published"}\``,
      `**Page URL:** ${window.location.href}`,
      "",
      "### Feedback / Issue",
      ""
    ].join("\n");
    const params = new URLSearchParams({ title, body, labels: (window.ARENA_MANIFEST && window.ARENA_MANIFEST.feedback_label) || FEEDBACK_LABEL });
    const base = (window.ARENA_MANIFEST && window.ARENA_MANIFEST.feedback_issue_base) || ISSUE_BASE;   // the manifest owns the feedback target
    return `${base}?${params.toString()}`;
  }

  window.openArenaFeedback = function (tab, assetId, version) {
    window.open(buildFeedbackUrl(tab, assetId, version), "_blank", "noopener,noreferrer");
  };

  function getActiveAssetMeta() {
    const sel = document.querySelector("select, [data-active-asset], .active-weapon, .tab.active");
    const tab = (document.querySelector(".tab.active, [aria-selected='true']")?.textContent || "range").trim().slice(0, 40);
    const asset = (window.CURRENT_ASSET_ID || (sel && sel.value) || document.title || "arena").toString().trim().slice(0, 60);
    return { tab, asset, version: (window.ARENA_MANIFEST && window.ARENA_MANIFEST.updated_utc) || "published" };
  }

  function mountControls(manifest) {
    if (window.self !== window.top) return; // embedded iframe: parent hub already renders single Comment/Report bar
    if (document.getElementById("pb-arena-manifest-bar")) return;
    const footerSlot = document.getElementById("pb-arena-footer");
    const bar = document.createElement("div");
    bar.id = "pb-arena-manifest-bar";
    bar.style.cssText = footerSlot
      ? [
          "position:static", "width:100%", "box-sizing:border-box",
          "display:flex", "align-items:center", "justify-content:space-between", "flex-wrap:wrap", "gap:8px",
          "background:rgba(16,19,24,0.92)", "color:#e6edf3",
          "border:1px solid rgba(255,255,255,0.16)", "border-radius:8px",
          "padding:6px 10px", "font:12px/1.2 system-ui,-apple-system,sans-serif"
        ].join(";")
      : [
          "position:fixed", "right:12px", "bottom:12px", "z-index:99999",
          "display:flex", "align-items:center", "gap:8px",
          "background:rgba(16,19,24,0.88)", "color:#e6edf3",
          "border:1px solid rgba(255,255,255,0.16)", "border-radius:8px",
          "padding:6px 10px", "font:12px/1.2 system-ui,-apple-system,sans-serif",
          "backdrop-filter:blur(6px)", "box-shadow:0 4px 14px rgba(0,0,0,0.35)"
        ].join(";");

    const badge = document.createElement("span");
    const passedN = (manifest.counts && manifest.counts.passed != null) ? manifest.counts.passed : manifest.counts.models;
    badge.textContent = `Manifest: ${passedN} passed / ${manifest.counts.models} total · ${manifest.updated_utc}`;
    badge.title = `Updated ${manifest.updated_utc}`;
    badge.style.opacity = "0.85";

    document.querySelectorAll("[data-manifest-ts]").forEach((el) => {
      el.textContent = `Updated ${manifest.updated_utc} · ${passedN} passed / ${manifest.counts.models} models`;
    });

    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Comment / Report";
    btn.style.cssText = [
      "background:#238636", "color:#fff", "border:none", "border-radius:5px",
      "padding:5px 9px", "font:600 12px/1 system-ui,sans-serif", "cursor:pointer"
    ].join(";");
    btn.addEventListener("click", function () {
      const m = getActiveAssetMeta();
      window.openArenaFeedback(m.tab, m.asset, m.version);
    });

    bar.appendChild(badge);
    bar.appendChild(btn);
    if (footerSlot) {
      footerSlot.appendChild(bar);
    } else {
      document.body.appendChild(bar);
    }
  }

  async function loadManifest() {
    try {
      const res = await fetch(`${MANIFEST_URL}?ts=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const manifest = await res.json();
      window.ARENA_MANIFEST = manifest;
      window.ARENA_MODELS_BY_ID = Object.fromEntries((manifest.models || []).map((m) => [m.id, m]));
      window.dispatchEvent(new CustomEvent("arena:manifest-ready", { detail: manifest }));
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => mountControls(manifest));
      } else {
        mountControls(manifest);
      }
    } catch (err) {
      console.warn("[arena-manifest] load failed:", err);
    }
  }

  loadManifest();
})();
