/* Online progress sync for Silvi's study site.
   Keeps every localStorage key that starts with PREFIX in sync.json on the
   "progress" branch of the repo, through the GitHub contents API. Writing needs
   a fine-grained token (Contents: read and write on this repo only), entered once
   per device or opened once as index.html#sync=<token>. Without a token the
   page still reads the saved progress, but cannot save. */
(function () {
  const OWNER = "davidortizgit", REPO = "silvi-aswb-study", BRANCH = "progress", FILE = "sync.json";
  const PREFIX = "aswb-bsw-progress-v1", TOKEN_KEY = "aswb-sync-token";
  const API = `https://api.github.com/repos/${OWNER}/${REPO}/contents/${FILE}`;
  const ls = window.localStorage;
  const rawSet = ls.setItem.bind(ls);

  // A token can arrive in the link: index.html#sync=github_pat_...
  const m = location.hash.match(/(?:^#|&)sync=([\w-]+)/);
  if (m) {
    rawSet(TOKEN_KEY, m[1]);
    history.replaceState(null, "", location.pathname + location.search + location.hash.replace(/(^#|&)sync=[\w-]+/, "$1").replace(/^#&?$/, ""));
  }
  const token = () => ls.getItem(TOKEN_KEY) || "";

  // ---------- merge rules ----------
  const isObj = v => v && typeof v === "object" && !Array.isArray(v);
  const num = v => (typeof v === "number" && isFinite(v) ? v : -Infinity);
  function mergeTopics(a, b) { const o = { ...b }; for (const k in a) o[k] = Math.max(num(a[k]), num(o[k])); return o; }
  function mergeQuiz(a, b) {
    const o = { ...b };
    for (const k in a) {
      const x = a[k], y = o[k];
      if (!isObj(y)) { o[k] = x; continue; }
      if (!isObj(x)) continue;
      const newer = String(x.at || "") >= String(y.at || "") ? x : y;
      o[k] = { ...newer, best: Math.max(num(x.best), num(y.best)), tries: Math.max(num(x.tries), num(y.tries), 0) };
    }
    return o;
  }
  function mergeModule(a, b) {
    if (!isObj(a)) return b; if (!isObj(b)) return a;
    const va = a.v || 1, vb = b.v || 1;
    const read = { ...(b.read || {}) };
    for (const k in a.read || {}) read[k] = Math.max(num(a.read[k]), num(read[k]));
    let quiz;
    if (va === vb) quiz = { ...(b.quiz || {}), ...(a.quiz || {}) };
    else quiz = (va > vb ? a.quiz : b.quiz) || {};
    return { ...b, ...a, read, quiz, v: Math.max(va, vb), seenSkills: !!(a.seenSkills || b.seenSkills) };
  }
  function mergeKey(k, a, b) {
    if (a === undefined) return b; if (b === undefined) return a;
    if (k === PREFIX) return mergeTopics(a, b);
    if (k === PREFIX + "-quiz") return mergeQuiz(a, b);
    if (k.startsWith(PREFIX + "-mod-")) return mergeModule(a, b);
    return a;
  }
  function localData() {
    const o = {};
    for (let i = 0; i < ls.length; i++) {
      const k = ls.key(i);
      if (k && k.startsWith(PREFIX)) { try { o[k] = JSON.parse(ls.getItem(k)); } catch (e) {} }
    }
    return o;
  }
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  // ---------- GitHub ----------
  const b64 = s => btoa(unescape(encodeURIComponent(s)));
  const unb64 = s => decodeURIComponent(escape(atob(s.replace(/\n/g, ""))));
  let sha = null, remote = {};
  async function pull() {
    const h = { Accept: "application/vnd.github+json" };
    if (token()) h.Authorization = "Bearer " + token();
    const r = await fetch(`${API}?ref=${BRANCH}&t=${Date.now()}`, { headers: h, cache: "no-store" });
    if (r.status === 404) { sha = null; remote = {}; return; }
    if (!r.ok) throw new Error("read " + r.status);
    const j = await r.json();
    sha = j.sha;
    const d = JSON.parse(unb64(j.content));
    remote = isObj(d.keys) ? d.keys : {};
  }
  async function put(keys) {
    const body = { message: "Save Silvi's progress", branch: BRANCH,
      content: b64(JSON.stringify({ updated: new Date().toISOString(), keys }, null, 1)) };
    if (sha) body.sha = sha;
    const r = await fetch(API, { method: "PUT", keepalive: true, cache: "no-store",
      headers: { Accept: "application/vnd.github+json", Authorization: "Bearer " + token(), "Content-Type": "application/json" },
      body: JSON.stringify(body) });
    if (r.status === 409 || r.status === 422) return false;
    if (!r.ok) throw new Error("write " + r.status);
    const j = await r.json(); sha = j.content.sha; remote = keys; return true;
  }
  function mergedWith(rem) {
    const loc = localData(), out = {};
    new Set([...Object.keys(loc), ...Object.keys(rem)]).forEach(k => { out[k] = mergeKey(k, loc[k], rem[k]); });
    return out;
  }
  async function push() {
    if (!token()) return;
    for (let i = 0; i < 4; i++) {
      const out = mergedWith(remote);
      if (same(out, remote) && sha) { status("ok"); return; }
      if (await put(out)) { status("ok"); return; }
      await pull();
    }
    throw new Error("conflict");
  }

  // ---------- status badge ----------
  let badge;
  function status(s) {
    if (!badge) {
      badge = document.createElement("button");
      badge.type = "button";
      badge.style.cssText = "position:fixed;right:12px;bottom:12px;z-index:50;font:600 13px/1.2 system-ui,sans-serif;padding:8px 12px;border-radius:999px;border:1px solid #c9d3cf;background:#fff;color:#1f3d36;box-shadow:0 2px 8px rgba(0,0,0,.12);cursor:pointer";
      badge.addEventListener("click", setup);
      (document.body || document.documentElement).appendChild(badge);
    }
    const t = {
      ok: "✓ Progress saved online",
      saving: "Saving progress…",
      off: "Progress on this device only · set up sync",
      err: "Couldn't reach the server · changes kept here",
      bad: "Sync key not accepted · tap to fix"
    }[s];
    badge.textContent = t;
    badge.dataset.state = s;
  }
  function setup() {
    const cur = token();
    const v = prompt(cur ? "Sync is on. Paste a new sync key to replace it, or leave empty to turn sync off on this device." : "Paste the sync key David gave you. You only need to do this once on each device.", "");
    if (v === null) return;
    if (!v.trim()) { ls.removeItem(TOKEN_KEY); status("off"); return; }
    rawSet(TOKEN_KEY, v.trim());
    start(true);
  }

  // ---------- watch local changes ----------
  let timer = null;
  function schedule() {
    if (!token()) return;
    status("saving");
    clearTimeout(timer);
    timer = setTimeout(() => push().catch(e => status(/40[13]/.test(e.message) ? "bad" : "err")), 2000);
  }
  ls.setItem = function (k, v) { rawSet(k, v); if (String(k).startsWith(PREFIX)) schedule(); };
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden" && timer) { clearTimeout(timer); timer = null; push().catch(() => {}); }
  });

  // ---------- start ----------
  async function start(fromSetup) {
    try {
      await pull();
      const before = localData(), out = mergedWith(remote);
      let changed = false;
      for (const k in out) if (!same(out[k], before[k])) { rawSet(k, JSON.stringify(out[k])); changed = true; }
      if (token()) await push(); else status("off");
      const flag = "aswb-sync-reloaded";
      if (changed && !sessionStorage.getItem(flag)) { sessionStorage.setItem(flag, "1"); location.reload(); return; }
      sessionStorage.removeItem(flag);
      if (fromSetup && changed) location.reload();
    } catch (e) {
      status(/40[13]/.test(e.message) ? "bad" : (token() ? "err" : "off"));
    }
  }
  window.SYNC = { push, pull, start, setup };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => start()); else start();
})();
