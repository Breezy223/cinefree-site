/* CineFree main page logic — supports movies, TV shows, latest releases */
(function () {
  const state = { genre: "", type: "movie", page: 1, query: "" };
  const grid = document.getElementById("grid");
  const pager = document.getElementById("pager");
  const moreBtn = document.getElementById("more");
  const chips = document.getElementById("chips");
  const typeChips = document.getElementById("typeChips");
  const q = document.getElementById("q");

  const GENRES = {
    28: "Action", 35: "Comedy", 27: "Horror", 53: "Thriller", 10749: "Romance",
    878: "Sci-Fi", 16: "Animation", 18: "Drama", 80: "Crime", 9648: "Mystery",
    99: "Documentary", 10752: "War", 10751: "Family", 10765: "Sci-Fi & Fantasy"
  };

  async function fetchTMDB(genre, type, page, query) {
    const key = window.CINEFREE.tmdbApiKey;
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
      imdb: m.imdb_id || m.external_ids && m.external_ids.imdb_id || "",
      poster: m.poster_path ? "https://image.tmdb.org/t/p/w342" + m.poster_path : "",
      type: type === "tv" ? "tv" : "movie"
    }));
  }

  function filterDemo(genre, query) {
    let items = (window.DEMO_CATALOG || []).slice();
    if (genre) items = items.filter(m => String(m.genre) === String(genre));
    if (query) items = items.filter(m => m.title.toLowerCase().includes(query.toLowerCase()));
    return items;
  }

  function card(m) {
    const el = document.createElement("a");
    el.className = "card";
    el.href = "watch.html?id=" + m.id + (m.imdb ? "&imdb=" + m.imdb : "") + (m.type === "tv" ? "&type=tv" : "");
    const img = m.poster
      ? '<img loading="lazy" src="' + m.poster + '" alt="' + esc(m.title) + '">'
      : '<div class="no-poster">🎬</div>';
    el.innerHTML = img +
      '<div class="card-info"><strong>' + esc(m.title) + "</strong>" +
      "<span>" + (m.year || "") + (GENRES[m.genre] ? " · " + GENRES[m.genre] : "") + "</span></div>";
    return el;
  }

  function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

  async function render(reset) {
    if (reset) { state.page = 1; grid.innerHTML = ""; }
    let items = await fetchTMDB(state.genre, state.type, state.page, state.query);
    if (!items) items = filterDemo(state.genre, state.query);
    if (reset) grid.innerHTML = "";
    if (!items.length) {
      grid.innerHTML = '<p class="empty">Nothing here yet — try another category.</p>';
      return;
    }
    items.forEach(m => grid.appendChild(card(m)));
    pager.classList.toggle("hidden", items.length < 10);
  }

  chips.addEventListener("click", e => {
    const b = e.target.closest(".chip");
    if (!b) return;
    chips.querySelectorAll(".chip").forEach(c => c.classList.remove("active"));
    b.classList.add("active");
    state.genre = b.dataset.genre;
    render(true);
  });

  typeChips.addEventListener("click", e => {
    const b = e.target.closest(".type");
    if (!b) return;
    typeChips.querySelectorAll(".type").forEach(c => c.classList.remove("active"));
    b.classList.add("active");
    state.type = b.dataset.type;
    render(true);
  });

  moreBtn.addEventListener("click", () => { state.page++; render(false); });

  window.doSearch = function (e) {
    e.preventDefault();
    state.query = q.value.trim();
    render(true);
    return false;
  };

  const params = new URLSearchParams(location.search);
  if (params.get("q")) { state.query = params.get("q"); q.value = state.query; }
  render(true);
})();