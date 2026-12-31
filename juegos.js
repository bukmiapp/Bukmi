// Librería virtual y batalla de libros. Usan solo los libros de la persona.
// La librería se dibuja en un canvas: la misma escena se ve en pantalla y se comparte.
const SW=1000,TOP=110,INK=["#176F76","#6D1F33","#4F55B0","#D9804E","#2A2020","#9C7C32","#B78E84"];
const hash=t=>[...String(t)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);
const box=(x,color,l,t,w,h,r=0)=>{x.fillStyle=color;x.beginPath();x.roundRect?x.roundRect(l,t,w,h,r):x.rect(l,t,w,h);x.fill()};
const vgrad=(x,t,b,a,z)=>{const g=x.createLinearGradient(0,t,0,b);g.addColorStop(0,a);g.addColorStop(1,z);return g};
const poly=(x,color,pts)=>{x.fillStyle=color;x.beginPath();pts.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.fill()};
const glow=(x,cx,cy,r,color)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+"00");x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2)};
// Elige columnas y repisas para que las portadas queden lo más grandes posible y todo quepa.
function layout(n,H){const area=H-TOP-30;let best;
 for(let c=3;c<=9;c++){const r=Math.max(4,Math.ceil((n+(n<30?2:0))/c)),row=area/r,h=Math.min(row-34,(880/c-34)*1.5);
  if(!best||h>best.h+1)best={c,r,row,h,w:h/1.5,cell:880/c}}
 return best}
// Tapa de cuero para los libros que no traen portada.
function blank(x,b,l,t,w,h){const color=INK[hash(b.title)%INK.length];box(x,color,l,t,w,h,3);
 x.strokeStyle="#E9CF9E99";x.lineWidth=Math.max(1,w*.012);x.strokeRect(l+w*.07,t+w*.07,w*.86,h-w*.14);x.strokeRect(l+w*.11,t+w*.11,w*.78,h-w*.22);
 const size=Math.max(11,w*.13),lines=[""];x.font=`${size}px 'DM Serif Display',serif`;x.fillStyle="#FBF3E6";x.textAlign="center";x.textBaseline="middle";
 for(const word of b.title.replace(/\(.*?\)/g,"").trim().split(/\s+/)){const next=(lines.at(-1)+" "+word).trim();if(x.measureText(next).width<=w*.7||!lines.at(-1))lines[lines.length-1]=next;else lines.push(word)}
 lines.slice(0,5).forEach((line,i,all)=>x.fillText(line,l+w/2,t+h/2+(i-(all.length-1)/2)*size*1.2,w*.72))}
// Libro de tapa dura visto de frente, con el borde de las páginas abajo.
function book(x,p){const {l,t,w,h,img,s}=p,side=w*.09,page=h*.1,face=h-page;
 x.save();x.shadowColor="#3b21104d";x.shadowBlur=14;x.shadowOffsetX=8;x.shadowOffsetY=4;box(x,"#4A2C1A",l-side,t,w+side,h,Math.max(4,w*.05));x.restore();
 box(x,"#E6D3B3",l,t+face,w-2,page-h*.022,page*.35);x.fillStyle="#4A2C1A26";for(let y=t+face+page*.25;y<t+h-page*.3;y+=Math.max(3,page*.24))x.fillRect(l+4,y,w-12,1.5);
 if(img){const k=Math.max(w/img.width,face/img.height),sw=w/k,sh=face/k;x.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,l,t+h*.015,w,face-h*.015)}
 else blank(x,s.books,l,t+h*.015,w,face-h*.015);
 box(x,"#ffffff33",l+w*.035,t+h*.015,Math.max(1.5,w*.018),face-h*.015);
 if(s.favorite){const r=Math.max(11,w*.13);x.fillStyle="#FBF3E6";x.beginPath();x.arc(l+w-r*.4,t+r*.4,r,0,7);x.fill();x.fillStyle="#C0395B";x.textAlign="center";x.textBaseline="middle";x.font=`${r*1.4}px sans-serif`;x.fillText("♥",l+w-r*.4,t+r*.45)}
 if(s.spicy>0){const e=Math.max(12,w*.15),n=s.spicy;box(x,"#FBF3E6",l+2,t+face-e*1.5,e*1.15*n+8,e*1.45,e*.7);x.fillStyle="#000";x.textAlign="left";x.textBaseline="middle";x.font=`${e}px sans-serif`;x.fillText("🌶️".repeat(n),l+6,t+face-e*.72,e*1.15*n)}}
