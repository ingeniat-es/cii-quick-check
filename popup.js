// CII quick-check: attained AER per MEPC.352(78) G1; reference lines per MEPC.353(78) G2 Table 1;
// rating vectors per MEPC.354(78) G4 Table 1 (already exp(d) multipliers); Z per MEPC.400(83).
// Fuel CO2 factors per EEDI guidelines (MEPC.364(79)), editable below.
const D={bulk:[.86,.94,1.06,1.18],gasHi:[.81,.91,1.12,1.44],gasLo:[.85,.95,1.06,1.25],tank:[.82,.93,1.08,1.28],box:[.83,.94,1.07,1.19],gen:[.83,.94,1.06,1.19],reef:[.78,.91,1.07,1.20],comb:[.87,.96,1.06,1.14],lngHi:[.89,.98,1.06,1.13],lngLo:[.78,.92,1.10,1.37]};
// band = [DWT from, DWT to, capacity for reference line (0 = entered DWT), a, c, vectors]
const TYPES={
 bulk:{n:"Bulk carrier",b:[[0,279000,0,4745,.622,D.bulk],[279000,Infinity,279000,4745,.622,D.bulk]]},
 gas:{n:"Gas carrier",b:[[0,65000,0,8104,.639,D.gasLo],[65000,Infinity,0,14405e7,2.071,D.gasHi]]},
 tank:{n:"Tanker",b:[[0,Infinity,0,5247,.610,D.tank]]},
 box:{n:"Container ship",b:[[0,Infinity,0,1984,.489,D.box]]},
 gen:{n:"General cargo ship",b:[[0,20000,0,588,.3885,D.gen],[20000,Infinity,0,31948,.792,D.gen]]},
 reef:{n:"Refrigerated cargo carrier",b:[[0,Infinity,0,4600,.557,D.reef]]},
 comb:{n:"Combination carrier",b:[[0,Infinity,0,5119,.622,D.comb]]},
 lng:{n:"LNG carrier",b:[[0,65000,65000,14779e10,2.673,D.lngLo],[65000,100000,0,14479e10,2.673,D.lngLo],[100000,Infinity,0,9.827,0,D.lngHi]]}};
const FUELS={"LFO (RMA–RMD)":3.151,"HFO (RME–RMK)":3.114,"MDO / MGO (DMX–DMB)":3.206,"LNG":2.750,"Methanol":1.375,"LPG (propane)":3.000,"LPG (butane)":3.030};
const Z={2023:5,2024:7,2025:9,2026:11,2027:13.625,2028:16.25,2029:18.875,2030:21.5};
const $=id=>document.getElementById(id),num=id=>+$(id).value||0,fmt=(n,d=0)=>isFinite(n)?n.toLocaleString("en-GB",{maximumFractionDigits:d}):"–";
const pick=(t,dwt)=>TYPES[t].b.find(b=>dwt>=b[0]&&dwt<b[1])||TYPES[t].b[TYPES[t].b.length-1];
const rate=(q,d)=>q<=d[0]+1e-9?"A":q<=d[1]+1e-9?"B":q<=d[2]+1e-9?"C":q<=d[3]+1e-9?"D":"E";

function run(t,y,dwt,nm,burn,cf){
 const b=pick(t,dwt),cap=b[2]||dwt,ref=b[3]*Math.pow(cap,-b[4]),req=ref*(1-Z[y]/100);
 const co2=burn*cf,work=dwt*nm,act=work>0?co2*1e6/work:0;
 const limits=b[5].map(x=>req*x),q=req?act/req:0;
 return {b,cap,ref,req,co2,work,act,limits,q,grade:work>0?rate(q,b[5]):"–",z:Z[y]};}

