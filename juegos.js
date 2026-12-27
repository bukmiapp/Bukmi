// Librería virtual y batalla de libros. Usan solo los libros de la persona.
// La librería se dibuja en un canvas: la misma escena se ve en pantalla y se comparte.
const SPINES=["#4F55B0","#D9804E","#6B2F3C","#9C7C32","#BFAAE3","#E7C3BC","#2A2020","#B78E84","#A8BCDF","#D7BE93","#F6E7DA","#176F76"];
const LIGHT=["#BFAAE3","#E7C3BC","#A8BCDF","#D7BE93","#F6E7DA","#D9804E"];
const hash=t=>[...String(t)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);
const SW=1000,ROW=690,TOP=470,FONT="700 36px 'DM Sans',sans-serif";
// El título va completo: si no cabe en una línea, el lomo se ensancha.
function spine(x,s,prev){const title=s.books.title.replace(/\(.*?\)/g,"").trim(),h=hash(title);
 let n=h%SPINES.length;if(n==prev)n=(n+1)%SPINES.length;
 const height=540+(h>>>4)%80,room=height-130,lines=[""];x.font=FONT;
 for(const word of title.split(/\s+/)){const t=(lines.at(-1)+" "+word).trim();if(x.measureText(t).width<=room||!lines.at(-1))lines[lines.length-1]=t;else lines.push(word)}
 return {s,n,color:SPINES[n],ink:LIGHT.includes(SPINES[n])?"#2A2020":"#FBF3E6",h:height,w:Math.max(104,lines.length*44+44),lines,style:(h>>>9)%4,room}}
function layout(x,list,imgs){const rows=[];let row=[],used=0,prev=-1;
 // Los favoritos con portada se muestran de frente, uno por repisa (hasta 3).
 const face=[...list].filter(s=>imgs.get(s)).sort((a,b)=>(b.favorite-a.favorite)||(b.rating||0)-(a.rating||0)).slice(0,Math.min(3,Math.ceil(list.length/4)));
 const rest=list.filter(s=>!face.includes(s)),next=()=>{const f=face.shift();if(f){row.push({s:f,img:imgs.get(f),x:80,w:280,h:420});used=312}};
 next();
 for(const s of rest){const p=spine(x,s,prev);prev=p.n;if(used+p.w>830&&row.length){rows.push(row);row=[];used=0;next()}p.x=80+used;used+=p.w+6;row.push(p)}
 if(row.length)rows.push(row);
 while(face.length){row=[];used=0;next();rows.push(row)}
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
const glow=(x,cx,cy,r,color)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+"00");x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2)};
const box=(x,color,l,t,w,h,r=0)=>{x.fillStyle=color;x.beginPath();x.roundRect?x.roundRect(l,t,w,h,r):x.rect(l,t,w,h);x.fill()};
const vgrad=(x,t,b,a,z)=>{const g=x.createLinearGradient(0,t,0,b);g.addColorStop(0,a);g.addColorStop(1,z);return g};
// La pared, la ventana de noche y la guirnalda de luces.
function wall(x,H){x.fillStyle=vgrad(x,0,H,"#4A1423","#6D1F33");x.fillRect(0,0,SW,H);
 x.fillStyle="#ffffff0d";for(let y=30;y<H;y+=90)for(let i=(y/90|0)%2*45;i<SW;i+=90){x.beginPath();x.arc(i,y,4,0,7);x.fill()}
 box(x,"#C99A6B",330,70,340,370,[170,170,14,14]);
 box(x,vgrad(x,90,420,"#1D2B53","#85CED1"),350,90,300,330,[150,150,6,6]);
 glow(x,575,180,90,"#FFF4D6aa");x.fillStyle="#FFF4D6";x.beginPath();x.arc(575,180,30,0,7);x.fill();
 for(const [a,b,r] of [[405,170,4],[450,130,3],[520,230,3],[390,260,3],[610,280,4],[470,200,2]]){x.beginPath();x.arc(a,b,r,0,7);x.fill()}
 x.fillStyle="#2E5960";x.beginPath();x.ellipse(430,425,150,75,0,Math.PI,0);x.fill();x.fillStyle="#1F454B";x.beginPath();x.ellipse(580,430,130,55,0,Math.PI,0);x.fill();
 box(x,"#C99A6B",494,90,12,330);box(x,"#C99A6B",350,262,300,12);box(x,"#E0B586",315,420,370,26,8);
 for(const [a,d] of [[330,-1],[670,1]]){x.fillStyle="#85CED1";x.beginPath();x.moveTo(a,60);x.quadraticCurveTo(a+d*130,70,a+d*125,450);x.lineTo(a+d*55,450);x.quadraticCurveTo(a+d*70,240,a,150);x.fill();box(x,"#F0EEE9",a+(d<0?-128:52),290,76,16,8)}
 box(x,"#E0B586",160,48,680,14,7);
 x.strokeStyle="#2a101899";x.lineWidth=3;x.beginPath();x.moveTo(0,20);for(let i=0;i<5;i++)x.quadraticCurveTo(i*200+100,75,(i+1)*200,20);x.stroke();
 for(let i=0;i<15;i++){const a=i*68+28,t=(a%200)/200,y=22+4*t*(1-t)*55;glow(x,a,y+16,44,"#FFD98A99");x.fillStyle="#FFE7B0";x.beginPath();x.ellipse(a,y+14,8,13,0,0,7);x.fill()}
 // lámpara a un lado y cuadro al otro
 glow(x,115,225,210,"#FFD98A66");box(x,"#2A2020",110,250,10,190);box(x,"#2A2020",70,432,90,14,7);poly(x,"#EAAE92",[[68,260],[162,260],[138,180],[92,180]]);
 box(x,"#E0B586",790,150,150,190,8);box(x,"#F0EEE9",804,164,122,162);x.fillStyle="#6D1F33";x.textAlign="center";x.textBaseline="middle";x.font="64px serif";x.fillText("📖",865,222);x.font="700 22px 'DM Sans',sans-serif";x.fillText("un capítulo",865,278);x.fillText("más",865,302)}
