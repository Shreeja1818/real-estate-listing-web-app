// js/saved.js
const favs=getFavs(); const list=allList().filter(l=>favs.includes(l.id));
document.getElementById("savedCount").textContent=`${list.length} saved`;
document.getElementById("savedGrid").innerHTML=list.map(l=>`<article class="card"><img src="${l.images[0]}" onclick="location.href='property.html?id=${l.id}'"><div class="card-body"><h3>${l.title}</h3><p>${l.locality}, ${l.city}</p><b>${fmt(l.price,l.mode)}</b><a class="btn-view" href="property.html?id=${l.id}" style="padding:11px;border-radius:8px;text-align:center;text-decoration:none;background:var(--navy);color:#fff;font-weight:600">View Details →</a><button onclick="removeFav('${l.id}')" style="padding:11px;border-radius:8px;cursor:pointer">Remove ❌</button></div></article>`).join("");
document.getElementById("savedEmpty").classList.toggle("hidden",list.length>0);
function removeFav(id){let f=getFavs().filter(x=>x!==id); localStorage.setItem("nest:favs",JSON.stringify(f)); location.reload();}