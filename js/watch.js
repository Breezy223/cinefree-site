/* BreeFlix watch page */
(function () {
  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  const imdb = params.get("imdb");
  const isTV = params.get("type") === "tv";
  const cfg = window.CINEFREE;

  const titleEl = document.getElementById("wtitle");
  const subEl = document.getElementById("wsub");
  const player = document.getElementById("player");
  const serverBar = document.getElementById("servers");
  const relatedEl = document.getElementById("related");

  if (!id) { location.href = "index.html"; return; }

  function esc(s) { return String(s || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

  async function load() {
    let movie = null;
    if (cfg && cfg.tmdbApiKey) {
      try {
        const ep = isTV ? "tv" : "movie";
        const r = await fetch("https://api.themoviedb.org/3/" + ep + "/" + id + "?api_key=" + cfg.tmdbApiKey);
        const j = await r.json();
        movie = { title: j.title || j.name, year: (j.release_date || j.first_air_date || "").slice(0, 4),
          overview: j.overview, rating: j.vote_average ? j.vote_average.toFixed(1) : "" };
      } catch (e) { /* fall through */ }
    }
    if (!movie) {
      const demo = (window.DEMO_CATALOG || []).find(m => String(m.id) === String(id));
      if (demo) movie = { title: demo.title, year: demo.year, overview: "", rating: "" };
    }
    movie = movie || { title: "Title #" + id, year: "", overview: "", rating: "" };

    document.title = movie.title + " — BreeFlix";
    titleEl.textContent = movie.title + (movie.year ? " (" + movie.year + ")" : "");
    subEl.textContent = movie.overview
      ? movie.overview.slice(0, 220) + (movie.overview.length > 220 ? "…" : "")
      : "Streaming free in HD on BreeFlix.";

    // Build server list; use imdb id when available (most embeds want imdb)
    const playId = imdb || id;
    const ordered = isTV
      ? cfg.players.slice().sort((a, b) => /tv/i.test(b.url) - /tv/i.test(a.url))
      : cfg.players;
    serverBar.innerHTML = "";
    ordered.forEach((p, i) => {
      const b = document.createElement("button");
      b.textContent = p.name;
      b.className = "server" + (i === 0 ? " active" : "");
      b.onclick = () => {
        player.src = p.url.replace("%s", playId);
        serverBar.querySelectorAll(".server").forEach(x => x.classList.remove("active"));
        b.classList.add("active");
      };
      serverBar.appendChild(b);
    });
    player.src = ordered[0].url.replace("%s", playId);

    loadRelated(movie);
  }

  async function loadRelated(movie) {
    try {
      let items = [];
      if (cfg && cfg.tmdbApiKey) {
        const r = await fetch("https://api.themoviedb.org/3/search/" + (isTV ? "tv" : "movie") +
          "?api_key=" + cfg.tmdbApiKey + "&query=" + encodeURIComponent(movie.title));
        const j = await r.json();
        items = (j.results || []).slice(0, 6).map(m => ({
          id: m.id, title: m.title || m.name,
          year: (m.release_date || m.first_air_date || "").slice(0, 4),
          poster: m.poster_path ? "https://image.tmdb.org/t/p/w342" + m.poster_path : "",
          type: isTV ? "tv" : "movie"
        }));
      }
      if (!items.length) items = (window.DEMO_CATALOG || []).slice(0, 6);
      items.forEach((m, i) => {
        const el = document.createElement("a");
        el.className = "card";
        el.style.animationDelay = (i * 0.06) + "s";
        el.href = "watch.html?id=" + m.id + (m.type === "tv" ? "&type=tv" : "");
        const img = m.poster
          ? '<img loading="lazy" src="' + m.poster + '" alt="' + esc(m.title) + '">'
          : '<div class="poster-fallback">🎬</div>';
        el.innerHTML = '<div class="poster">' + img +
          '<div class="overlay"><span class="play">▶</span></div>' +
          (m.year ? '<span class="badge">' + esc(m.year) + '</span>' : '') + '</div>' +
          '<div class="card-info"><h3>' + esc(m.title) + '</h3></div>';
        relatedEl.appendChild(el);
      });
    } catch (e) { /* ignore */ }
  }

  // Download button — resolves the real video file and triggers a genuine download.
  // Uses a CORS proxy (with fallbacks) to bypass cross-origin restrictions, then
  // downloads the highest-quality source. Falls back to opening the embed if all else fails.
  const dlBtn = document.getElementById("dlbtn");
  if (dlBtn) {
    dlBtn.dataset.orig = dlBtn.innerHTML;
    const PROXIES = [
      (u) => "https://api.allorigins.win/raw?url=" + encodeURIComponent(u),
      (u) => "https://api.codetabs.com/v1/proxy?quest=" + encodeURIComponent(u),
      (u) => "https://corsproxy.io/?url=" + encodeURIComponent(u),
      (u) => "https://whateverorigin.org/get?url=" + encodeURIComponent(u)
    ];

    const setBusy = (t) => { dlBtn.innerHTML = t; };
    const reset = (t) => {
      dlBtn.innerHTML = t;
      setTimeout(() => { dlBtn.innerHTML = dlBtn.dataset.orig; }, 2500);
    };

    // Fetch a URL through the first proxy that works
    async function proxyFetch(url) {
      for (const make of PROXIES) {
        try {
          const r = await fetch(make(url), { headers: { Accept: "application/json" } });
          if (r.ok) {
            const text = await r.text();
            // whateverorigin wraps in {contents: "..."} — unwrap it
            if (text.trim().startsWith("{")) return JSON.parse(text);
            try { return JSON.parse(text); } catch (e) { /* keep trying */ }
          }
        } catch (e) { /* try next proxy */ }
      }
      return null;
    }

    // Resolve the movie's video sources via the vidlink API
    async function resolveSources() {
      const playId = imdb || id;
      const type = isTV ? "tv" : "movie";
      const data = await proxyFetch(`https://vidlink.pro/api/${type}/${playId}`);
      if (!data) return [];
      const sources = data.sources || data.links || [];
      return sources
        .map((s) => ({ quality: s.label || s.quality || "", url: s.url || s.link || "" }))
        .filter((s) => s.url);
    }

    dlBtn.addEventListener("click", async () => {
      if (dlBtn.dataset.busy) return;
      dlBtn.dataset.busy = "1";
      setBusy("⏳ Finding video…");

      try {
        const sources = await resolveSources();
        if (!sources.length) {
          // No direct file found — open the embed as a fallback
          setBusy("Opening player…");
          window.open(player.src, "_blank");
          reset("Opened player");
        } else {
          // Pick the highest quality (first is usually best) and download it
          const best = sources[0];
          setBusy("⬇ Downloading…");
          const a = document.createElement("a");
          a.href = best.url;
          a.download = (best.quality ? ` (${best.quality})` : "") + ".mp4";
          a.target = "_blank";
          a.rel = "noopener";
          document.body.appendChild(a);
          a.click();
          a.remove();
          reset("✓ Download started");
        }
      } catch (e) {
        setBusy("Error — try again");
        setTimeout(() => { dlBtn.innerHTML = dlBtn.dataset.orig; }, 2500);
      } finally {
        delete dlBtn.dataset.busy;
      }
    });
  }

  load();
})();