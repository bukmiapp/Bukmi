// Librería virtual y batalla de libros. Usan solo los libros de la persona.
const SPINES=["#176F76","#EAAE92","#202829","#B4436C","#5B3F8C","#2B3A55","#7A5230","#F2D6C8","#1F5C45","#A8512F"];
const hash=t=>[...String(t)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);
export function spine(s){const h=hash(s.books.title),color=SPINES[h%SPINES.length],pages=Number(s.pages||s.books.pages)||280;
 return {color,ink:["#EAAE92","#F2D6C8"].includes(color)?"#202829":"#F7F5F0",w:Math.max(30,Math.min(54,Math.round(pages/10))),h:150+(h>>4)%45,title:s.books.title.replace(/\(.*?\)/g,"").split(":")[0].trim()}}

export function library(app){const {v,esc,cover,all,open,shareBtn}=app;let tab="leido",sel=null;
 const draw=()=>{const list=all.filter(s=>s.status==tab),rows=[[]];let used=0;
  for(const s of list){const w=spine(s).w+4;if(used+w>300&&rows.at(-1).length){rows.push([]);used=0}rows.at(-1).push(s);used+=w}
  while(rows.length<2)rows.push([]);
  v.innerHTML=`<h1>Mi librería</h1><div class="seg">${[["leido","Leídos"],["quiero","Por leer"],["leyendo","Leyendo"]].map(([k,n])=>`<button data-t="${k}" class="${k==tab?"on":""}">${n}</button>`).join("")}</div>
  <div class="room"><div class="decor"><div class="window"></div><span>🪴</span></div>
  ${rows.map((r,i)=>`<div class="rack">${r.map(s=>{const p=spine(s);return `<button class="spine${sel===s?" out":""}" data-i="${all.indexOf(s)}" style="background:${p.color};color:${p.ink};width:${p.w}px;height:${p.h}px" aria-label="${esc(p.title)}"><span>${esc(p.title)}</span></button>`}).join("")}${i==rows.length-1?'<em>🕯️</em>':""}</div>`).join("")}</div>
  <div id="pick">${sel?`<button class="card book" id="see">${cover(sel.books)}<div><b>${esc(sel.books.title)}</b><br>${esc(sel.books.author)}<br><small>${sel.rating?"★ "+esc(String(sel.rating).replace(".",",")):""} · Toca para abrir</small></div></button>`:`<p class="center">${list.length?"Toca un lomo para sacar el libro.":"Esta repisa está vacía todavía."}</p>`}</div>
  ${list.length?'<button id="shareLib" class="go" disabled>Preparando imagen…</button>':""}`;
  v.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{tab=b.dataset.t;sel=null;draw()});
  v.querySelectorAll(".spine").forEach(b=>b.onclick=()=>{sel=all[b.dataset.i];draw()});
  const see=v.querySelector("#see");if(see)see.onclick=()=>open(sel);
  const btn=v.querySelector("#shareLib");if(btn)shareBtn(btn,shelfCard(list,tab,app),"Mi librería en Bukmi 📚");
 };draw()}

const W=1080,H=1920;
function canvas(bg){const c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");x.fillStyle=bg;x.fillRect(0,0,W,H);x.textAlign="center";return [c,x]}
const toFile=(c,name)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(new File([b],name,{type:"image/png"})):no(new Error("sin imagen")),"image/png"));
function footer(x,logo){if(!logo)return;const h=200,w=h*logo.width/logo.height;x.drawImage(logo,540-w/2,1690,w,h)}

