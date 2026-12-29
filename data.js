// 20 DIFFERENT images - no repeats
const IMGS={
 apartment:["photo-1522708323590-d24dbb6b0267","photo-1502672260266-1c1ef2d93688","photo-1560448204-e02f11c3d0e2","photo-1493809842364-78817add7ffb","photo-1484154218962-a197022b5858"],
 villa:["photo-1613490493576-7fde63acd811","photo-1600596542815-ffad4c1539a9","photo-1600585154340-be6161a56a0c","photo-1600607687939-ce8a6c25118c","photo-1512917774080-9991f1c4c750"],
 plot:["photo-1500382017468-9049fed747ef","photo-1449844908441-8829872d2607","photo-1564013799919-ab600027ffc6","photo-1570129477492-45c003edd2be","photo-1580587771525-78b9dba3b914"],
 pg:["photo-1555854877-bab0e564b8d5","photo-1595526114035-0d45ed16cfbf","photo-1598928506311-c55ded91a20c","photo-1560185007-cde436f6a4d0","photo-1560185893-a55cbc8c57e8"]
};
const CITIES={Coimbatore:["RS Puram","Saibaba Colony","Peelamedu","Gandhipuram","Race Course","Avinashi Road","Kalapatti","Saravanampatti"],Chennai:["Anna Nagar","Vadapalani","Velachery","OMR","Adyar"],Bengaluru:["HSR Layout","Whitefield","Koramangala","Bellandur"],Pune:["Kothrud","Baner","Wakad","Hinjewadi"],Kochi:["Edapally","Kakkanad","Marine Drive"]};
let listings=[], seq=1;
Object.entries(CITIES).forEach(([city,locs])=>{ locs.forEach(loc=>{
 for(let k=0;k<5;k++){
  const type=["apartment","villa","plot","pg"][k%4];
  const bhk=type==="plot"?0:[1,2,2,3,3][k];
  const area=type==="plot"?1300+k*250:600+k*220;
  const mode=k%2?"sale":"rent";
  const price=mode==="sale"?3800000+k*1400000+seq*12000:9000+k*4500+seq*150;
  const imgs=IMGS[type].map(id=>`https://images.unsplash.com/${id}?w=900&q=80&auto=format&fit=crop`);
  listings.push({id:"P"+String(seq).padStart(3,"0"),
   title:`${bhk?bhk+" BHK ":""}${type==="apartment"?"Apartment":type==="villa"?"Independent Villa":type==="plot"?"Residential Plot":"PG Room"} in ${loc}`,
   city,locality:loc,mode,type,bhk,area,price,floor:1+k,totalFloors:6,facing:["East","West","North","South"][k%4],age:k+1,
   furnishing:["Furnished","Semi-Furnished","Unfurnished"][k%3],parking:k%3,
   amenities:["Lift","Parking","Power Backup","Gym","Swimming Pool"].slice(0,2+k),
   images:imgs,ownerType:k%3===0?"Owner":"Agent",verified:k%3!==1,posted:`2026-12-${20+(seq%8)}`,
   desc:`Well-ventilated ${bhk?bhk+" BHK ":""}property in prime ${loc}, ${city}. Near schools, hospitals, bus stop & main road. Ready to move.`});
  seq++; } }); });
function getMy(){return JSON.parse(localStorage.getItem("nest:my")||"[]");}
function getFavs(){return JSON.parse(localStorage.getItem("nest:favs")||"[]");}
function getCompare(){return JSON.parse(localStorage.getItem("nest:compare")||"[]");}
function allList(){return [...getMy(),...listings];}
function fmt(p,m){if(m==="rent")return "₹"+p.toLocaleString("en-IN")+"/month"; if(p>=1e7)return "₹"+(p/1e7).toFixed(2)+" Cr"; return "₹"+(p/1e5).toFixed(1)+" L";}
function psf(l){return Math.round(l.price/l.area);}
function toast(msg){const t=document.createElement("div");t.className="toast";t.textContent=msg;document.body.appendChild(t);setTimeout(()=>t.remove(),2500);}