function candle(x,cx,base){glow(x,cx,base-170,130,"#FFD98A88");box(x,"#F0EEE9",cx-34,base-120,68,120,10);box(x,"#EAAE92",cx-34,base-70,68,32);box(x,"#2A2020",cx-2,base-138,4,20);
 x.fillStyle="#FFC85C";x.beginPath();x.ellipse(cx,base-156,12,24,0,0,7);x.fill();x.fillStyle="#FFF4D6";x.beginPath();x.ellipse(cx,base-150,5,11,0,0,7);x.fill()}
function cat(x,cx,base){const c="#2A2020";x.fillStyle=c;x.beginPath();x.ellipse(cx,base-58,62,60,0,0,7);x.fill();x.beginPath();x.arc(cx-8,base-138,42,0,7);x.fill();
 poly(x,c,[[cx-48,base-152],[cx-42,base-202],[cx-14,base-176]]);poly(x,c,[[cx+2,base-176],[cx+28,base-202],[cx+32,base-152]]);
 x.strokeStyle=c;x.lineWidth=18;x.lineCap="round";x.beginPath();x.moveTo(cx+48,base-22);x.quadraticCurveTo(cx+108,base-20,cx+90,base-90);x.stroke();x.lineCap="butt";
 x.strokeStyle="#F0EEE9";x.lineWidth=5;for(const a of [cx-24,cx+8]){x.beginPath();x.arc(a,base-142,9,.2,2.9);x.stroke()}box(x,"#85CED1",cx-40,base-108,64,12,6)}
function front(x,p,base,out){const b=base-(out?40:0),t=b-p.h;
 x.save();x.shadowColor="#0008";x.shadowBlur=out?40:24;x.shadowOffsetX=10;x.shadowOffsetY=10;box(x,"#F0EEE9",p.x,t,p.w,p.h,6);x.restore();
 const k=Math.max(p.w/p.img.width,p.h/p.img.height),sw=p.w/k,sh=p.h/k;x.drawImage(p.img,(p.img.width-sw)/2,(p.img.height-sh)/2,sw,sh,p.x,t,p.w,p.h);
 box(x,"#ffffff40",p.x+10,t,4,p.h);if(p.s.favorite){glow(x,p.x+p.w,t,52,"#000000aa");x.fillStyle="#FF8FA8";x.textAlign="center";x.textBaseline="middle";x.font="44px sans-serif";x.fillText("♥",p.x+p.w-4,t+4)}}
