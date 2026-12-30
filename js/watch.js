/* CineFree watch page */
(function () {
  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  const imdb = params.get("imdb");
  const isTV = params.get("type") === "tv";
  const cfg = window.CINEFREE;

  const titleEl = document.getElementById("title");
  const player = document.getElementById("player");
  const serverBar = document.getElementById("serverBar");
  const meta = document.getElementById("meta");

  if (!id) { location.href = "index.html"; return; }

  async function load() {
    let movie = null;
    if (cfg.tmdbApiKey) {
      try {
        const r = await fetch("https://api.themoviedb.org/3/movie/" + id + "?api_key=" + cfg.tmdbApiKey);
        const j = await r.json();
        movie = { title: j.title, year: (j.release_date || "").slice(0, 4), overview: j.overview,
          poster: j.poster_path ? "https://image.tmdb.org/t/p/w342" + j.poster_path : "",
          rating: j.vote_average ? j.vote_average.toFixed(1) : "" };
      } catch (e) { /* fall through to demo */ }
    }
    if (!movie) {
      const demo = (window.DEMO_CATALOG || []).find(m => String(m.id) === String(id));
      if (demo) movie = { title: demo.title, year: demo.year, overview: "", poster: demo.poster, rating: "" };
    }
    movie = movie || { title: "Movie #" + id, year: "", overview: "", poster: "", rating: "" };

    document.title = movie.title + " — " + cfg.siteName;
    titleEl.textContent = movie.title + (movie.year ? " (" + movie.year + ")" : "");

    if (movie.poster) {
      meta.innerHTML = '<div class="meta-row"><img class="poster" src="' + movie.poster + '" alt="">' +
        "<div><p>" + esc(movie.overview || "No description available.") + "</p>" +
        (movie.rating ? '<p class="rating">★ ' + movie.rating + " / 10</p>" : "") + "</div></div>";
    }

    // Build server list; use imdb id when available (most embeds want imdb)
    const playId = imdb || id;
    // Prefer a TV player for TV shows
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
  }

  function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

  load();
})();