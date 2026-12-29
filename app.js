let currentPage = 1;
const PER_PAGE = 12;
let selIndex = -1;
const $ = id => document.getElementById(id);

// ---------- FILTER + SORT ----------
function getFiltered(){
  let list = allList();
  const mode = $("modeSel").value;
  const city = $("citySel").value;
  const q = $("searchInput").value.trim().toLowerCase();
  const type = $("typeFilter").value;
  const bhk = $("bhkFilter").value;
  const budget = $("budgetFilter").value;
  const furn = $("furnFilter").value;

  if(mode !== "all") list = list.filter(l => l.mode === mode);
  if(city) list = list.filter(l => l.city === city);
  if(q) list = list.filter(l => (l.title + " " + l.locality + " " + l.city).toLowerCase().includes(q));
  if(type) list = list.filter(l => l.type === type);
  if(bhk) list = list.filter(l => String(l.bhk) === bhk);
  if(budget) list = list.filter(l => l.price <= +budget);
  if(furn) list = list.filter(l => l.furnishing === furn);
  if($("verifiedOnly").checked) list = list.filter(l => l.verified);
  if($("ownerOnly").checked) list = list.filter(l => l.ownerType === "Owner");

  const s = $("sortBy").value;
  if(s === "low") list.sort((a,b) => a.price - b.price);
  if(s === "high") list.sort((a,b) => b.price - a.price);
  if(s === "area") list.sort((a,b) => b.area - a.area);
  if(s === "psf") list.sort((a,b) => psf(a) - psf(b));
  if(s === "newest") list.sort((a,b) => b.posted.localeCompare(a.posted));
  return list;
}

// ---------- CARD ----------
function card(l){
  const favs = getFavs(), cmp = getCompare();
  const isFav = favs.includes(l.id), inCmp = cmp.includes(l.id);
  return `<article class="card">
    <img loading="lazy" src="${l.images[0]}" alt="${l.title}" onclick="location.href='property.html?id=${l.id}'">
    <div class="card-body">
      <div class="badges">${l.verified ? '<span class="badge">✓ Verified</span>' : ''}<span class="badge orange">${l.mode === "rent" ? "For Rent" : "For Sale"}</span><span class="badge grey">${l.ownerType}</span></div>
      <h3>${l.title}</h3>
      <div class="meta">${l.locality}, ${l.city}</div>
      <div class="price">${fmt(l.price, l.mode)} <small>₹${psf(l).toLocaleString("en-IN")} / sq.ft</small></div>
      <div class="specs">${l.bhk ? l.bhk + " BHK • " : ""}${l.area} sq.ft • ${l.furnishing} • Facing ${l.facing}</div>
      <div class="card-actions">
        <button class="btn-save ${isFav ? "saved" : ""}" onclick="toggleFav(event,'${l.id}')">${isFav ? "❤️ Saved" : "🤍 Save"}</button>
        <a class="btn-view" href="property.html?id=${l.id}">View Details →</a>
        <button class="btn-compare ${inCmp ? "on" : ""}" onclick="toggleCompare(event,'${l.id}')">${inCmp ? "✓ Added" : "⚖️ Compare"}</button>
      </div>
    </div>
  </article>`;
}

// ---------- RENDER ----------
function render(){
  const list = getFiltered();
  const totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  if(currentPage > totalPages) currentPage = 1;
  const page = list.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  $("count").textContent = `${list.length} properties found • Page ${currentPage}/${totalPages}`;
  $("results").innerHTML = page.map(card).join("");
  $("empty").classList.toggle("hidden", list.length > 0);
  $("favCount").textContent = getFavs().length;

  // Pagination
  let pg = "";
  for(let i = 1; i <= totalPages; i++){
    pg += `<button onclick="goPage(${i})" style="padding:9px 14px;border:1px solid #ddd;background:${i===currentPage?"var(--navy)":"#fff"};color:${i===currentPage?"#fff":"#111"};border-radius:8px;cursor:pointer">${i}</button>`;
  }
  $("pagination").innerHTML = pg;

  // COMPARE BAR - FIXED: Hidden fully when 0 selected
  const cmp = getCompare();
  const bar = $("compareBar");
  if(cmp.length === 0){
    bar.style.display = "none";
    document.body.classList.remove("has-compare-bar");
  } else {
    bar.style.display = "flex";
    document.body.classList.add("has-compare-bar");
    $("compareText").textContent = `${cmp.length} / 4 selected`;
    $("compareThumbs").innerHTML = allList().filter(l => cmp.includes(l.id)).map(l => `<img class="mini" src="${l.images[0]}">`).join("");
  }
}