// Adornos para los espacios libres. Se dibujan en una caja de 100 × 150 apoyada en la repisa.
const leaf=(x,a,b,r,turn,color="#5E8B4A")=>{x.save();x.translate(a,b);x.rotate(turn);x.fillStyle=color;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(r*.6,-r*.62,r*1.5,0);x.quadraticCurveTo(r*.6,r*.62,0,0);x.fill();
 x.strokeStyle="#ffffff40";x.lineWidth=.8;x.beginPath();x.moveTo(0,0);x.lineTo(r*1.2,0);x.stroke();x.restore()};
const stem=(x,pts,color="#4F7A3E")=>{x.strokeStyle=color;x.lineWidth=2.2;x.beginPath();x.moveTo(pts[0],pts[1]);x.quadraticCurveTo(pts[2],pts[3],pts[4],pts[5]);x.stroke()};
const DECOR={
 planta(x){for(const [a,b,turn] of [[-34,-112,-2.6],[-6,-134,-1.75],[28,-120,-.9],[36,-86,-.15],[-36,-80,-3],[10,-96,-1.2],[-18,-92,-2.1]]){stem(x,[0,-50,a*.3,b*.8,a,b]);leaf(x,a,b,19,turn)}
  poly(x,"#F1D3A8",[[-30,-56],[30,-56],[22,0],[-22,0]]);box(x,"#E2BC8C",-33,-62,66,10,4)},
 lomos(x){const one=(a,w,h,color,turn=0)=>{x.save();x.translate(a,0);x.rotate(turn);box(x,color,0,-h,w,h,3);box(x,"#F3E2C299",2,-h+12,w-4,4);box(x,"#F3E2C299",2,-20,w-4,4);x.restore()};
  one(-46,13,104,"#6D1F33");one(-31,17,128,"#D29A45");one(-12,19,116,"#176F76");one(9,13,98,"#8E6B9C");one(26,14,104,"#5B3650",.22)},
 marco(x){x.save();x.translate(-8,0);box(x,"#F6E7DA",-34,-96,62,96,4);box(x,"#85CED1",-27,-89,48,72);x.fillStyle="#2E5960";x.beginPath();x.moveTo(-27,-17);x.lineTo(-10,-52);x.lineTo(4,-30);x.lineTo(12,-40);x.lineTo(21,-17);x.fill();
   x.fillStyle="#FFF4D6";x.beginPath();x.arc(8,-72,7,0,7);x.fill();x.restore();
  glow(x,34,-52,34,"#FFD98A99");box(x,"#FBF3E6",23,-34,24,34,5);box(x,"#EAAE92",23,-22,24,11);x.fillStyle="#E8862E";x.beginPath();x.ellipse(35,-44,4,8,0,0,7);x.fill()},
 taza(x){for(const [a,b,turn] of [[-22,-62,-2.4],[-10,-76,-1.95],[2,-82,-1.5],[14,-74,-1.05],[24,-60,-.7]]){stem(x,[0,-40,a*.4,b,a,b]);leaf(x,a,b,12,turn,"#7FA08A")}
  x.strokeStyle="#EAAE92";x.lineWidth=7;x.beginPath();x.arc(29,-26,13,-1.4,1.4);x.stroke();box(x,"#EAAE92",-31,-48,62,48,[5,5,22,22]);
  x.fillStyle="#FBF3E6";x.textAlign="center";x.textBaseline="middle";x.font="24px sans-serif";x.fillText("♥",0,-23)},
 pila(x){let y=0;for(const [w,h,color,d] of [[92,20,"#EBC98A",0],[84,18,"#C8705A",5],[88,17,"#9DC3CE",-4],[72,19,"#6D1F33",3],[78,15,"#D9CBE6",-2]]){y-=h;box(x,color,-w/2+d,y,w,h-1,3);box(x,"#FBF3E6",-w/2+d+10,y+4,w-26,h-9,2)}
  box(x,"#FBF3E6",-11,y-22,22,22,[3,3,10,10]);for(const [a,b,turn] of [[-5,-26,-2.1],[2,-30,-1.4],[7,-25,-.7]])leaf(x,a,y+b+4,10,turn)}};
