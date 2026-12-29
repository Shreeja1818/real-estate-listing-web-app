const id = new URLSearchParams(location.search).get("id");
const l = allList().find(x => x.id === id);

// ===== YOUR FORMSPREE - ALREADY PUT ====
const FORMSPREE_URL = "https://formspree.io/f/mbggazrd";

if (!l) {
  document.getElementById("detailLeft").innerHTML = "<h2>Property not found</h2><p><a href='index.html'>Go back to search</a></p>";
} else {
  document.title = l.title + " — HomeNest";
  document.getElementById("enqProperty").textContent = l.title + " • " + l.locality + ", " + l.city;
  document.getElementById("detailLeft").innerHTML = `
  <img class="main" id="mainImg" src="${l.images[0]}">
  <div class="thumbs">${l.images.map((im,i)=>`<img src="${im}" class="${i===0?"active":""}" onclick="document.getElementById('mainImg').src='${im}';document.querySelectorAll('.thumbs img').forEach(x=>x.classList.remove('active'));this.classList.add('active')">`).join("")}</div>
  <h1>${l.title}</h1><p style="color:#666;margin:8px 0">${l.locality}, ${l.city} • Posted ${l.posted} • ${l.verified?"✓ Verified":""}</p>
  <p style="font-size:28px;font-weight:800">${fmt(l.price,l.mode)} <span style="font-size:14px;color:#666;font-weight:400">₹${psf(l).toLocaleString("en-IN")} / sq.ft</span></p>
  <div class="detail-grid"><div><b>Area</b><span>${l.area} sq.ft</span></div><div><b>Configuration</b><span>${l.bhk?l.bhk+" BHK":"Plot"}</span></div><div><b>Type</b><span>${l.type}</span></div><div><b>Furnishing</b><span>${l.furnishing}</span></div><div><b>Facing</b><span>${l.facing}</span></div><div><b>Floor</b><span>${l.floor} / ${l.totalFloors}</span></div><div><b>Age</b><span>${l.age} years</span></div><div><b>Parking</b><span>${l.parking}</span></div></div>
  <h3 style="margin:14px 0 8px">Amenities</h3><p>${l.amenities.map(a=>`<span class="badge grey" style="display:inline-block;margin:3px">${a}</span>`).join("")}</p>
  <h3 style="margin:16px 0 8px">About this property</h3><p style="line-height:1.8">${l.desc}</p>`;

  const sim = allList().filter(x => x.city === l.city && x.id !== l.id).slice(0,4);
  document.getElementById("similar").innerHTML = sim.map(s => `<div style="background:#F7F8FA;border-radius:10px;overflow:hidden"><img src="${s.images[0]}" style="width:100%;height:120px;object-fit:cover;cursor:pointer" onclick="location.href='property.html?id=${s.id}'"><div style="padding:12px"><b>${s.title}</b><p>${fmt(s.price,s.mode)}</p><a href="property.html?id=${s.id}">View →</a></div></div>`).join("");

  const favs = getFavs();
  if (favs.includes(l.id)) document.getElementById("favBtn").textContent = "❤️ Saved";
}

function toggleFavDetail(){
  let f = getFavs();
  f = f.includes(l.id) ? f.filter(x=>x!==l.id) : [...f, l.id];
  localStorage.setItem("nest:favs", JSON.stringify(f));
  document.getElementById("favBtn").textContent = f.includes(l.id) ? "❤️ Saved" : "🤍 Save This Property";
  toast(f.includes(l.id) ? "Saved ❤️" : "Removed");
}
function showPhone(){
  document.getElementById("ownerBox").textContent = "+91 98765 43210";
  document.getElementById("phoneBtn").textContent = "Number Revealed ✓";
}

// Show if you already contacted this property
function showEnquiryStatus(){
  const arr = JSON.parse(localStorage.getItem("nest:enq") || "[]");
  const mine = arr.filter(e => e.id === l.id);
  const el = document.getElementById("enqStatus");
  if (mine.length) {
    el.innerHTML = `✅ You already enquired for this property<br><small>Last sent: ${new Date(mine[mine.length-1].at).toLocaleString("en-IN")} • Status: <b>Sent — Waiting for owner</b></small>`;
    el.style.cssText = "background:#E8F5E9;color:#1B7A2E;padding:10px;border-radius:8px;line-height:1.5";
  } else {
    el.textContent = "You have not enquired for this property yet.";
  }
}
showEnquiryStatus();

// Enquiry Submit -> Formspree + LocalStorage
document.getElementById("enqForm").addEventListener("submit", async e => {
  e.preventDefault();
  const btn = document.getElementById("enqBtn");
  btn.textContent = "Sending..."; btn.disabled = true;

  const name = document.getElementById("enqName").value;
  const phone = document.getElementById("enqPhone").value;
  const email = document.getElementById("enqEmail").value;
  const interest = document.getElementById("enqType").value;
  const message = document.getElementById("enqMsgInput").value;

  // 1. Save locally - so YOU can see history in Saved page
  const arr = JSON.parse(localStorage.getItem("nest:enq") || "[]");
  const newEnq = { id: l.id, title: l.title, name, phone, email, type: interest, message, status: "Sent — Waiting for owner", at: new Date().toISOString() };
  arr.push(newEnq);
  localStorage.setItem("nest:enq", JSON.stringify(arr));

  // 2. Send to owner via YOUR Formspree - goes to your Formspree email inbox
  try {
    const formData = new FormData();
formData.append("name", name);
formData.append("phone", phone);
formData.append("email", email);
formData.append("interest", interest);
formData.append("message", message);
formData.append("property_title", l.title + " - " + l.locality + ", " + l.city);
formData.append("property_link", location.href);
formData.append("_subject", "New Enquiry: " + l.title);
formData.append("_gotcha", ""); // robot check - manushan na empty-a irukum

const res = await fetch(FORMSPREE_URL, {
  method: "POST",
  headers: { "Accept": "application/json" },
  body: formData
});
    if (!res.ok) throw new Error("Formspree failed");
    document.getElementById("enqMsg").innerHTML = `<div class="success">✅ Enquiry SENT to owner!<br>Property: <b>${l.title}</b><br>Sent at: ${new Date().toLocaleString("en-IN")}<br>Status: <b>Sent — Waiting for owner</b><br><a href="saved.html">View My Enquiries →</a></div>`;
  } catch(err) {
    document.getElementById("enqMsg").innerHTML = `<div class="success">✅ Saved locally, but Formspree email failed.<br>Check Formspree form is Active.<br>Property: <b>${l.title}</b></div>`;
  }
  btn.textContent = "Send Enquiry →"; btn.disabled = false;
  showEnquiryStatus();
  e.target.reset();
});

function calcEMI(){
  const P = +$("loan").value, r = +$("rate").value/1200, n = +$("years").value*12;
  const emi = P*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1);
  $("rateVal").textContent = $("rate").value+"%";
  $("yearsVal").textContent = $("years").value+" yrs";
  $("emiOut").textContent = `Monthly EMI: ₹${Math.round(emi).toLocaleString("en-IN")} • Total Interest: ₹${Math.round(emi*n-P).toLocaleString("en-IN")}`;
}
const $ = id => document.getElementById(id);
["loan","rate","years"].forEach(i => $(i).addEventListener("input", calcEMI));
calcEMI();