function calc(){
 const t=$("type").value,y=+$("year").value,dwt=num("dwt"),nm=num("nm"),burn=num("burn"),cf=num("cf");
 const r=run(t,y,dwt,nm,burn,cf);
 const cls=r.grade==="A"||r.grade==="B"?"ok":r.grade==="D"||r.grade==="E"?"bad":"";
 $("act").textContent=fmt(r.act,2);$("grade").innerHTML=r.grade==="–"?"–":`<span class="${cls}">${r.grade}</span>`;
 $("co2").textContent=fmt(r.co2,0)+" t";$("work").textContent=fmt(r.work/1e6,1)+" m dwt·nm";
 $("cap").textContent=fmt(r.cap)+" dwt";$("req").textContent=fmt(r.req,2);
 $("ref").textContent=fmt(r.ref,2);$("z").textContent=r.z+" %";
 $("ratio").innerHTML=r.work?`<span class="${r.grade==="A"||r.grade==="B"?"ok":r.grade==="E"?"bad":""}">${fmt(r.q*100,0)} %</span>`:"–";
 const names=["A","B","C","D","E"];
 $("bands").innerHTML="<tr><th>Rating</th><th>From</th><th>To</th><th>g CO₂ / dwt·nm</th></tr>"+names.map((g,i)=>{
  const lo=i?r.limits[i-1]:0,hi=i<4?r.limits[i]:Infinity;
  return `<tr><td>${g}</td><td>${i?fmt(lo,2):"0"}</td><td>${i<4?fmt(hi,2):"∞"}</td><td>${i<4?"≤ "+fmt(hi,2):"> "+fmt(r.limits[3],2)}</td></tr>`;}).join("");

 const I=[];
 if(r.work){
  const cBurn=r.limits[2]*r.work/(cf*1e6),aBurn=r.limits[0]*r.work/(cf*1e6);
  I.push(`Indicative <b>${r.grade}</b>: attained CII ${fmt(r.act,2)} vs required ${fmt(r.req,2)} g/(dwt·nm) (${fmt(r.q*100,0)} % of required).`);
  I.push(`At this distance, staying at or below the C boundary needs <b>${fmt(cBurn,0)} t</b> of fuel per year${burn>cBurn?` — about ${fmt(burn-cBurn,0)} t/yr less than entered`:` — about ${fmt(cBurn-burn,0)} t/yr of headroom`}. The A boundary is ${fmt(aBurn,0)} t/yr.`);
  const y2=+y+1;
  if(Z[y2]!=null){const req2=r.ref*(1-Z[y2]/100),q2=r.act/req2;
   I.push(`Unchanged operation in ${y2} (Z ${fmt(Z[y2],3)} %) would give ${fmt(q2*100,0)} % of required — the target tightens even if the ship does not.`);}
  else I.push(`Z factors are defined only to 2030 (ending at 21.5 %); later years need updated IMO guidance.`);
  I.push(`Rating D in three consecutive years or E in any one year triggers a corrective action plan in the ship's SEEMP (MARPOL Annex VI reg. 28.8).`);
  I.push(`Supply-based AER uses DWT as a proxy for cargo carried; actual cargo, weather, ice and G5 voyage adjustments can change the verified figure.`);
 } else I.push("Enter a positive DWT and annual distance to see the rating.");
 $("ins").innerHTML=I.map(x=>`<li>${x}</li>`).join("");

 $("target").innerHTML="<tr><th>Rating (upper limit)</th><th>CII boundary</th><th>Annual fuel (t)</th><th>vs entered</th></tr>"+names.slice(0,4).map((g,i)=>{
  const b=r.limits[i],f=b*r.work/(cf*1e6),delta=burn-f;
  return `<tr><td>${g}</td><td>${fmt(b,2)}</td><td>${fmt(f,0)}</td><td class="${delta>0?"bad":"ok"}">${delta>0?"+":"−"}${fmt(Math.abs(delta),0)} t</td></tr>`;}).join("");
 save();
 window._sum=`CII quick-check ${y} – ${TYPES[t].n}\nAttained ${fmt(r.act,2)} g/(dwt·nm); required ${fmt(r.req,2)}; rating ${r.grade}\nDWT ${fmt(dwt)}; distance ${fmt(nm)} nm; fuel ${fmt(burn)} t x CF ${cf}\nIndicative only – not verified IMO DCS data`;}

function render(){
 $("type").innerHTML=Object.keys(TYPES).map(k=>`<option value="${k}">${TYPES[k].n}</option>`).join("");
 $("year").innerHTML=Object.keys(Z).map(y=>`<option>${y}</option>`).join("");$("year").value="2026";
 $("fuel").innerHTML=Object.keys(FUELS).map(f=>`<option>${f}</option>`).join("");$("fuel").value="LFO (RMA–RMD)";}