function hanging(x){for(const [dx,len] of [[-22,88],[4,58],[24,104]]){stem(x,[dx*.4,-40,dx*1.9,-30,dx*1.3,len-40]);for(let i=1;i<=5;i++){const t=i/5,u=1-t,a=u*u*dx*.4+2*u*t*dx*1.9+t*t*dx*1.3,b=u*u*-40+2*u*t*-30+t*t*(len-40);leaf(x,a,b,11,i%2?.5:2.6)}}
 for(const [a,turn] of [[-14,-2.3],[0,-1.6],[14,-.8]])leaf(x,a,-44,14,turn);poly(x,"#D8B98F",[[-24,-44],[24,-44],[17,0],[-17,0]]);x.strokeStyle="#B9976C";x.lineWidth=1.5;for(let y=-36;y<-4;y+=9){x.beginPath();x.moveTo(-20,y);x.lineTo(20,y);x.stroke()}}
function lights(x){const y=12,dip=56;x.strokeStyle="#5B3A28";x.lineWidth=2.5;x.beginPath();x.moveTo(0,y);for(let i=0;i<4;i++)x.quadraticCurveTo(i*250+125,y+dip,(i+1)*250,y);x.stroke();
 for(let i=0;i<13;i++){const a=i*(SW/13)+34,u=(a%250)/250,b=y+2*u*(1-u)*dip;glow(x,a,b+16,42,"#FFF1C4ee");box(x,"#5B3A28",a-4,b-1,8,7,2);x.fillStyle="#FFF6DA";x.beginPath();x.ellipse(a,b+16,8,12,0,0,7);x.fill()}}
function scene(c,list,sel,imgs=new Map(),H=1350){c.width=SW;c.height=H;const x=c.getContext("2d"),g=layout(list.length,H),boxes=[],vines=[];
 x.fillStyle=vgrad(x,0,H,"#C3AF9A","#B7A18B");x.fillRect(0,0,SW,H);
 // Los espacios libres se reparten entre las repisas; ahí van los adornos.
 const free=g.r*g.c-list.length,kinds=["planta","lomos","marco","taza","pila"];let next=0,deco=0;
 for(let i=0;i<g.r;i++){const base=TOP+(i+1)*g.row-20,gaps=Math.min(g.c,Math.floor(free*(i+1)/g.r)-Math.floor(free*i/g.r));
  const empty=new Set([...Array(gaps)].map((_,j)=>[g.c-1,1,0,g.c-2,2,3,4,5,6][(i+j)%g.c]??j));for(let j=0;empty.size<gaps;j++)empty.add(j);
  poly(x,"#7A5539",[[62,base-12],[938,base-12],[962,base+2],[38,base+2]]);box(x,"#5C3D27",38,base+2,924,11,2);
  const shade=vgrad(x,base+13,base+34,"#3b211040","#3b211000");x.fillStyle=shade;x.fillRect(46,base+13,908,21);
  for(let j=0;j<g.c;j++){const cx=60+(j+.5)*g.cell;
   if(empty.has(j)){const vine=i<g.r-1&&deco%6==2&&(j==0||j==g.c-1),k=Math.min(g.h/150,g.cell/108);
    if(vine)vines.push([cx,base-2,k]);else{x.save();x.translate(cx,base-2);x.scale(k,k);DECOR[kinds[next++%kinds.length]](x);x.restore()}deco++;continue}
   const s=list[boxes.length];if(!s)continue;const p={s,img:imgs.get(s),w:g.w,h:g.h,l:cx-g.w/2+g.w*.045,t:base-g.h-(s===sel?16:0)};
   book(x,p);boxes.push({s,x:p.l-g.w*.09,y:p.t,w:g.w*1.09,h:g.h})}}
 for(const [a,b,k] of vines){x.save();x.translate(a,b);x.scale(k,k);hanging(x);x.restore()}
 lights(x);return boxes}
