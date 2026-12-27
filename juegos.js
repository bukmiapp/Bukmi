// Librería virtual y batalla de libros. Usan solo los libros de la persona.
// La librería se dibuja en un canvas: la misma escena se ve en pantalla y se comparte.
const SPINES=["#4F55B0","#D9804E","#6B2F3C","#9C7C32","#BFAAE3","#E7C3BC","#2A2020","#B78E84","#A8BCDF","#D7BE93","#F6E7DA","#176F76"];
const LIGHT=["#BFAAE3","#E7C3BC","#A8BCDF","#D7BE93","#F6E7DA","#D9804E"];
const hash=t=>[...String(t)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);
const SW=1000,ROW=700,FONT="700 36px 'DM Sans',sans-serif";
// El título va completo: si no cabe en una línea, el lomo se ensancha.
function spine(x,s,prev){const title=s.books.title.replace(/\(.*?\)/g,"").trim(),h=hash(title);
 let n=h%SPINES.length;if(n==prev)n=(n+1)%SPINES.length;
 const height=540+(h>>>4)%80,room=height-130,lines=[""];x.font=FONT;
 for(const word of title.split(/\s+/)){const t=(lines.at(-1)+" "+word).trim();if(x.measureText(t).width<=room||!lines.at(-1))lines[lines.length-1]=t;else lines.push(word)}
 return {s,n,color:SPINES[n],ink:LIGHT.includes(SPINES[n])?"#2A2020":"#FBF3E6",h:height,w:Math.max(104,lines.length*44+44),lines,style:(h>>>9)%4,room}}
function layout(x,list){const rows=[[]];let used=0,prev=-1;
 for(const s of list){const p=spine(x,s,prev);prev=p.n;if(used+p.w>920&&rows.at(-1).length){rows.push([]);used=0}p.x=40+used;used+=p.w+6;rows.at(-1).push(p)}
 while(rows.length<2)rows.push([]);return rows}
const poly=(x,color,pts)=>{x.fillStyle=color;x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.fill()};
function book(x,p,base,out){const {x:l,w,h}=p,b=base-(out?46:0),t=b-h,d=24;
 x.save();x.shadowColor="#2a20304d";x.shadowBlur=out?30:14;x.shadowOffsetX=10;x.shadowOffsetY=out?22:4;x.fillStyle=p.color;x.fillRect(l,t,w,h);x.restore();
 poly(x,"#FBF1DF",[[l,t],[l+d,t-d],[l+w+d,t-d],[l+w,t]]);poly(x,p.color,[[l+w,t],[l+w+d,t-d],[l+w+d,b-d],[l+w,b]]);poly(x,"#0005",[[l+w,t],[l+w+d,t-d],[l+w+d,b-d],[l+w,b]]);
 const g=x.createLinearGradient(l,0,l+w,0);[[0,"#0004"],[.18,"#fff3"],[.5,"#fff0"],[1,"#0004"]].forEach(([at,c])=>g.addColorStop(at,c));x.fillStyle=g;x.fillRect(l,t,w,h);
 x.fillStyle=p.ink;x.globalAlpha=.7;for(const y of [t+22,b-32]){x.fillRect(l+10,y,w-20,5);if(p.style<2)x.fillRect(l+10,y+11,w-20,3)}
 x.textAlign="center";x.textBaseline="middle";x.font="30px sans-serif";x.fillText(["✦","◆","❀","☾"][p.style],l+w/2,b-70);x.globalAlpha=1;
 x.save();x.translate(l+w/2,t+h/2-12);x.rotate(Math.PI/2);x.font=FONT;p.lines.forEach((line,i)=>x.fillText(line,0,((p.lines.length-1)/2-i)*-44,p.room));x.restore()}
function plant(x,cx,base){x.strokeStyle="#5d6b2e";x.lineWidth=7;
 for(const [dx,dy,r] of [[-70,-230,34],[0,-290,40],[68,-240,34],[-36,-180,30],[44,-175,32],[-82,-145,24],[88,-160,24]]){x.beginPath();x.moveTo(cx,base-120);x.quadraticCurveTo(cx+dx/3,base+dy*.8,cx+dx,base+dy);x.stroke();x.fillStyle="#7C8A3C";x.beginPath();x.arc(cx+dx,base+dy,r,0,7);x.fill()}
 poly(x,"#D9804E",[[cx-70,base-130],[cx+70,base-130],[cx+52,base],[cx-52,base]]);x.fillStyle="#C16B3C";x.fillRect(cx-78,base-145,156,30)}
function cactus(x,cx,base){x.strokeStyle="#7C8A3C";x.lineCap="round";x.lineWidth=34;
 for(const [dx,top] of [[-36,-190],[0,-250],[36,-205]]){x.beginPath();x.moveTo(cx+dx/2,base-80);x.lineTo(cx+dx,base+top);x.stroke()}x.lineCap="butt";
 x.fillStyle="#E7C3BC";x.beginPath();x.roundRect?.(cx-72,base-110,144,110,[8,8,48,48]);x.fill();x.strokeStyle="#E7C3BC";x.lineWidth=14;x.beginPath();x.arc(cx-76,base-62,28,1.2,5.1);x.stroke()}