function scene(c,list,sel,imgs=new Map()){let x=c.getContext("2d");const rows=layout(x,list,imgs),H=TOP+rows.length*ROW+90;c.width=SW;c.height=H;x=c.getContext("2d");
 wall(x,H);const boxes=[],bottom=TOP+rows.length*ROW;
 // mueble de madera
 x.save();x.shadowColor="#0009";x.shadowBlur=40;x.shadowOffsetY=18;box(x,"#8A5A3B",30,TOP,940,bottom-TOP+30,22);x.restore();
 box(x,"#3B2119",62,TOP+28,876,bottom-TOP-28,6);
 rows.forEach((row,i)=>{const floor=TOP+(i+1)*ROW,base=floor-44,roof=floor-ROW+28;
  x.fillStyle=vgrad(x,roof,roof+110,"#0008","#0000");x.fillRect(62,roof,876,110);glow(x,500,roof+20,420,"#FFD98A2e");
  for(const p of row){const out=p.s===sel;(p.img?front:book)(x,p,base,out);boxes.push({s:p.s,x:p.x,y:base-p.h-46,w:p.w,h:p.h+46})}
  const free=row.length?row.at(-1).x+row.at(-1).w+34:80;
  if(910-free>190){const cx=Math.min(820,free+(910-free)/2);[plant,cat,candle,cactus][i%4](x,cx,base)}
  x.fillStyle=vgrad(x,base,floor,"#C99A6B","#A87449");x.fillRect(62,base,876,18);x.fillStyle=vgrad(x,base+18,floor+28,"#94603D","#6E4128");x.fillRect(30,base+18,940,54);
  x.strokeStyle="#0000001f";x.lineWidth=2;for(const [a,w] of [[90,230],[420,300],[760,150]]){x.beginPath();x.moveTo(a,base+38);x.bezierCurveTo(a+w/3,base+32,a+w/2,base+50,a+w,base+40);x.stroke()}});
 box(x,"#A87449",14,TOP-22,972,40,12);
 return boxes}

export function library(app){const {v,esc,cover,all,open,shareBtn,coverImg}=app;let tab="leido",sel=null;const imgs=new Map();
 const draw=()=>{const list=all.filter(s=>s.status==tab);
  v.innerHTML=`<h1>Mi librería</h1><div class="seg">${[["leido","Leídos"],["quiero","Por leer"],["leyendo","Leyendo"]].map(([k,n])=>`<button data-t="${k}" class="${k==tab?"on":""}">${n}</button>`).join("")}</div>
  <canvas id="room" class="room" role="img" aria-label="${esc(list.map(s=>s.books.title).join(", ")||"Repisa vacía")}"></canvas>
  <div id="pick"></div>${list.length?'<button id="shareLib" class="go" disabled>Preparando imagen…</button>':""}`;
  const c=v.querySelector("#room"),pick=v.querySelector("#pick");let boxes=[];
  const paint=()=>{boxes=scene(c,list,sel,imgs);
   pick.innerHTML=sel?`<button class="card book" id="see">${cover(sel.books)}<div><b>${esc(sel.books.title)}</b><br>${esc(sel.books.author)}<br><small>${sel.rating?"★ "+esc(String(sel.rating).replace(".",",")):""} · Toca para abrir</small></div></button>`:`<p class="center">${list.length?"Toca un libro para sacarlo de la repisa.":"Esta repisa está vacía todavía."}</p>`;
   const see=pick.querySelector("#see");if(see)see.onclick=()=>open(sel)};
  c.onclick=e=>{const r=c.getBoundingClientRect(),a=(e.clientX-r.left)*c.width/r.width,b=(e.clientY-r.top)*c.height/r.height;
   const hit=boxes.find(q=>a>=q.x&&a<=q.x+q.w&&b>=q.y&&b<=q.y+q.h);if(hit){sel=hit.s;paint()}};
  paint();document.fonts?.load(FONT).then(paint,()=>{});
  const covers=Promise.all(list.slice(0,60).map(async s=>{if(!imgs.has(s))imgs.set(s,await coverImg(s.books))})).then(()=>{if(c.isConnected)paint()});
  v.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{tab=b.dataset.t;sel=null;draw()});
  const btn=v.querySelector("#shareLib");if(btn)shareBtn(btn,covers.then(()=>shelfCard(list,tab,app,imgs)),"Mi librería en Bukmi 📚");
 };draw()}

const W=1080,H=1920;
function canvas(bg){const c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");x.fillStyle=bg;x.fillRect(0,0,W,H);x.textAlign="center";return [c,x]}
const toFile=(c,name)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(new File([b],name,{type:"image/png"})):no(new Error("sin imagen")),"image/png"));
function footer(x,logo){if(!logo)return;const h=200,w=h*logo.width/logo.height;x.drawImage(logo,540-w/2,1690,w,h)}

async function shelfCard(list,tab,{loadImg},imgs){const logo=await loadImg("logo.png");await document.fonts?.ready;
 const room=document.createElement("canvas");scene(room,list,null,imgs);
 const [c,x]=canvas("#F0EEE9");
 x.fillStyle="#4A1423";x.font="88px 'DM Serif Display',serif";x.fillText(tab=="leido"?"Mi librería":tab=="quiero"?"Mis próximas lecturas":"Ahora leyendo",540,160,960);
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