// Cuenta de Bukmi que además puede sacar su librería en formato publicación (4:5).
const POSTER="69ebf910-4119-415d-b2b6-e63afcce0041";
export function library(app){const {v,esc,cover,all,open,shareBtn,coverImg,uid}=app;let tab="leido",sel=null,year=String(new Date().getFullYear());const imgs=new Map();
 const draw=()=>{const years=[...new Set([String(new Date().getFullYear()),...all.filter(s=>s.status=="leido"&&s.finished).map(s=>s.finished.slice(0,4))])].sort().reverse().slice(0,3);
  const list=all.filter(s=>s.status==tab&&(tab!="leido"||year=="todos"||s.finished?.startsWith(year)));
  const label=tab=="leido"&&year!="todos"?year:"";
  v.innerHTML=`<h1 class="libh">Mi librería</h1><div class="seg">${[["leido","Leídos"],["quiero","Por leer"],["leyendo","Leyendo"]].map(([k,n])=>`<button data-t="${k}" class="${k==tab?"on":""}">${n}</button>`).join("")}</div>${tab=="leido"?`<div class="seg">${[...years,"todos"].map(y=>`<button data-y="${y}" class="${y==year?"on":""}">${y=="todos"?"Todos":y}</button>`).join("")}</div>`:""}
  <canvas id="room" class="room" role="img" aria-label="${esc(list.map(s=>s.books.title).join(", ")||"Repisa vacía")}"></canvas>
  <div id="pick"></div>${list.length?'<button id="shareLib" class="go" disabled>Preparando imagen…</button>':""}${list.length&&uid==POSTER?'<button id="sharePost" disabled>Preparando post…</button>':""}`;
  const c=v.querySelector("#room"),pick=v.querySelector("#pick");let boxes=[],height=0;
  // El alto del mueble se calcula para que todo quepa en la pantalla, sin bajar.
  const tall=()=>{if(!height){const view=document.getElementById("scroll"),w=c.clientWidth||360,top=c.getBoundingClientRect().top-(view?.getBoundingClientRect().top||0)+(view?.scrollTop||0);
    height=Math.round(SW*Math.max(300,(view?.clientHeight||innerHeight*.85)-top-(list.length?(uid==POSTER?220:158):92))/w)}return height};
  const paint=()=>{boxes=scene(c,list,sel,imgs,tall());
   pick.innerHTML=sel?`<button class="card book mini" id="see">${cover(sel.books)}<div><b>${esc(sel.books.title)}</b><br>${esc(sel.books.author)}<br><small>${sel.rating?"★ "+esc(String(sel.rating).replace(".",",")):""}${sel.spicy>0?" "+"🌶️".repeat(sel.spicy):""} · Toca para abrir</small></div></button>`:`<p class="center">${list.length?"Toca un libro para verlo.":"Esta repisa está vacía todavía."}</p>`;
   const see=pick.querySelector("#see");if(see)see.onclick=()=>open(sel)};
  c.onclick=e=>{const r=c.getBoundingClientRect(),a=(e.clientX-r.left)*c.width/r.width,b=(e.clientY-r.top)*c.height/r.height;
   const hit=[...boxes].reverse().find(q=>a>=q.x&&a<=q.x+q.w&&b>=q.y&&b<=q.y+q.h);if(hit){sel=hit.s;paint()}};
  paint();document.fonts?.load("30px 'DM Serif Display'").then(paint,()=>{});
  const covers=Promise.all(list.slice(0,80).map(async s=>{if(!imgs.has(s))imgs.set(s,await coverImg(s.books))})).then(()=>{if(c.isConnected)paint()});
  v.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{tab=b.dataset.t;sel=null;draw()});
  v.querySelectorAll("[data-y]").forEach(b=>b.onclick=()=>{year=b.dataset.y;sel=null;draw()});
  const btn=v.querySelector("#shareLib");if(btn)shareBtn(btn,covers.then(()=>shelfCard(list,tab,app,imgs,label)),"Mi librería en Bukmi 📚");
  const post=v.querySelector("#sharePost");if(post)shareBtn(post,covers.then(()=>shelfPost(list,tab,app,imgs,label)),"","Imagen para post de Instagram");
 };draw()}

const W=1080,H=1920;
function canvas(bg){const c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");x.fillStyle=bg;x.fillRect(0,0,W,H);x.textAlign="center";return [c,x]}
async function shelfPost(list,tab,{loadImg},imgs,year){const logo=await loadImg("logo.png");await document.fonts?.ready;
 const room=document.createElement("canvas");scene(room,list,null,imgs,1040);
 const c=document.createElement("canvas");c.width=W;c.height=1350;const x=c.getContext("2d");x.fillStyle="#BEA994";x.fillRect(0,0,W,1350);x.textAlign="center";
 x.fillStyle="#3F2415";x.font="80px 'DM Serif Display',serif";x.fillText(tab=="leido"?"Mi librería":tab=="quiero"?"Mis próximas lecturas":"Ahora leyendo",540,105,960);
 x.font="36px 'DM Sans',sans-serif";x.fillText(`${list.length} ${list.length==1?"libro":"libros"}${year?" · "+year:""}`,540,160);
 x.drawImage(room,(W-960)/2,185,960,960*room.height/room.width);
 if(logo){const h=150,w=h*logo.width/logo.height;x.drawImage(logo,540-w/2,1190,w,h)}
 return toFile(c,"bukmi-libreria-post.png")}
const toFile=(c,name)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(new File([b],name,{type:"image/png"})):no(new Error("sin imagen")),"image/png"));
function footer(x,logo){if(!logo)return;const h=200,w=h*logo.width/logo.height;x.drawImage(logo,540-w/2,1690,w,h)}

