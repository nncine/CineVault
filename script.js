const movies = [
  {id:1,title:"Interstellar",year:2014,genre:"Sci-Fi",rating:"8.7",label:"A JOURNEY BEYOND",bg:"linear-gradient(135deg,#172c42,#58717c 48%,#111522)",description:"A team of explorers travels beyond this galaxy to discover whether mankind has a future among the stars.",availability:"Check authorized digital stores and streaming services in your region."},
  {id:2,title:"The Dark Knight",year:2008,genre:"Action",rating:"9.0",label:"RISE OF A LEGEND",bg:"linear-gradient(135deg,#171d25,#4b5055 50%,#10141c)",description:"A city is pushed to its limits as a masked hero faces a dangerous new challenge.",availability:"Check authorized digital stores and streaming services in your region."},
  {id:3,title:"The Shawshank Redemption",year:1994,genre:"Drama",rating:"9.3",label:"HOPE NEVER FADES",bg:"linear-gradient(135deg,#3c5147,#a18b61 55%,#202d2b)",description:"An enduring story of friendship, resilience and hope inside a prison.",availability:"Check authorized digital stores and streaming services in your region."},
  {id:4,title:"Spider-Man: Into the Spider-Verse",year:2018,genre:"Animation",rating:"8.4",label:"ENTER THE MULTIVERSE",bg:"linear-gradient(135deg,#4d183c,#c04442 50%,#182c54)",description:"A teenager discovers that there is more than one person behind the mask.",availability:"Check authorized digital stores and streaming services in your region."},
  {id:5,title:"Dune: Part Two",year:2024,genre:"Sci-Fi",rating:"8.5",label:"THE DESERT AWAKENS",bg:"linear-gradient(135deg,#4d3525,#c08a4d 50%,#211c1b)",description:"A young leader joins the Fremen on a journey shaped by destiny and difficult choices.",availability:"Check authorized digital stores and streaming services in your region."},
  {id:6,title:"Mad Max: Fury Road",year:2015,genre:"Action",rating:"8.1",label:"FURY ON THE ROAD",bg:"linear-gradient(135deg,#3b2924,#c46d36 50%,#171a20)",description:"A high-energy post-apocalyptic adventure across a vast desert.",availability:"Check authorized digital stores and streaming services in your region."}
];

let activeFilter = "All";
let wikidataMovies = [];
let searchTimer;
let searchRequest = 0;

const grid = document.getElementById("movieGrid");
const search = document.getElementById("searchInput");
const count = document.getElementById("resultCount");
const empty = document.getElementById("emptyState");
const dialog = document.getElementById("movieDialog");

const defaultBg = "linear-gradient(135deg,#172c42,#58717c 48%,#111522)";

function safeText(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  }[char]));
}

async function searchWikidata(term, requestNumber) {
  const searchUrl = new URL("https://www.wikidata.org/w/api.php");

  searchUrl.search = new URLSearchParams({
    action: "wbsearchentities",
    search: term,
    language: "en",
    uselang: "en",
    type: "item",
    limit: "10",
    format: "json",
    origin: "*"
  });

  const response = await fetch(searchUrl);
  if (!response.ok) throw new Error("Wikidata search failed");

  const searchData = await response.json();
  const ids = (searchData.search || []).map(item => item.id);

  if (!ids.length) return [];

  const detailsUrl = new URL("https://www.wikidata.org/w/api.php");

  detailsUrl.search = new URLSearchParams({
    action: "wbgetentities",
    ids: ids.join("|"),
    props: "labels|descriptions|claims",
    languages: "en",
    format: "json",
    origin: "*"
  });

  const detailsResponse = await fetch(detailsUrl);
  if (!detailsResponse.ok) throw new Error("Movie details unavailable");

  const detailsData = await detailsResponse.json();

  if (requestNumber !== searchRequest) return [];

  return ids.map(id => {
    const entity = detailsData.entities[id];
    if (!entity || entity.missing !== undefined) return null;

    const claims = entity.claims || {};
    const instances = claims.P31 || [];

    const isFilm = instances.some(statement =>
      statement.mainsnak?.datavalue?.value?.id === "Q11424"
    );

    if (!isFilm) return null;

    const dateClaim = claims.P577?.[0]?.mainsnak?.datavalue?.value?.time;
    const yearMatch = dateClaim?.match(/[+-](\d{4})-/);

    return {
      id: id,
      title: entity.labels?.en?.value || id,
      year: yearMatch ? yearMatch[1] : "Year unavailable",
      description: entity.descriptions?.en?.value || "No description available.",
      wikidataUrl: `https://www.wikidata.org/wiki/${id}`
    };
  }).filter(Boolean);
}