function scene(c,list,sel){let x=c.getContext("2d");const rows=layout(x,list);c.width=SW;c.height=rows.length*ROW+30;x=c.getContext("2d");
 x.fillStyle="#DDE1EC";x.fillRect(0,0,c.width,c.height);const boxes=[];
 rows.forEach((row,i)=>{const base=(i+1)*ROW-40;
  for(const p of row){book(x,p,base,p.s===sel);boxes.push({s:p.s,x:p.x,y:base-p.h-46,w:p.w,h:p.h+46})}
  const free=row.length?row.at(-1).x+row.at(-1).w+30:40;
  if(970-free>200)(i%2?cactus:plant)(x,Math.min(860,free+(970-free)/2),base);
  poly(x,"#C07A5E",[[20,base-18],[990,base-18],[970,base],[0,base]].map(([a,b])=>[a,b+18]));x.fillStyle="#9E5B45";x.fillRect(0,base+18,970,28);poly(x,"#7E4433",[[970,base+18],[990,base],[990,base+28],[970,base+46]]);
  const g=x.createLinearGradient(0,base+46,0,base+90);g.addColorStop(0,"#2a203033");g.addColorStop(1,"#2a203000");x.fillStyle=g;x.fillRect(10,base+46,970,44)});
 return boxes}

export function library(app){const {v,esc,cover,all,open,shareBtn}=app;let tab="leido",sel=null;
 const draw=()=>{const list=all.filter(s=>s.status==tab);
  v.innerHTML=`<h1>Mi librería</h1><div class="seg">${[["leido","Leídos"],["quiero","Por leer"],["leyendo","Leyendo"]].map(([k,n])=>`<button data-t="${k}" class="${k==tab?"on":""}">${n}</button>`).join("")}</div>
  <canvas id="room" class="room" role="img" aria-label="${esc(list.map(s=>s.books.title).join(", ")||"Repisa vacía")}"></canvas>
  <div id="pick"></div>${list.length?'<button id="shareLib" class="go" disabled>Preparando imagen…</button>':""}`;
  const c=v.querySelector("#room"),pick=v.querySelector("#pick");let boxes=[];
  const paint=()=>{boxes=scene(c,list,sel);
   pick.innerHTML=sel?`<button class="card book" id="see">${cover(sel.books)}<div><b>${esc(sel.books.title)}</b><br>${esc(sel.books.author)}<br><small>${sel.rating?"★ "+esc(String(sel.rating).replace(".",",")):""} · Toca para abrir</small></div></button>`:`<p class="center">${list.length?"Toca un libro para sacarlo de la repisa.":"Esta repisa está vacía todavía."}</p>`;
   const see=pick.querySelector("#see");if(see)see.onclick=()=>open(sel)};
  c.onclick=e=>{const r=c.getBoundingClientRect(),a=(e.clientX-r.left)*c.width/r.width,b=(e.clientY-r.top)*c.height/r.height;
   const hit=boxes.find(q=>a>=q.x&&a<=q.x+q.w&&b>=q.y&&b<=q.y+q.h);if(hit){sel=hit.s;paint()}};
  paint();document.fonts?.load(FONT).then(paint,()=>{});
  v.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{tab=b.dataset.t;sel=null;draw()});
  const btn=v.querySelector("#shareLib");if(btn)shareBtn(btn,shelfCard(list,tab,app),"Mi librería en Bukmi 📚");
 };draw()}

const W=1080,H=1920;
function canvas(bg){const c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");x.fillStyle=bg;x.fillRect(0,0,W,H);x.textAlign="center";return [c,x]}
const toFile=(c,name)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(new File([b],name,{type:"image/png"})):no(new Error("sin imagen")),"image/png"));
function footer(x,logo){if(!logo)return;const h=200,w=h*logo.width/logo.height;x.drawImage(logo,540-w/2,1690,w,h)}

async function shelfCard(list,tab,{loadImg}){const logo=await loadImg("logo.png");await document.fonts?.ready;
 const room=document.createElement("canvas");scene(room,list,null);
 const [c,x]=canvas("#DDE1EC");
 x.fillStyle="#2A2040";x.font="88px 'DM Serif Display',serif";x.fillText(tab=="leido"?"Mi librería":tab=="quiero"?"Mis próximas lecturas":"Ahora leyendo",540,160,960);
 x.font="42px 'DM Sans',sans-serif";x.fillText(`${list.length} ${list.length==1?"libro":"libros"}`,540,230);
 const k=Math.min(W/room.width,1390/room.height),w=room.width*k,h=room.height*k;x.drawImage(room,(W-w)/2,270+(1390-h)/2,w,h);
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
  v.querySelector("#again").onclick=start;globalThis.toTop?.();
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