const IDS=["type","year","fuel","cf","dwt","nm","burn"];
function save(){try{localStorage.setItem("cii1",JSON.stringify({v:Object.fromEntries(IDS.map(i=>[i,$(i).value]))}));}catch(e){}}
function load(){try{const s=JSON.parse(localStorage.getItem("cii1"));if(s)IDS.forEach(i=>{if(s.v[i]!=null)$(i).value=s.v[i]});}catch(e){}}

render();load();calc();
[...IDS].forEach(id=>$(id).addEventListener("input",calc));
$("fuel").addEventListener("input",()=>{$("cf").value=FUELS[$("fuel").value];calc();});
$("reset").onclick=()=>{$("type").value="bulk";$("year").value="2026";$("fuel").value="LFO (RMA–RMD)";$("cf").value=FUELS["LFO (RMA–RMD)"];$("dwt").value="82000";$("nm").value="55000";$("burn").value="5500";calc();};
$("copy").onclick=()=>{navigator.clipboard.writeText(window._sum||"");$("copy").textContent="Copied";setTimeout(()=>$("copy").textContent="Copy summary",1200);};

const R=[
["Attained CII (mass of CO₂ ÷ DWT·nm), DWT definition and AER","MEPC.352(78) – CII Guidelines G1","https://wwwcdn.imo.org/localresources/en/OurWork/Environment/Documents/Air%20pollution/MEPC.352(78).pdf"],
["Reference lines CII_ref = a × Capacity^(−c), Table 1","MEPC.353(78) – CII Reference Lines G2","https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/MEPCDocuments/MEPC.353(78).pdf"],
["Rating vectors exp(d1…d4), Table 1 (values already multipliers)","MEPC.354(78) – CII Rating Guidelines G4","https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/MEPCDocuments/MEPC.354(78).pdf"],
["Reduction factors Z: 5 % (2023) → 21.5 % (2030)","IMO – EEXI and CII FAQ (MEPC.400(83) amendments to G3, adopted April 2025)","https://www.imo.org/en/mediacentre/hottopics/pages/eexi-cii-faq.aspx"],
["Fuel mass-to-CO₂ conversion factors (CF)","MEPC.364(79) – 2022 EEDI Guidelines","https://wwwcdn.imo.org/localresources/en/OurWork/Environment/Documents/annex/RESOLUTION%20MEPC.364(79).pdf"],
["Correction factors and voyage adjustments (not modelled here)","MEPC.355(78) – CII Guidelines G5 (listed in UK MCA MGN 683)","https://www.gov.uk/government/publications/mgn-683-mf-imo-carbon-reduction-measures/mgn-683-mf-imo-carbon-reduction-measures"],["Supply-based transport work (capacity × total distance incl. not under way), adopted 1 May 2026","MEPC.412(84) – amendments to G1","https://wwwcdn.imo.org/localresources/en/KnowledgeCentre/IndexofIMOResolutions/MEPCDocuments/MEPC.412(84).pdf"]];
$("refs").innerHTML=`<p><b>Method.</b> Attained = (annual fuel t × CF × 10⁶ g/t) ÷ (DWT × annual nm). Reference line = a × Capacity^(−c) with the G2 size bands (e.g. bulk carrier capacity capped at 279,000 DWT). Required = reference × (1 − Z/100). The G4 vectors are already exponential multipliers: A ≤ d1×required, B ≤ d2×required, C ≤ d3×required, D ≤ d4×required, else E.</p>`+
`<p><b>Not modelled.</b> G5 correction factors/voyage adjustments; verified IMO DCS figures prevail. Ro-ro and cruise ships use GT-based capacity and are outside this DWT check. Phase 2 of the IMO CII review (metric, idle time, correction factors) is ongoing and may change these rules. For LNG carriers under 65,000 DWT the IMO text gives a = 14779E10 with capacity fixed at 65,000; some secondary sources print 14479E10.</p><ol>`+
R.map(([c,t,u])=>`<li>${c}: <a href="${u}" target="_blank" rel="noopener">${t}</a></li>`).join("")+"</ol>";
calc();