async function shelfCard(list,tab,{loadImg}){const logo=await loadImg("logo.png");await document.fonts?.ready;
 const [c,x]=canvas("#F7F5F0");
 x.fillStyle="#E4F0F1";x.fillRect(0,0,W,1660);
 x.fillStyle="#176F76";x.font="88px 'DM Serif Display',serif";x.fillText(tab=="leido"?"Mi librería":tab=="quiero"?"Mis próximas lecturas":"Ahora leyendo",540,170,960);
 let px=80,row=0;const base=r=>600+r*440;
 for(const s of list){const p=spine(s),w=p.w*2.4,h=p.h*2.2;if(px+w>1000){px=80;row++}if(row>2)break;
  const top=base(row)-h;x.fillStyle=p.color;x.fillRect(px,top,w,h);x.fillStyle="#ffffff55";x.fillRect(px+8,top+18,w-16,6);x.fillRect(px+8,base(row)-26,w-16,6);
  x.save();x.translate(px+w/2,top+h/2);x.rotate(Math.PI/2);x.fillStyle=p.ink;x.font="600 34px 'DM Sans',sans-serif";x.textBaseline="middle";
  let t=p.title;while(x.measureText(t).width>h-70&&t.length>3)t=t.slice(0,-2);x.fillText(t==p.title?t:t+"…",0,0);x.restore();px+=w+8}
 for(let r=0;r<3;r++){x.fillStyle="#EAAE92";x.fillRect(50,base(r),980,30)}
 x.font="130px sans-serif";if(px<860&&row<=2)x.fillText("🪴",Math.max(px+90,860),base(Math.min(row,2))-10);
 x.fillStyle="#202829";x.font="46px 'DM Sans',sans-serif";x.fillText(`${list.length} ${list.length==1?"libro":"libros"}`,540,1610);
 footer(x,logo);return toFile(c,"bukmi-mi-libreria.png")}

export function battle(app){const {v,esc,cover,all,shareBtn}=app;
 const read=all.filter(s=>s.status=="leido");
 if(read.length<2){v.innerHTML=`<h1>Batalla de libros ⚔️</h1><p class="card">Necesitas al menos 2 libros leídos para la batalla.</p>`;return}
 const total=read.length-1;let pool,next,done;
 const start=()=>{pool=[...read];for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}next=[];done=0;duel()};
 const duel=()=>{if(pool.length<2){next.push(...pool);pool=next;next=[];if(pool.length==1)return champion(pool[0])}
  const [a,b]=pool;
  v.innerHTML=`<h1>Batalla de libros ⚔️</h1><p class="center">¿Cuál te gustó más?</p><progress max="${total}" value="${done}"></progress><p class="center"><small>Duelo ${done+1} de ${total}</small></p>
  <div class="duel">${[a,b].map((s,i)=>`<button data-w="${i}">${cover(s.books)}<b>${esc(s.books.title)}</b><small>${esc(s.books.author)}</small></button>`).join("<i>VS</i>")}</div>`;
  v.querySelectorAll("[data-w]").forEach(btn=>btn.onclick=()=>{next.push([a,b][btn.dataset.w]);pool.splice(0,2);done++;duel()})};
 const champion=s=>{v.innerHTML=`<h1 class="center">👑 Tu campeón</h1><div class="hero">${cover(s.books)}<h2>${esc(s.books.title)}</h2><p>${esc(s.books.author)}</p></div>
  <button id="shareWin" class="go" disabled>Preparando imagen…</button><button id="again">Jugar otra vez</button>`;
  v.querySelector("#again").onclick=start;scrollTo(0,0);
  shareBtn(v.querySelector("#shareWin"),winnerCard(s,read.length,app),`Mi libro campeón: «${s.books.title}» 👑`)};
 start()}

async function winnerCard(s,n,{loadImg,coverImg}){const [logo,pic]=await Promise.all([loadImg("logo.png"),coverImg(s.books)]);await document.fonts?.ready;
 const make=img=>{const [c,x]=canvas("#F2D6C8");
  x.fillStyle="#176F76";x.font="96px 'DM Serif Display',serif";x.fillText("👑 Mi campeón",540,200);
  x.fillStyle="#202829";x.font="42px 'DM Sans',sans-serif";x.fillText(`Ganó la batalla entre ${n} libros`,540,285);
  x.fillStyle="#176F76";x.fillRect(230,370,620,930);
  if(img){const k=Math.max(620/img.width,930/img.height),w=620/k,h=930/k;x.drawImage(img,(img.width-w)/2,(img.height-h)/2,w,h,230,370,620,930)}else{x.font="160px sans-serif";x.fillText("📖",540,890)}
  x.fillStyle="#202829";x.font="66px 'DM Serif Display',serif";x.fillText(s.books.title,540,1430,960);x.font="42px 'DM Sans',sans-serif";x.fillText(s.books.author,540,1500,960);
  footer(x,logo);return toFile(c,"bukmi-campeon.png")};
 return make(pic).catch(()=>make(null))}