function goPage(n){ currentPage = n; render(); window.scrollTo({top: 360, behavior: "smooth"}); }

function toggleFav(e, id){
  e.stopPropagation();
  let f = getFavs();
  f = f.includes(id) ? f.filter(x => x !== id) : [...f, id];
  localStorage.setItem("nest:favs", JSON.stringify(f));
  render();
  toast(f.includes(id) ? "Saved to favourites ❤️" : "Removed from favourites");
}

function toggleCompare(e, id){
  e.stopPropagation();
  let c = getCompare();
  if(c.includes(id)) c = c.filter(x => x !== id);
  else if(c.length >= 4){ toast("Max 4 for compare"); return; }
  else c.push(id);
  localStorage.setItem("nest:compare", JSON.stringify(c));
  render();
}

function clearCompare(){
  localStorage.setItem("nest:compare", "[]");
  render();
}

function hideCompareBar(){
  document.getElementById("compareBar").style.display = "none";
  document.body.classList.remove("has-compare-bar");
}

function clearAll(){
  const had = $("searchInput").value || $("citySel").value || $("typeFilter").value || $("bhkFilter").value || $("budgetFilter").value || $("furnFilter").value || $("verifiedOnly").checked || $("ownerOnly").checked;
  $("searchInput").value = "";
  $("citySel").value = "";
  $("typeFilter").value = "";
  $("bhkFilter").value = "";
  $("budgetFilter").value = "";
  $("furnFilter").value = "";
  $("verifiedOnly").checked = false;
  $("ownerOnly").checked = false;
  $("modeSel").value = "all";
  currentPage = 1;
  render();
  toast(had ? "Filters cleared — showing all properties" : "No filter selected — showing all properties");
}

// ---------- SEARCH DROPDOWN + ENTER ----------
const input = $("searchInput"), drop = $("searchDropdown");

function showDropdown(){
  const q = input.value.trim().toLowerCase();
  const locs = [...new Set(allList().map(l => l.locality + ", " + l.city))];
  const m = q ? locs.filter(x => x.toLowerCase().includes(q)) : locs.slice(0, 8);
  if(!m.length){ drop.style.display = "none"; return; }
  drop.innerHTML = m.slice(0, 8).map(x => `<div onclick="pickSearch('${x.split(",")[0].trim()}')">${x.split(",")[0]} <small>${x.split(",")[1] || ""}</small></div>`).join("");
  drop.style.display = "block";
  selIndex = -1;
}

function pickSearch(v){
  input.value = v;
  drop.style.display = "none";
  currentPage = 1;
  render();
  toast(`Showing properties in ${v}`);
}

input.addEventListener("input", showDropdown);
input.addEventListener("focus", showDropdown);
input.addEventListener("keydown", e => {
  const items = drop.querySelectorAll("div");
  if(e.key === "ArrowDown"){ e.preventDefault(); selIndex = Math.min(selIndex + 1, items.length - 1); items.forEach((it,i) => it.classList.toggle("selected", i === selIndex)); }
  else if(e.key === "ArrowUp"){ e.preventDefault(); selIndex = Math.max(selIndex - 1, 0); items.forEach((it,i) => it.classList.toggle("selected", i === selIndex)); }
  else if(e.key === "Enter"){ e.preventDefault(); if(selIndex >= 0 && items[selIndex]) pickSearch(items[selIndex].textContent.trim().split(" ")[0]); else { drop.style.display = "none"; currentPage = 1; render(); } }
  else if(e.key === "Escape") drop.style.display = "none";
});

document.addEventListener("click", e => { if(!e.target.closest(".search-wrap")) drop.style.display = "none"; });

["modeSel","citySel","typeFilter","bhkFilter","budgetFilter","furnFilter","verifiedOnly","ownerOnly","sortBy"].forEach(id => $(id).addEventListener("change", () => { currentPage = 1; render(); }));

render();