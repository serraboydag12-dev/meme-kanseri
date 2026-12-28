(() => {
 const sources=[
  {title:"MCF-7 floresan hücre görüntüsü",url:"https://upload.wikimedia.org/wikipedia/commons/b/b4/MCF7s.jpg",credit:"Ian P. Newton ve Paul L. Appleton, MCF7s.jpg, Wikimedia Commons. CC BY-SA 4.0.",license:"https://creativecommons.org/licenses/by-sa/4.0/",labels:["Sol üst alan","Sağ üst alan","Sol alt alan","Sağ alt alan"],task:"Gerçek MCF-7 floresan mikroskop görüntüsünde çekirdekleri işaretle. Kırmızı sinyal çekirdekleri, yeşil sinyal F-aktin yapısını gösterir.",measure:"İşaretlenen çekirdek sayısı ve görüntünün dört bölgesindeki dağılım."},
  {title:"MCF-7 hücre görüntüleri",url:"https://pubs.rsc.org/image/article/2019/RA/c9ra03130h/c9ra03130h-f4_hi-res.gif",credit:"Jhi Biau Foo ve arkadaşları, RSC Advances (2019), DOI: 10.1039/C9RA03130H. CC BY-NC 3.0.",license:"https://creativecommons.org/licenses/by-nc/3.0/",labels:["Görüntü alanı A","Görüntü alanı B","Görüntü alanı C"],task:"Yayımlanmış MCF-7 görüntü figüründeki seçtiğin alanlarda hücreleri işaretle. Aynı sayım kuralını bütün alanlarda kullan.",measure:"Alanlara göre işaretlenen hücre sayısı ve alanlar arası dağılım."},
  {title:"MCF-7 koloni oluşumu — yayımlanmış figür",url:"https://cdn.ncbi.nlm.nih.gov/pmc/blobs/ac1f/4619597/934f8cc8a22f/pone.0141370.g010.jpg",credit:"PLOS ONE makalesi, DOI: 10.1371/journal.pone.0141370, Figure 10. CC BY 4.0.",license:"https://creativecommons.org/licenses/by/4.0/",labels:["MCF-7 kontrol","MCF-7 + Quercetin","Twist/MCF-7 kontrol","Twist/MCF-7 + Quercetin"],task:"Yayımlanmış koloni deneyi figüründeki her koşul için görünür kolonileri işaretle. İşaretlemeyi petri görüntülerinde yap; grafiği sayma.",measure:"Koşul başına elle işaretlenen koloni sayısı ve gruplar arası fark."}
 ];
 let modal=null,image=null,canvas=null,ctx=null,groupSelect=null,marks=[],active=null,finishCallback=null;
 const colors=["#ffca62","#62d8c5","#8ab7ff","#ff8f9c"];
 function ensureUI(){
  if(modal)return;
  const style=document.createElement("style");
  style.textContent="#b201ImageLab{position:fixed;inset:0;z-index:80;background:rgba(9,22,27,.86);backdrop-filter:blur(8px);display:none;align-items:center;justify-content:center;padding:16px;color:#20343a;font-family:Inter,system-ui,sans-serif}#b201ImageLab.open{display:flex}#b201ImageLab .b201-sheet{width:min(1380px,98vw);height:min(920px,96vh);background:#f5f8f6;border-radius:18px;overflow:hidden;display:grid;grid-template-columns:minmax(0,1.55fr) minmax(300px,.7fr);box-shadow:0 25px 90px #0008}#b201ImageLab .b201-view{background:#101b20;display:flex;flex-direction:column;min-width:0;min-height:0;padding:14px;gap:9px}#b201ImageLab .b201-viewhead{color:#dbe8e2;font-size:12px;font-weight:800;letter-spacing:.08em;display:flex;justify-content:space-between;gap:10px}#b201ImageLab .b201-imagewrap{position:relative;display:flex;align-items:center;justify-content:center;flex:1;min-height:0;overflow:auto;background:#071014;border:1px solid #42545a;border-radius:10px}#b201ImageLab .b201-imagewrap img{display:block;max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain}#b201ImageLab .b201-imagewrap canvas{position:absolute;pointer-events:auto;cursor:crosshair}#b201ImageLab .b201-credit{font-size:10px;color:#bdcbc5;line-height:1.45}#b201ImageLab .b201-info{padding:22px;overflow:auto}#b201ImageLab h2{font-size:22px;line-height:1.2;margin:6px 0 10px;color:#203b43}#b201ImageLab p{font-size:12px;line-height:1.65;color:#53666b}#b201ImageLab .b201-tag{font-size:9px;letter-spacing:.14em;font-weight:900;color:#8b7659}#b201ImageLab .b201-count{background:#e8efeb;border:1px solid #d4e0d8;padding:12px;border-radius:10px;margin:12px 0;font-size:12px;line-height:1.6}#b201ImageLab label{display:block;font-size:11px;font-weight:800;margin:14px 0 6px;color:#344e54}#b201ImageLab select{width:100%;padding:11px;border:1px solid #c8d6d0;border-radius:9px;background:white;color:#203b43;font-size:12px}#b201ImageLab .b201-actions{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}#b201ImageLab button{border:0;border-radius:9px;padding:10px 13px;font-size:11px;font-weight:850;cursor:pointer}#b201ImageLab .primary{background:#28565a;color:white}#b201ImageLab .secondary{background:#e1eae5;color:#2c4c50}#b201ImageLab .danger{background:#f4e4e1;color:#814d43}#b201ImageLab .b201-source{font-size:10px;line-height:1.5;color:#64777b;margin-top:14px}#b201ImageLab .b201-source a{color:#315f68}@media(max-width:850px){#b201ImageLab .b201-sheet{grid-template-columns:1fr;grid-template-rows:minmax(250px,52vh) 1fr;height:96vh}#b201ImageLab .b201-info{padding:16px}#b201ImageLab .b201-view{padding:8px}}";
  document.head.appendChild(style);
  modal=document.createElement("div");modal.id="b201ImageLab";
  modal.innerHTML='<div class="b201-sheet"><div class="b201-view"><div class="b201-viewhead"><span>GERÇEK ARAŞTIRMA GÖRÜNTÜSÜ</span><span id="b201MarkTotal">0 işaret</span></div><div class="b201-imagewrap"><img id="b201ResearchImage" alt="Yayımlanmış araştırma görüntüsü"><canvas id="b201MarkCanvas"></canvas></div><div class="b201-credit" id="b201ImageCredit"></div></div><div class="b201-info"><div class="b201-tag">B-201 · DİJİTAL GÖRÜNTÜ ANALİZİ</div><h2 id="b201ImageTitle"></h2><p id="b201ImageTask"></p><div class="b201-count" id="b201ImageMeasure"></div><label for="b201ImageGroup">Şu anda işaretlediğin grup / alan</label><select id="b201ImageGroup"></select><div class="b201-count" id="b201ImageCounts"></div><div class="b201-actions"><button class="secondary" id="b201Undo">Son işareti geri al</button><button class="danger" id="b201Clear">Tüm işaretleri temizle</button></div><p>Görüntüye tıklayarak hücre çekirdeğini veya koloniyi işaretle. Her işaret sayaca eklenir. Ölçüm senin yaptığın işaretlemelerden hesaplanır; otomatik ya da önceden yazılmış sonuç değildir.</p><div class="b201-actions"><button class="secondary" id="b201Cancel">Deneyden çık</button><button class="primary" id="b201Finish">Ölçümü tamamla ve rapor oluştur</button></div><div class="b201-source" id="b201ImageSource"></div></div></div>';
  document.body.appendChild(modal);image=modal.querySelector("#b201ResearchImage");canvas=modal.querySelector("#b201MarkCanvas");ctx=canvas.getContext("2d");groupSelect=modal.querySelector("#b201ImageGroup");
  image.addEventListener("load",sizeCanvas);window.addEventListener("resize",sizeCanvas);canvas.addEventListener("click",onImageClick);
  modal.querySelector("#b201Undo").addEventListener("click",()=>{marks.pop();draw();});
  modal.querySelector("#b201Clear").addEventListener("click",()=>{marks=[];draw();});
  modal.querySelector("#b201Cancel").addEventListener("click",close);
  modal.querySelector("#b201Finish").addEventListener("click",finish);
  groupSelect.addEventListener("change",updateCounts);
 }
 function sizeCanvas(){
  if(!active||!image.naturalWidth)return;
  canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;
  canvas.style.left=image.offsetLeft+"px";canvas.style.top=image.offsetTop+"px";
  canvas.style.width=image.clientWidth+"px";canvas.style.height=image.clientHeight+"px";draw();
 }
 function draw(){
  if(!ctx||!canvas.width)return;ctx.clearRect(0,0,canvas.width,canvas.height);
  marks.forEach((m,i)=>{ctx.beginPath();ctx.arc(m.x,m.y,Math.max(8,canvas.width/90),0,Math.PI*2);ctx.fillStyle=colors[m.group%colors.length]+"55";ctx.strokeStyle=colors[m.group%colors.length];ctx.lineWidth=Math.max(3,canvas.width/360);ctx.fill();ctx.stroke();ctx.fillStyle="#071014";ctx.font="bold "+Math.max(14,canvas.width/70)+"px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(String(i+1),m.x,m.y);});
  updateCounts();
 }
 function onImageClick(e){
  if(!active)return;const r=canvas.getBoundingClientRect();const x=(e.clientX-r.left)/r.width*canvas.width;const y=(e.clientY-r.top)/r.height*canvas.height;
  if(x<0||y<0||x>canvas.width||y>canvas.height)return;marks.push({x,y,group:Number(groupSelect.value)||0});draw();
 }
 function counts(){return active.labels.map((label,i)=>({label:label,count:marks.filter(m=>m.group===i).length}));}
 function updateCounts(){
  if(!active)return;const c=counts();modal.querySelector("#b201MarkTotal").textContent=marks.length+" işaret";
  modal.querySelector("#b201ImageCounts").innerHTML=c.map(v=>"<b>"+v.label+":</b> "+v.count).join("<br>")+"<hr style='border:0;border-top:1px solid #d4e0d8'><b>Toplam:</b> "+marks.length;
 }
 function open(config){
  ensureUI();active=sources[config.index]||sources[0];marks=[];finishCallback=config.onFinish;
  modal.querySelector("#b201ImageTitle").textContent=active.title;modal.querySelector("#b201ImageTask").textContent=active.task;
  modal.querySelector("#b201ImageMeasure").innerHTML="<b>Ölçülen çıktı:</b> "+active.measure;
  modal.querySelector("#b201ImageCredit").textContent=active.credit;
  modal.querySelector("#b201ImageSource").innerHTML='Kaynak ve lisans: <a href="'+active.license+'" target="_blank" rel="noopener">lisans koşulları</a> · <a href="'+active.url+'" target="_blank" rel="noopener">orijinal görsel</a>';
  groupSelect.innerHTML=active.labels.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join("");image.src=active.url;modal.classList.add("open");setTimeout(sizeCanvas,120);updateCounts();
 }
 function finish(){
  if(!marks.length){alert("Rapor oluşturmak için önce görüntü üzerinde en az bir ölçüm işareti koy.");return;}
  const result={title:active.title,credit:active.credit,source:active.url,license:active.license,counts:counts(),total:marks.length};close();if(typeof finishCallback==="function")finishCallback(result);
 }
 function close(){if(modal)modal.classList.remove("open");active=null;}
 window.B201ImageLab={open:open,close:close};
})();