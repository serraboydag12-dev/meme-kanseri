const menuToggle = document.querySelector("#menuToggle");
const mainNav = document.querySelector("#mainNav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

const progressRange = document.querySelector("#progressRange");
const progressValue = document.querySelector("#progressValue");
const assay = document.querySelector("#assay");
const simulationNote = document.querySelector("#simulationNote");
const resetSimulation = document.querySelector("#resetSimulation");

function updateSimulation() {
  if (!progressRange || !assay || !progressValue) return;

  const progress = Number(progressRange.value);
  const gapWidth = 48 * (1 - progress / 100);
  const halfField = (100 - gapWidth) / 2;

  assay.querySelector(".left-field").style.width = halfField + "%";
  assay.querySelector(".right-field").style.width = halfField + "%";
  assay.querySelector(".gap-zone").style.width = gapWidth + "%";
  progressValue.value = progress + "%";
  progressValue.textContent = progress + "%";

  if (simulationNote) {
    if (progress === 0) {
      simulationNote.textContent = "Başlangıç: Hücre tabakaları arasında belirgin bir boşluk bulunuyor.";
    } else if (progress < 35) {
      simulationNote.textContent = "İlk aşama: Hücre kenarları boşluğa doğru ilerlemeye başlıyor.";
    } else if (progress < 75) {
      simulationNote.textContent = "Orta aşama: Modelde hücrelerin kapladığı alan artıyor; boşluk daralıyor.";
    } else if (progress < 100) {
      simulationNote.textContent = "İleri aşama: Simülasyondaki boşluk büyük ölçüde daralmış durumda.";
    } else {
      simulationNote.textContent = "Model sonucu: Görselleştirmedeki boşluk kapanmış durumda. Bu, gerçek deney sonucu veya biyolojik ölçüm değildir.";
    }
  }
}

if (progressRange) {
  progressRange.addEventListener("input", updateSimulation);
  updateSimulation();
}

if (resetSimulation && progressRange) {
  resetSimulation.addEventListener("click", () => {
    progressRange.value = "0";
    updateSimulation();
  });
}

const year = document.querySelector("#currentYear");
if (year) year.textContent = new Date().getFullYear();
const quizOptions = document.querySelectorAll(".quiz-option");
const quizFeedback = document.querySelector("#quizFeedback");
const quizReset = document.querySelector("#quizReset");
quizOptions.forEach((option) => {
  option.addEventListener("click", () => {
    quizOptions.forEach((item) => item.classList.remove("correct", "incorrect"));
    const correct = option.dataset.correct === "true";
    option.classList.add(correct ? "correct" : "incorrect");
    if (quizFeedback) {
      quizFeedback.textContent = correct
        ? "Doğru! Yeni bir kitle farklı nedenlerden kaynaklanabilir; nedeninin anlaşılması için sağlık profesyonelinin değerlendirmesi gerekir."
        : "Bu seçenek doğru değil. Belirtiler tek başına tanı koydurmaz; yeni bir değişiklik sağlık profesyonelince değerlendirilmelidir.";
    }
  });
});
if (quizReset) {
  quizReset.addEventListener("click", () => {
    quizOptions.forEach((item) => item.classList.remove("correct", "incorrect"));
    if (quizFeedback) quizFeedback.textContent = "Bir seçeneğe tıkla; açıklaması burada görünecek.";
  });
}


// Dört ek etkileşimli eğitim modeli — tüm sayılar varsayımsaldır.
const byId = (id) => document.getElementById(id);
function bindRange(id, outputId, formatter, callback) {
  const input = byId(id), output = byId(outputId);
  if (!input) return;
  const update = () => {
    const value = Number(input.value);
    if (output) output.textContent = formatter(value);
    if (callback) callback(value);
  };
  input.addEventListener("input", update);
  update();
}
function updateGrowth() {
  const rate = Number(byId("growthRate")?.value ?? 1.5);
  const time = Number(byId("growthTime")?.value ?? 6);
  const rateOut = byId("growthRateValue");
  const timeOut = byId("growthTimeValue");
  if (rateOut) rateOut.textContent = rate.toFixed(1);
  if (timeOut) timeOut.textContent = String(time);
  const values = Array.from({length:7}, (_,i) => 100 * Math.exp(rate * (i*time/6) / 10));
  const result = byId("growthResult");
  if (result) result.textContent = Math.round(values[6]).toLocaleString("tr-TR") + " model birimi";
  const bars = byId("growthChart")?.querySelector(".chart-bars");
  if (bars) {
    const max = Math.max(...values);
    bars.innerHTML = values.map(v => '<i style="height:' + Math.max(3, v/max*100) + '%" title="' + Math.round(v) + ' model birimi"></i>').join("");
  }
  const explain = byId("growthExplain");
  if (explain) explain.textContent = "Varsayımsal üstel model: parametre yükseldikçe eğri daha hızlı artar. Bu, gerçek tümör büyüme tahmini değildir.";
}
["growthRate","growthTime"].forEach(id => byId(id)?.addEventListener("input", updateGrowth));
updateGrowth();

bindRange("viabilityValue","viabilityValueLabel",v=>v+"%",v=>{
  const meter=byId("viabilityMeter"), result=byId("viabilityResult"), explain=byId("viabilityExplain");
  if(meter) meter.style.width=Math.min(100,v/120*100)+"%";
  if(result) result.textContent="%"+v;
  if(explain) explain.textContent = v < 50
    ? "Varsayımsal canlılık düşük gösteriliyor. Bu durumda göçteki azalma, hücre kaybıyla ilişkili olabilir; tek başına seçici göç etkisi denemez."
    : v <= 100
      ? "Varsayımsal canlılık kontrol değerine yakın veya altında. Göç verisiyle birlikte yorumlanmalı; bu sayı gerçek ölçüm değildir."
      : "Kontrolün üzerinde bir varsayımsal sinyal. Ölçüm yöntemi, deney tekrarı ve kontrol grubu olmadan biyolojik sonuç çıkarılamaz.";
});

bindRange("emtRange","emtValue",v=>v+" / 100",v=>{
  const marker=byId("emtMarker"), result=byId("emtResult");
  if(marker) marker.style.left=v+"%";
  if(result) result.textContent=v<30?"Epitel benzeri özellikler":v>70?"Mezenkimal benzeri özellikler":"Ara / karma özellikler";
});

function updateComparison(){
  const a=Number(byId("conditionA")?.value ?? 40), b=Number(byId("conditionB")?.value ?? 65);
  for(const [key,value] of [["A",a],["B",b]]){
    const out=byId("condition"+key+"Value"), bar=byId("condition"+key+"Bar"), result=byId("condition"+key+"Result");
    if(out) out.textContent=String(value);
    if(bar) bar.style.width=value+"%";
    if(result) result.textContent=String(value);
  }
  const explain=byId("compareExplain");
  if(explain) explain.textContent = a===b
    ? "İki varsayımsal koşul eşit görünüyor. Gerçek deneylerde farkın anlamlı olup olmadığı tekrarlar ve istatistiksel analizle değerlendirilir."
    : "Modelde koşul "+(a>b?"A":"B")+" daha yüksek bir parametreye sahip. Bu yalnızca sayı karşılaştırmasıdır; bileşik etkinliği veya deneysel sonuç değildir.";
}
["conditionA","conditionB"].forEach(id=>byId(id)?.addEventListener("input",updateComparison));
updateComparison();


// Doğal bileşik keşif modeli: değerler yalnızca temsili eğitim senaryolarıdır.
const compoundSelect = byId("compoundSelect");
const compoundIndex = byId("compoundIndex");
const compoundIndexValue = byId("compoundIndexValue");
const compoundFact = byId("compoundFact");
const compoundModelTitle = byId("compoundModelTitle");
const compoundModelValue = byId("compoundModelValue");
const compoundMeterFill = byId("compoundMeterFill");
const compoundInterpretation = byId("compoundInterpretation");
const migrationGap = byId("migrationGap");
const migrationCells = byId("migrationCells");
const compoundInfo = {
  cyanidin: {name:"Siyanidin-3-glukozit",source:"Antosiyanin grubunda yer alan bir bitki pigmentidir. 2020 tarihli bir hücre kültürü çalışması, MDA-MB-231 ve MDA-MB-468 hücrelerinde EMT, göç ve invazyonu inceledi. Bu, insanlarda tedavi etkisi göstermez.",url:"https://pubmed.ncbi.nlm.nih.gov/33240028/"},
  ellagic: {name:"Ellajik asit",source:"Nar ve bazı meyvelerde bulunan bir polifenoldür. 2015 çalışması, meme kanseri hücrelerinde ellajik asidi PI3K inhibitörüyle birlikte inceledi; sonuç tek başına ellajik asidin etkisi olarak sunulmamalıdır.",url:"https://pubmed.ncbi.nlm.nih.gov/25941816/"},
  curcumin: {name:"Kurkumin",source:"Zerdeçalda bulunan sarı renkli polifenolik bileşiktir. 2014 araştırması meme kanseri kök hücre modelinde göç ve hücre yapışması gibi süreçleri inceledi.",url:"https://pubmed.ncbi.nlm.nih.gov/25315241/"},
  quercetin: {name:"Kuersetin",source:"Soğan, elma ve farklı bitkilerde bulunan bir flavonoiddir. 2021 araştırması üçlü negatif meme kanseri hücrelerinde hücre yapışması ve göçüyle ilişkili mekanizmaları inceledi.",url:"https://pubmed.ncbi.nlm.nih.gov/34278888/"},
  naringenin: {name:"Naringenin",source:"Turunçgillerde bulunan bir flavonoiddir. 2015 çalışmasında MDA-MB-231 hücrelerinde göç ve invazyon deneyleri incelendi.",url:"https://pubmed.ncbi.nlm.nih.gov/26226761/"}
};
function updateCompoundModel(){
  if(!compoundSelect || !compoundIndex) return;
  const value=Number(compoundIndex.value);
  const option=compoundSelect.selectedOptions[0];
  const name=option.dataset.customName || compoundInfo[compoundSelect.value]?.name || option.textContent;
  if(compoundIndexValue) compoundIndexValue.textContent=value+" / 100";
  if(compoundModelTitle) compoundModelTitle.textContent=name+" senaryosu";
  if(compoundModelValue) compoundModelValue.textContent=value+" / 100";
  if(compoundMeterFill) compoundMeterFill.style.width=value+"%";
  if(migrationGap) migrationGap.style.width=(8+value*.28)+"%";
  if(migrationCells) migrationCells.style.clipPath="inset(0 "+(50-value*.35)+"% 0 0)";
  if(compoundInterpretation) compoundInterpretation.textContent="Model göstergesi "+value+"/100 olarak ayarlandı. Bu sayı gerçek hücre göçü ölçümü, makale sonucu veya bileşiğin kanıtlanmış etkisi değildir.";
}
if(compoundSelect && compoundIndex){
  compoundSelect.addEventListener("change",()=>{
    const opt=compoundSelect.selectedOptions[0];
    compoundIndex.value=opt.dataset.index || 50;
    const info=compoundInfo[compoundSelect.value];
    if(compoundFact){
      if(info) compoundFact.innerHTML="<strong>"+info.name+"</strong><p>"+info.source+"</p><a href='"+info.url+"' target='_blank' rel='noopener noreferrer'>PubMed'de araştırmaları ara ↗</a>";
      else compoundFact.innerHTML="<strong>"+(opt.dataset.customName || opt.textContent)+"</strong><p>Bu adı sen ekledin. Bu bileşiğin meme kanseri hücre göçü üzerindeki etkisi burada doğrulanmış değildir.</p>";
    }
    updateCompoundModel();
  });
  compoundIndex.addEventListener("input",updateCompoundModel);
  updateCompoundModel();
}
const addCompoundButton=byId("addCompound");
if(addCompoundButton){
  addCompoundButton.addEventListener("click",()=>{
    const input=byId("customCompound"), note=byId("customCompoundNote");
    const name=input?.value.trim();
    if(!name){if(note) note.textContent="Önce eklemek istediğin bileşiğin adını yaz.";return;}
    const exists=Array.from(compoundSelect.options).some(o=>o.textContent.toLocaleLowerCase("tr-TR")===name.toLocaleLowerCase("tr-TR"));
    if(exists){if(note) note.textContent="Bu ad listede zaten var.";return;}
    const option=document.createElement("option");
    option.value="custom-"+Date.now();
    option.textContent=name;
    option.dataset.customName=name;
    option.dataset.index="50";
    compoundSelect.add(option);
    compoundSelect.value=option.value;
    compoundIndex.value="50";
    if(input) input.value="";
    if(note) note.textContent="“"+name+"” listeye eklendi. Bu özel ekleme yalnızca bu sayfa açıkken kalır; bilimsel doğrulama anlamına gelmez.";
    compoundSelect.dispatchEvent(new Event("change"));
  });
}

/* Görsel doğal bileşik seçimi ve temsili Petri kabı modeli. */
const petriInfo={
 cyanidin:{name:"Siyanidin-3-glukozit",food:"Karadut",desc:"2020 tarihli hücre kültürü araştırması, MDA-MB-231 ve MDA-MB-468 hücrelerinde EMT, göç ve invazyon süreçlerini inceledi.",url:"https://pubmed.ncbi.nlm.nih.gov/33240028/"},
 ellagic:{name:"Ellajik asit",food:"Nar",desc:"2015 tarihli çalışma ellajik asidi PI3K inhibitörüyle birlikte değerlendirdi. Bulgular yalnızca ellajik asidin tek başına etkisi olarak yorumlanamaz.",url:"https://pubmed.ncbi.nlm.nih.gov/25941816/"},
 curcumin:{name:"Kurkumin",food:"Zerdeçal",desc:"2014 tarihli araştırma meme kanseri kök hücre modelinde göç ve hücre yapışması gibi süreçleri inceledi.",url:"https://pubmed.ncbi.nlm.nih.gov/25315241/"},
 quercetin:{name:"Kuersetin",food:"Soğan / elma",desc:"2021 tarihli araştırma üçlü negatif meme kanseri hücrelerinde hücre yapışması ve göçüyle ilişkili mekanizmaları inceledi.",url:"https://pubmed.ncbi.nlm.nih.gov/34278888/"},
 naringenin:{name:"Naringenin",food:"Turunçgil",desc:"2015 tarihli hücre çalışmasında MDA-MB-231 hücrelerinde göç ve invazyon süreçleri incelendi.",url:"https://pubmed.ncbi.nlm.nih.gov/26226761/"}
};
const petriTiles=document.querySelectorAll(".compound-tile");
const petriAdd=byId("addToPetri"),petriTime=byId("petriTime");
const petriTimeValue=byId("petriTimeValue"),petriDrops=byId("petriDrops");
const petriLiquid=byId("petriLiquid"),petriAdded=byId("petriAdded");
const petriResult=byId("petriResult"),petriCells=byId("petriCells");
const selectedCompound=byId("selectedCompound"),petriEvidence=byId("petriEvidence");
let selectedPetriCompound="curcumin";
let addedPetriCompounds=[];
function selectPetriCompound(key){
 const info=petriInfo[key];if(!info)return;
 selectedPetriCompound=key;
 petriTiles.forEach(tile=>{const active=tile.dataset.compound===key;tile.classList.toggle("active",active);tile.setAttribute("aria-pressed",String(active));});
 if(selectedCompound)selectedCompound.innerHTML="<strong>"+info.name+"</strong><span>"+info.food+" kaynağıyla ilişkilendirilen bileşik.</span>";
 if(petriEvidence)petriEvidence.innerHTML="<strong>Makale notu • "+info.name+"</strong><p>"+info.desc+" Bu, insanlarda tedavi etkisi göstermez.</p><a href='"+info.url+"' target='_blank' rel='noopener noreferrer'>İlgili PubMed kaydını incele ↗</a>";
}
petriTiles.forEach(tile=>tile.addEventListener("click",()=>selectPetriCompound(tile.dataset.compound)));
function renderPetriDrops(){
 if(!petriDrops)return;
 petriDrops.innerHTML=addedPetriCompounds.map((key,index)=>"<span class='petri-drop' title='"+petriInfo[key].name+"' style='left:"+(25+(index%3)*22)+"%;top:"+(25+Math.floor(index/3)*22)+"%;background:"+["#d49a43","#bd5c68","#4d789c","#6b9a77","#cf874c"][index%5]+"'></span>").join("");
 if(petriAdded)petriAdded.textContent=addedPetriCompounds.length?addedPetriCompounds.map(k=>petriInfo[k].name).join(" • ")+" kaba eklendi (şematik gösterim).":"Henüz kaba bileşik eklenmedi.";
 if(petriLiquid)petriLiquid.style.opacity=addedPetriCompounds.length?".8":"0";
}
function updatePetriTime(){
 if(!petriTime)return;
 const t=Number(petriTime.value);
 const progress=t/24;
 if(petriTimeValue)petriTimeValue.textContent=t+" saat";
 if(petriCells){
   petriCells.style.transform="scale("+(1+progress*.16)+")";
   petriCells.style.filter="hue-rotate("+(progress*34)+"deg) saturate("+(1+progress*.55)+")";
 }
 if(petriLiquid){
   petriLiquid.style.opacity=addedPetriCompounds.length?String(.18+progress*.62):"0";
   petriLiquid.style.filter="hue-rotate("+(progress*95)+"deg)";
 }
 const dish=byId("petriDish");
 if(dish){
   dish.style.setProperty("--time-progress",String(progress));
   dish.dataset.timeStage=t<6?"başlangıç":t<12?"erken":t<18?"orta":"ileri";
 }
 if(petriResult)petriResult.textContent=addedPetriCompounds.length
  ?"Model zaman çizelgesi: "+t+" saat. Renk yoğunluğu ve temsili hücre görünümü aşamalı değişir. Bu görsel değişim ölçülmüş hücre göçü, canlılık verisi veya bileşik etkinliği değildir."
  :"Önce bir bileşik seçip kaba ekle. Bileşik eklendikten sonra zaman çizelgesi temsili renk ve görünüm değişimini gösterir; gerçek deney verisi değildir.";
}
petriAdd?.addEventListener("click",()=>{
 if(!addedPetriCompounds.includes(selectedPetriCompound))addedPetriCompounds.push(selectedPetriCompound);
 renderPetriDrops();updatePetriTime();
});
petriTime?.addEventListener("input",updatePetriTime);
byId("resetPetri")?.addEventListener("click",()=>{
 addedPetriCompounds=[];if(petriTime)petriTime.value="0";renderPetriDrops();updatePetriTime();
});
selectPetriCompound(selectedPetriCompound);renderPetriDrops();updatePetriTime();

/* Farklı öğrenme etkinlikleri: evre seçimi, kanıt düzeyi ve grafik okuma. */
const phaseInfo={
 g1:["G1","G1: Hücre büyür, normal işlevlerini sürdürür ve DNA eşlenmesine hazırlanır."],
 s:["S","S: Hücrenin DNA'sı eşlenir."],
 g2:["G2","G2: Hücre büyümeyi sürdürür ve bölünme öncesi hazırlıklarını tamamlar."],
 m:["M","M: Mitoz ve sitokinez süreçleriyle hücre bölünmesi gerçekleşir."]
};
document.querySelectorAll(".cycle-step").forEach(btn=>btn.addEventListener("click",()=>{
 document.querySelectorAll(".cycle-step").forEach(b=>b.classList.toggle("active",b===btn));
 const info=phaseInfo[btn.dataset.phase];
 if(byId("cycleVisual"))byId("cycleVisual").innerHTML="<span>"+info[0]+"</span>";
 if(byId("cycleExplain"))byId("cycleExplain").textContent=info[1];
}));
const evidenceInfo={
 cell:"Hücre kültürü, hücrelerin laboratuvar koşullarındaki yanıtlarını gösterebilir; insanlarda güvenlilik veya tedavi etkisini tek başına kanıtlamaz.",
 animal:"Hayvan modeli canlı organizmadaki bazı süreçleri incelemeye yardımcı olur; sonuçlar doğrudan insanlara aktarılamaz.",
 human:"İnsan araştırmaları güvenlilik ve olası etkiyi inceler. Araştırmanın tasarımı, aşaması ve sonuçları birlikte değerlendirilmelidir."
};
document.querySelectorAll(".evidence-option").forEach(btn=>btn.addEventListener("click",()=>{
 if(byId("evidenceExplain"))byId("evidenceExplain").textContent=evidenceInfo[btn.dataset.evidence];
}));
byId("graphQuestion")?.addEventListener("change",e=>{
 if(byId("graphFeedback"))byId("graphFeedback").textContent=e.target.value==="control"
 ?"Doğru. Örnek grafikte en yüksek değer 80 ile kontrol grubunda. Bu sayılar gerçek deney verisi değildir."
 :e.target.value?"Tekrar incele: en uzun çubuk 80 değerindeki kontrol grubudur.":"Yanıtını seç.";
});

/* Yeni mini laboratuvar etkinlikleri: birbirinden farklı etkileşim türleri. */
const partInfo={
 nucleus:["Çekirdek","Hücrenin DNA'sının büyük bölümü çekirdekte bulunur; gen etkinliğinin düzenlenmesinde önemli rol oynar."],
 membrane:["Hücre zarı","Hücreyi çevreler ve madde alışverişini seçici biçimde düzenler."],
 mitochondria:["Mitokondri","Hücrenin enerji dönüşümünde görev alan yapılardan biridir."]
};
document.querySelectorAll("[data-part]").forEach(btn=>btn.addEventListener("click",()=>{
 const item=partInfo[btn.dataset.part];
 document.querySelectorAll("[data-part]").forEach(b=>b.classList.toggle("active",b===btn));
 if(byId("cellPartVisual"))byId("cellPartVisual").innerHTML="<span>"+item[0]+"</span>";
 if(byId("cellPartExplain"))byId("cellPartExplain").textContent=item[1];
}));
document.querySelectorAll("[data-design]").forEach(btn=>btn.addEventListener("click",()=>{
 const good=btn.dataset.design==="two";
 if(byId("designExplain"))byId("designExplain").textContent=good
 ? "Doğru. Tek değişkeni değiştirip diğer koşulları sabit tutmak, gözlenen farkı yorumlamayı kolaylaştırır."
 : "Bu yaklaşımda farkın hangi değişkenden kaynaklandığını anlamak zorlaşır. Tek değişkeni değiştirmek daha adil bir karşılaştırma sağlar.";
}));
document.querySelectorAll("[data-direction]").forEach(btn=>btn.addEventListener("click",()=>{
 const positions={left:"12%",center:"50%",right:"88%"};
 const labels={left:"sol",center:"merkez",right:"sağ"};
 if(byId("directionCell"))byId("directionCell").style.left=positions[btn.dataset.direction];
 if(byId("directionExplain"))byId("directionExplain").textContent="Şematik hücre göstergesi "+labels[btn.dataset.direction]+" konumuna taşındı. Bu animasyon gerçek hücre göçü ölçümü değildir.";
}));
document.querySelectorAll("[data-inference]").forEach(btn=>btn.addEventListener("click",()=>{
 if(byId("inferenceExplain"))byId("inferenceExplain").textContent=btn.dataset.inference==="no"
 ? "Doğru. Hücre kültürü bulguları başlangıç düzeyinde bilgi sağlar; insanlarda güvenlilik veya tedavi etkisini tek başına göstermez."
 : "Bu çıkarım fazla güçlü olur. Hücre kültürü sonucu doğrudan insanlara genellenemez.";
}));

document.querySelectorAll("[data-control-answer]").forEach(btn=>btn.addEventListener("click",()=>{
 if(byId("controlAnswerExplain"))byId("controlAnswerExplain").textContent=btn.dataset.controlAnswer==="control"
 ? "Doğru. Kontrol grubu, diğer koşullarla karşılaştırma yapabilmek için temel referansı sağlar."
 : "Tek başına uygulama grubu karşılaştırma için yeterli değildir; temel koşulu gösteren bir kontrol grubu gerekir.";
}));
document.querySelectorAll("[data-repeat-answer]").forEach(btn=>btn.addEventListener("click",()=>{
 if(byId("repeatAnswerExplain"))byId("repeatAnswerExplain").textContent=btn.dataset.repeatAnswer==="no"
 ? "Doğru. Tekrarlar, ölçümlerin ne kadar değiştiğini görmeye ve sonucun güvenilirliğini değerlendirmeye yardımcı olur."
 : "Tek bir ölçüm belirsizliği göstermez. Tekrarlar ve ölçümlerdeki değişkenlik değerlendirilmelidir.";
}));