async function shelfCard(list,tab,{loadImg},imgs,year){const logo=await loadImg("logo.png");await document.fonts?.ready;
 const room=document.createElement("canvas");scene(room,list,null,imgs,1350);
 const [c,x]=canvas("#BEA994");
 x.fillStyle="#3F2415";x.font="88px 'DM Serif Display',serif";x.fillText(tab=="leido"?"Mi librería":tab=="quiero"?"Mis próximas lecturas":"Ahora leyendo",540,160,960);
 x.font="42px 'DM Sans',sans-serif";x.fillText(`${list.length} ${list.length==1?"libro":"libros"}${year?" · "+year:""}`,540,230);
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

// Pasaporte lector: un sello por cada librería donde conseguiste un libro. Solo lo ve su dueña.
const storeKey=n=>n.normalize("NFD").replace(/\p{Diacritic}/gu,"").toLowerCase().replace(/^libreria\s+/,"").trim();
function stamps(visits,all){const map=new Map(),titles=new Map(all.map(s=>[s.book_id,s.books.title]));
 for(const {store,book_id} of visits){const key=storeKey(store);if(!key)continue;const it=map.get(key)||map.set(key,{name:store,books:[]}).get(key);it.books.push(titles.get(book_id)||"")}
 return [...map.values()].sort((a,b)=>b.books.length-a.books.length||a.name.localeCompare(b.name))}
export function passport(app){const {v,esc,all,visits,shareBtn}=app,list=stamps(visits,all);
 v.innerHTML=`<h1>Pasaporte lector 🛂</h1><p>${list.length?`Llevas <b>${list.length}</b> ${list.length==1?"librería":"librerías"}.`:"Tu pasaporte está en blanco."}</p>
 <div class="passport">${list.map((s,i)=>`<div class="stamp" style="--t:${[-7,5,-3,8][i%4]}deg;--c:${i%2?"#176F76":"#6D1F33"}"><span>📚</span><b>${esc(s.name)}</b><small>${s.books.length} ${s.books.length==1?"libro":"libros"}</small></div>`).join("")}<div class="stamp next"><span>＋</span><small>Próxima librería</small></div></div>
 <p class="card">Abre un libro, elige <b>“¿Dónde lo conseguiste?” → Librería</b> y escribe su nombre. Solo tú ves tu pasaporte.</p>${list.length?'<button id="sharePass" class="go" disabled>Preparando imagen…</button>':""}`;
 const btn=v.querySelector("#sharePass");if(btn)shareBtn(btn,passCard(list,app),"Mi pasaporte lector en Bukmi 🛂")}
async function passCard(list,{loadImg}){const logo=await loadImg("logo.png");await document.fonts?.ready;
 const [c,x]=canvas("#F0EEE9");x.fillStyle="#4A1423";x.font="88px 'DM Serif Display',serif";x.fillText("Mi pasaporte lector",540,180,960);
 x.font="42px 'DM Sans',sans-serif";x.fillText(`${list.length} ${list.length==1?"librería visitada":"librerías visitadas"}`,540,260);
 list.slice(0,9).forEach((s,i)=>{const n=Math.min(list.length,9),cols=n==1?1:n<=4?2:3,r=cols==1?260:cols==2?210:145,rows=Math.ceil(n/cols);
  const a=540+(i%cols-(cols-1)/2)*(r*2+50),b=960+(Math.floor(i/cols)-(rows-1)/2)*(r*2+60),color=i%2?"#176F76":"#6D1F33";
  x.save();x.translate(a,b);x.rotate([-.12,.09,-.05,.14][i%4]);x.strokeStyle=color;x.fillStyle=color;x.textBaseline="middle";x.lineWidth=r*.04;x.beginPath();x.arc(0,0,r,0,7);x.stroke();x.lineWidth=r*.015;x.setLineDash([r*.07,r*.05]);x.beginPath();x.arc(0,0,r*.86,0,7);x.stroke();
  x.font=`${r*.34}px sans-serif`;x.fillText("📚",0,-r*.42);x.font=`700 ${r*.2}px 'DM Sans',sans-serif`;x.fillText(s.name,0,r*.03,r*1.5);x.font=`${r*.14}px 'DM Sans',sans-serif`;x.fillText(`${s.books.length} ${s.books.length==1?"libro":"libros"}`,0,r*.38);x.restore()});
 footer(x,logo);return toFile(c,"bukmi-pasaporte.png")}
