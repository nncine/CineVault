const movies = [
  {id:1,title:"Interstellar",year:2014,genre:"Sci-Fi",rating:"8.7",label:"A JOURNEY BEYOND",bg:"linear-gradient(135deg,#172c42,#58717c 48%,#111522)",description:"A team of explorers travels beyond this galaxy to discover whether mankind has a future among the stars.",availability:"Check authorized digital stores and streaming services in your region."},
  {id:2,title:"The Dark Knight",year:2008,genre:"Action",rating:"9.0",label:"RISE OF A LEGEND",bg:"linear-gradient(135deg,#171d25,#4b5055 50%,#10141c)",description:"A city is pushed to its limits as a masked hero faces a dangerous new challenge.",availability:"Check authorized digital stores and streaming services in your region."},
  {id:3,title:"The Shawshank Redemption",year:1994,genre:"Drama",rating:"9.3",label:"HOPE NEVER FADES",bg:"linear-gradient(135deg,#3c5147,#a18b61 55%,#202d2b)",description:"An enduring story of friendship, resilience and hope inside a prison.",availability:"Check authorized digital stores and streaming services in your region."},
  {id:4,title:"Spider-Man: Into the Spider-Verse",year:2018,genre:"Animation",rating:"8.4",label:"ENTER THE MULTIVERSE",bg:"linear-gradient(135deg,#4d183c,#c04442 50%,#182c54)",description:"A teenager discovers that there is more than one person behind the mask.",availability:"Check authorized digital stores and streaming services in your region."},
  {id:5,title:"Dune: Part Two",year:2024,genre:"Sci-Fi",rating:"8.5",label:"THE DESERT AWAKENS",bg:"linear-gradient(135deg,#4d3525,#c08a4d 50%,#211c1b)",description:"A young leader joins the Fremen on a journey shaped by destiny and difficult choices.",availability:"Check authorized digital stores and streaming services in your region."},
  {id:6,title:"Mad Max: Fury Road",year:2015,genre:"Action",rating:"8.1",label:"FURY ON THE ROAD",bg:"linear-gradient(135deg,#3b2924,#c46d36 50%,#171a20)",description:"A high-energy post-apocalyptic adventure across a vast desert.",availability:"Check authorized digital stores and streaming services in your region."}
];
let activeFilter = "All";
const grid = document.getElementById("movieGrid");
const search = document.getElementById("searchInput");
const count = document.getElementById("resultCount");
const empty = document.getElementById("emptyState");
const dialog = document.getElementById("movieDialog");

function render(){
  const term = search.value.trim().toLowerCase();
  const filtered = movies.filter(m => (activeFilter==="All" || m.genre===activeFilter) && m.title.toLowerCase().includes(term));
  count.textContent = `${filtered.length} ${filtered.length===1?"film":"films"} to explore`;
  empty.classList.toggle("hidden", filtered.length!==0);
  grid.innerHTML = filtered.map(m => `
    <article class="movie-card" tabindex="0" role="button" aria-label="View ${m.title}" data-id="${m.id}">
      <div class="movie-art" style="--poster-bg:${m.bg}">
        <div class="art-title">${m.title.toUpperCase()}</div><div class="art-sub">${m.label}</div>
      </div>
      <div class="movie-info"><div class="movie-top"><div><h3>${m.title}</h3><span class="year">${m.year} · ${m.genre}</span></div><span class="rating">★ ${m.rating}</span></div>
      <div class="tags"><span class="tag">${m.genre}</span><span class="tag">Movie details</span></div><span class="card-link">VIEW DETAILS ↗</span></div>
    </article>`).join("");
  grid.querySelectorAll(".movie-card").forEach(card=>{
    const open=()=>showMovie(Number(card.dataset.id));
    card.addEventListener("click",open);
    card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open();}});
  });
}
function showMovie(id){
  const m=movies.find(x=>x.id===id); if(!m)return;
  document.getElementById("dialogContent").innerHTML=`
    <div class="dialog-art" style="background:${m.bg}">${m.title.toUpperCase()}</div>
    <div class="dialog-meta">${m.year} · ${m.genre} · ★ ${m.rating}</div>
    <h2 style="margin:10px 0 12px">${m.title}</h2>
    <p class="dialog-desc">${m.description}</p>
    <div class="legal-note"><strong>Where to watch or download:</strong><br>${m.availability}<br><br>This starter version does not host or provide unauthorized movie files. Verified legal links can be added in a later phase.</div>
    <a class="dialog-action" href="https://www.justwatch.com/" target="_blank" rel="noopener noreferrer">Find legal availability ↗</a>`;
  dialog.showModal();
}
document.getElementById("filters").addEventListener("click",e=>{
  const btn=e.target.closest("button[data-filter]");if(!btn)return;
  activeFilter=btn.dataset.filter;
  document.querySelectorAll(".filter").forEach(b=>b.classList.toggle("active",b===btn));render();
});
search.addEventListener("input",render);
document.getElementById("dialogClose").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
document.getElementById("year").textContent=new Date().getFullYear();
document.getElementById("menuBtn").addEventListener("click",()=>document.querySelector(".nav").classList.toggle("open"));
document.addEventListener("keydown",e=>{if(e.key==="/" && !["INPUT","TEXTAREA"].includes(document.activeElement.tagName)){e.preventDefault();search.focus();}});
render();