function render() {
  const term = search.value.trim().toLowerCase();

  const localMovies = movies.filter(m =>
    (activeFilter === "All" || m.genre === activeFilter) &&
    m.title.toLowerCase().includes(term)
  );

  const remoteMovies = term.length >= 2 && activeFilter === "All"
    ? wikidataMovies
    : [];

  const total = localMovies.length + remoteMovies.length;

  count.textContent = `${total} ${total === 1 ? "film" : "films"} to explore`;
  empty.classList.toggle("hidden", total !== 0);

  const localHTML = localMovies.map(m => `
    <article class="movie-card" tabindex="0" role="button"
      aria-label="View ${safeText(m.title)}" data-id="${m.id}">
      <div class="movie-art" style="--poster-bg:${m.bg}">
        <div class="art-title">${safeText(m.title.toUpperCase())}</div>
        <div class="art-sub">${safeText(m.label)}</div>
      </div>
      <div class="movie-info">
        <div class="movie-top">
          <div>
            <h3>${safeText(m.title)}</h3>
            <span class="year">${m.year} · ${safeText(m.genre)}</span>
          </div>
          <span class="rating">★ ${m.rating}</span>
        </div>
        <div class="tags">
          <span class="tag">${safeText(m.genre)}</span>
          <span class="tag">Movie details</span>
        </div>
        <span class="card-link">VIEW DETAILS ↗</span>
      </div>
    </article>
  `).join("");

  const remoteHTML = remoteMovies.map(m => `
    <article class="movie-card" tabindex="0" role="button"
      aria-label="View ${safeText(m.title)}" data-wikidata="${m.id}">
      <div class="movie-art" style="--poster-bg:${defaultBg}">
        <div class="art-title">${safeText(m.title.toUpperCase())}</div>
        <div class="art-sub">FROM WIKIDATA</div>
      </div>
      <div class="movie-info">
        <div class="movie-top">
          <div>
            <h3>${safeText(m.title)}</h3>
            <span class="year">${safeText(m.year)} · Movie</span>
          </div>
        </div>
        <div class="tags">
          <span class="tag">Wikidata</span>
          <span class="tag">Movie details</span>
        </div>
        <span class="card-link">VIEW DETAILS ↗</span>
      </div>
    </article>
  `).join("");

  grid.innerHTML = localHTML + remoteHTML;

  grid.querySelectorAll(".movie-card").forEach(card => {
    const open = () => {
      if (card.dataset.wikidata) {
        showWikidataMovie(card.dataset.wikidata);
      } else {
        showMovie(Number(card.dataset.id));
      }
    };

    card.addEventListener("click", open);
    card.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
  });
}

async function showWikidataMovie(id) {
  const movie = wikidataMovies.find(m => m.id === id);
  if (!movie) return;

  document.getElementById("dialogContent").innerHTML = `
    <div class="dialog-art" style="background:${defaultBg}">
      ${safeText(movie.title.toUpperCase())}
    </div>
    <div class="dialog-meta">${safeText(movie.year)} · Movie · Wikidata</div>
    <h2 style="margin:10px 0 12px">${safeText(movie.title)}</h2>
    <p class="dialog-desc">${safeText(movie.description)}</p>
    <div class="legal-note">
      <strong>Where to watch or download:</strong><br>
      Check authorized digital stores and streaming services in your region.
      <br><br>
      Movie information source: Wikidata.
    </div>
    <a class="dialog-action" href="${movie.wikidataUrl}"
      target="_blank" rel="noopener noreferrer">View Wikidata source ↗</a>
    <a class="dialog-action" href="https://www.justwatch.com/"
      target="_blank" rel="noopener noreferrer">Find legal availability ↗</a>
  `;

  dialog.showModal();
}

function showMovie(id) {
  const m = movies.find(x => x.id === id);
  if (!m) return;

  document.getElementById("dialogContent").innerHTML = `
    <div class="dialog-art" style="background:${m.bg}">${safeText(m.title.toUpperCase())}</div>
    <div class="dialog-meta">${m.year} · ${safeText(m.genre)} · ★ ${m.rating}</div>
    <h2 style="margin:10px 0 12px">${safeText(m.title)}</h2>
    <p class="dialog-desc">${safeText(m.description)}</p>
    <div class="legal-note">
      <strong>Where to watch or download:</strong><br>
      ${safeText(m.availability)}
      <br><br>
      This starter version does not host or provide unauthorized movie files.
    </div>
    <a class="dialog-action" href="https://www.justwatch.com/"
      target="_blank" rel="noopener noreferrer">Find legal availability ↗</a>
  `;

  dialog.showModal();
}

document.getElementById("filters").addEventListener("click", e => {
  const btn = e.target.closest("button[data-filter]");
  if (!btn) return;

  activeFilter = btn.dataset.filter;
  document.querySelectorAll(".filter").forEach(b =>
    b.classList.toggle("active", b === btn)
  );

  render();
});

search.addEventListener("input", () => {
  clearTimeout(searchTimer);

  const term = search.value.trim();
  const requestNumber = ++searchRequest;

  wikidataMovies = [];
  render();

  if (term.length < 2 || activeFilter !== "All") return;

  count.textContent = "Searching Wikidata...";

  searchTimer = setTimeout(async () => {
    try {
      const results = await searchWikidata(term, requestNumber);

      if (requestNumber !== searchRequest) return;

      wikidataMovies = results;
      render();
    } catch (error) {
      if (requestNumber !== searchRequest) return;
      count.textContent = "Wikidata could not be reached. Try again.";
    }
  }, 500);
});

document.getElementById("dialogClose").addEventListener("click", () => dialog.close());

dialog.addEventListener("click", e => {
  if (e.target === dialog) dialog.close();
});

document.getElementById("year").textContent = new Date().getFullYear();

document.getElementById("menuBtn").addEventListener("click", () =>
  document.querySelector(".nav").classList.toggle("open")
);

document.addEventListener("keydown", e => {
  if (e.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
    e.preventDefault();
    search.focus();
  }
});

render();
          
