/* FlixWave main page logic — movies, TV shows, latest releases, with animations */
(function () {
  const state = { genre: "", type: "movie", page: 1, query: "" };
  const grid = document.getElementById("grid");
  const moreBtn = document.getElementById("more");
  const chips = document.getElementById("chips");
  const typeToggle = document.getElementById("typeToggle");
  const search = document.getElementById("search");

  const GENRES = {
    28: "Action", 35: "Comedy", 27: "Horror", 53: "Thriller", 10749: "Romance",
    878: "Sci-Fi", 16: "Animation", 18: "Drama", 80: "Crime", 9648: "Mystery",
    99: "Documentary", 10752: "War", 10751: "Family", 10765: "Sci-Fi & Fantasy"
  };

  function esc(s) { return String(s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }

  async function fetchTMDB(genre, type, page, query) {
    const key = window.CINEFREE && window.CINEFREE.tmdbApiKey;
    if (!key) return null;
    let url;
    if (query) {
      url = "https://api.themoviedb.org/3/search/" + (type === "tv" ? "tv" : "movie") +
        "?api_key=" + key + "&query=" + encodeURIComponent(query) + "&page=" + page;
    } else if (type === "latest") {
      url = "https://api.themoviedb.org/3/movie/now_playing?api_key=" + key + "&page=" + page;
    } else {
      url = "https://api.themoviedb.org/3/discover/" + (type === "tv" ? "tv" : "movie") +
        "?api_key=" + key + "&sort_by=popularity.desc&page=" + page +
        (genre ? "&with_genres=" + genre : "");
    }
    const r = await fetch(url);
    const j = await r.json();
    return (j.results || []).map(m => ({
      id: m.id,
      title: m.title || m.name,
      year: (m.release_date || m.first_air_date || "").slice(0, 4),
      genre: (m.genre_ids || [])[0] || "",
      imdb: m.imdb_id || (m.external_ids && m.external_ids.imdb_id) || "",
      poster: m.poster_path ? "https://image.tmdb.org/t/p/w342" + m.poster_path : "",
      type: type === "tv" ? "tv" : "movie"
    }));
  }

  function filterDemo(genre, query) {
    let items = (window.DEMO_CATALOG || []).slice();
    if (genre && genre !== "latest") items = items.filter(m => String(m.genre) === String(genre));
    if (query) items = items.filter(m => m.title.toLowerCase().includes(query.toLowerCase()));
    return items;
  }

  function card(m, index) {
    const el = document.createElement("a");
    el.className = "card";
    el.style.animationDelay = (index * 0.05) + "s";
    el.href = "watch.html?id=" + m.id + (m.imdb ? "&imdb=" + m.imdb : "") + (m.type === "tv" ? "&type=tv" : "");
    const img = m.poster
      ? '<img loading="lazy" src="' + m.poster + '" alt="' + esc(m.title) + '">'
      : '<div class="poster-fallback">🎬</div>';
    const genreName = GENRES[m.genre] || "";
    el.innerHTML =
      '<div class="poster">' + img +
        '<div class="overlay"><span class="play">▶</span></div>' +
        (m.year ? '<span class="badge">' + esc(m.year) + '</span>' : '') +
      '</div>' +
      '<div class="card-info"><h3>' + esc(m.title) + '</h3>' +
      '<p>' + esc(genreName) + (m.type === "tv" ? " · Series" : "") + '</p></div>';
    return el;
  }

  async function load(reset) {
    if (reset) { state.page = 1; grid.innerHTML = ""; }
    moreBtn.disabled = true;
    moreBtn.textContent = "Loading…";

    let items = await fetchTMDB(state.genre, state.type, state.page, state.query);
    if (!items) items = filterDemo(state.genre, state.query);

    if (reset) grid.innerHTML = "";
    items.forEach((m, i) => grid.appendChild(card(m, i)));

    moreBtn.disabled = false;
    moreBtn.textContent = items.length ? "Load More" : "Nothing found";
    if (!items.length) state.page = 1; else state.page++;
  }

  // Events
  chips.addEventListener("click", e => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    chips.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
    btn.classList.add("active");
    state.genre = btn.dataset.genre;
    state.page = 1;
    load(true);
  });

  typeToggle.addEventListener("click", e => {
    const btn = e.target.closest("button");
    if (!btn) return;
    typeToggle.querySelectorAll("button").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    state.type = btn.dataset.type;
    state.page = 1;
    load(true);
  });

  let t;
  search.addEventListener("input", () => {
    clearTimeout(t);
    t = setTimeout(() => { state.query = search.value.trim(); state.page = 1; load(true); }, 350);
  });

  moreBtn.addEventListener("click", () => load(false));

  load(true);
})();