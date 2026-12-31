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

  // Download button — opens the current player source (video file/stream)
  const dlBtn = document.getElementById("dlbtn");
  if (dlBtn) {
    dlBtn.addEventListener("click", () => {
      const src = player.src;
      if (!src) {
        dlBtn.textContent = "No source available";
        setTimeout(() => { dlBtn.innerHTML = dlBtn.dataset.orig || "Download"; }, 2000);
        return;
      }
      // Try opening the direct video file; embeds often expose it via the iframe src
      const w = window.open(src, "_blank");
      if (!w) {
        // popup blocked — inform the user
        dlBtn.textContent = "Allow popups to download";
        setTimeout(() => { dlBtn.innerHTML = dlBtn.dataset.orig || "Download"; }, 2500);
      }
    });
    dlBtn.dataset.orig = dlBtn.innerHTML;
  }

  load();
})();