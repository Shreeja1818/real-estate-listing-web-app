document.getElementById("addForm").addEventListener("submit", e => {
  e.preventDefault();
  const btn = document.getElementById("publishBtn");
  btn.textContent = "Publishing..."; btn.disabled = true;

  const { mode, type } = window.getSel();
  const imgs = IMGS[type].map(id => `https://images.unsplash.com/${id}?w=900&q=80&auto=format&fit=crop`);

  const l = {
    id: "MY" + Date.now(),
    title: document.getElementById("t").value,
    locality: document.getElementById("loc").value,
    city: document.getElementById("city").value,
    mode, type,
    bhk: +document.getElementById("bhk").value,
    area: +document.getElementById("area").value,
    price: +document.getElementById("price").value,
    floor: 2, totalFloors: 5, facing: "East", age: 1,
    furnishing: document.getElementById("furn").value,
    parking: 1, amenities: ["Lift","Parking","Power Backup"],
    images: imgs, ownerType: "Owner", verified: false,
    posted: "2026-12-29",
    desc: document.getElementById("desc").value || "Your listing added by you."
  };

  const my = getMy();
  my.unshift(l);
  localStorage.setItem("nest:my", JSON.stringify(my));
  document.getElementById("addMsg").innerHTML = `<div class="success">✅ Listing published! Redirecting to home...</div>`;
  setTimeout(() => location.href = "index.html", 1200);
});