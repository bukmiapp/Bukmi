// Librería virtual y batalla de libros. Usan solo los libros de la persona.
// La librería se dibuja en un canvas: la misma escena se ve en pantalla y se comparte.
const SW=1000,TOP=110,INK=["#176F76","#6D1F33","#4F55B0","#D9804E","#2A2020","#9C7C32","#B78E84"];
const hash=t=>[...String(t)].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7);
const box=(x,color,l,t,w,h,r=0)=>{x.fillStyle=color;x.beginPath();x.roundRect?x.roundRect(l,t,w,h,r):x.rect(l,t,w,h);x.fill()};
const vgrad=(x,t,b,a,z)=>{const g=x.createLinearGradient(0,t,0,b);g.addColorStop(0,a);g.addColorStop(1,z);return g};
const glow=(x,cx,cy,r,color)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+"00");x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2)};
// Elige el número de repisas que deja las portadas más grandes sin salirse del mueble.
// Si no caben lado a lado, se sobreponen un poco, como apoyadas unas en otras.
function layout(n,H){const inner=860,area=H-TOP-40;let best;
 for(let r=n>30?5:n>12?4:n>6?3:2;r<=10;r++){const row=area/r,per=Math.max(1,Math.ceil(n/r));let h=Math.min(row-44,450),w=h*2/3;
  const need=per*(w+14)-14,step=need<=inner?w+14:(inner-w)/(per-1||1),seen=Math.min(1,step/w);
  if(seen<.45&&r<10)continue;const score=w*Math.min(1,seen+.15);
  if(!best||score>best.score)best={r,row,per,w,h,step,score}}
 return best}
// Portada dibujada cuando el libro no trae imagen.
function blank(x,b,l,t,w,h){const color=INK[hash(b.title)%INK.length];box(x,color,l,t,w,h,5);
 x.strokeStyle="#FBF3E666";x.lineWidth=2;x.strokeRect(l+w*.09,t+w*.09,w*.82,h-w*.18);
 const size=Math.max(13,w*.13),lines=[""];x.font=`${size}px 'DM Serif Display',serif`;x.fillStyle="#FBF3E6";x.textAlign="center";x.textBaseline="middle";
 for(const word of b.title.replace(/\(.*?\)/g,"").trim().split(/\s+/)){const next=(lines.at(-1)+" "+word).trim();if(x.measureText(next).width<=w*.72||!lines.at(-1))lines[lines.length-1]=next;else lines.push(word)}
 lines.slice(0,5).forEach((line,i,all)=>x.fillText(line,l+w/2,t+h/2+(i-(all.length-1)/2)*size*1.2,w*.74))}
function book(x,p){const {l,t,w,h,img,s,tilt}=p;x.save();
 x.translate(l+w/2,t+h);x.rotate(tilt);const a=-w/2,b=-h;
 x.save();x.shadowColor="#000a";x.shadowBlur=18;x.shadowOffsetX=9;x.shadowOffsetY=6;box(x,"#F6E7DA",a,b,w,h,5);x.restore();
 // canto de las páginas, para que se vea como un libro y no como una foto
 box(x,"#FBF1DF",a+w-2,b+4,w*.05+2,h-6,2);x.fillStyle="#00000018";for(let y=b+8;y<-6;y+=7)x.fillRect(a+w,y,w*.05,2);
 if(img){const k=Math.max(w/img.width,h/img.height),sw=w/k,sh=h/k;x.save();x.beginPath();x.roundRect?x.roundRect(a,b,w,h,5):x.rect(a,b,w,h);x.clip();x.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,a,b,w,h);x.restore()}
 else blank(x,s.books,a,b,w,h);
 box(x,"#ffffff38",a+w*.05,b,Math.max(2,w*.025),h);box(x,"#00000030",a,b,w*.035,h);
 if(s.favorite){const r=Math.max(13,w*.13);x.fillStyle="#4A1423";x.beginPath();x.arc(a+w-r,b+r,r,0,7);x.fill();x.fillStyle="#FF8FA8";x.textAlign="center";x.textBaseline="middle";x.font=`${r*1.4}px sans-serif`;x.fillText("♥",a+w-r,b+r+1)}
 x.restore()}
function lights(x){for(const [y,dip,n] of [[14,62,13]]){x.strokeStyle="#1d0b10";x.lineWidth=3;x.beginPath();x.moveTo(0,y);for(let i=0;i<4;i++)x.quadraticCurveTo(i*250+125,y+dip,(i+1)*250,y);x.stroke();
 for(let i=0;i<n;i++){const a=i*(SW/n)+34,u=(a%250)/250,b=y+2*u*(1-u)*dip;glow(x,a,b+18,58,"#FFD98Aaa");box(x,"#C99A6B",a-5,b-1,10,8,2);x.fillStyle="#FFEDBC";x.beginPath();x.ellipse(a,b+18,9,14,0,0,7);x.fill()}}}
function scene(c,list,sel,imgs=new Map(),H=1350){c.width=SW;c.height=H;const x=c.getContext("2d"),g=layout(list.length,H),boxes=[];
 x.fillStyle=vgrad(x,0,H,"#4A1423","#6D1F33");x.fillRect(0,0,SW,H);
 // mueble
 x.save();x.shadowColor="#0009";x.shadowBlur=30;x.shadowOffsetY=12;box(x,"#8A5A3B",24,TOP-20,952,H-TOP+2,22);x.restore();
 box(x,"#3B2119",52,TOP+6,896,g.r*g.row-4,8);
 for(let i=0;i<g.r;i++){const floor=TOP+(i+1)*g.row,base=floor-22,roof=floor-g.row+6;
  x.fillStyle=vgrad(x,roof,roof+60,"#0008","#0000");x.fillRect(52,roof,896,60);glow(x,500,roof,430,"#FFD98A33");
  const row=list.slice(i*g.per,(i+1)*g.per),used=row.length?(row.length-1)*g.step+g.w:0,start=500-used/2;
  const items=row.map((s,j)=>{const last=j==row.length-1&&row.length>1&&row.length<g.per&&used+g.h*.2<850;
   return {s,img:imgs.get(s),l:start+j*g.step+(last?g.h*.11:0),t:base-g.h-(s===sel?20:0),w:g.w,h:g.h,tilt:last?-.1:0}});
  items.filter(p=>p.s!==sel).concat(items.filter(p=>p.s===sel)).forEach(p=>book(x,p));
  items.forEach(p=>boxes.push({s:p.s,x:p.l,y:p.t,w:p===items.at(-1)?p.w:Math.min(p.w,g.step),h:p.h}));
  box(x,vgrad(x,base,base+10,"#D7A877","#B98556"),52,base,896,10);box(x,vgrad(x,base+10,floor+10,"#94603D","#6E4128"),24,base+10,952,22,3)}
 box(x,"#A87449",12,TOP-32,976,30,10);lights(x);
 return boxes}

export function library(app){const {v,esc,cover,all,open,shareBtn,coverImg}=app;let tab="leido",sel=null;const imgs=new Map();
 const draw=()=>{const list=all.filter(s=>s.status==tab);
  v.innerHTML=`<h1 class="libh">Mi librería</h1><div class="seg">${[["leido","Leídos"],["quiero","Por leer"],["leyendo","Leyendo"]].map(([k,n])=>`<button data-t="${k}" class="${k==tab?"on":""}">${n}</button>`).join("")}</div>
  <canvas id="room" class="room" role="img" aria-label="${esc(list.map(s=>s.books.title).join(", ")||"Repisa vacía")}"></canvas>
  <div id="pick"></div>${list.length?'<button id="shareLib" class="go" disabled>Preparando imagen…</button>':""}`;
  const c=v.querySelector("#room"),pick=v.querySelector("#pick");let boxes=[],height=0;
  // El alto del mueble se calcula para que todo quepa en la pantalla, sin bajar.
  const tall=()=>{if(!height){const view=document.getElementById("scroll"),w=c.clientWidth||360,top=c.getBoundingClientRect().top-(view?.getBoundingClientRect().top||0)+(view?.scrollTop||0);
    height=Math.round(SW*Math.max(300,(view?.clientHeight||innerHeight*.85)-top-(list.length?172:104))/w)}return height};
  const paint=()=>{boxes=scene(c,list,sel,imgs,tall());
   pick.innerHTML=sel?`<button class="card book mini" id="see">${cover(sel.books)}<div><b>${esc(sel.books.title)}</b><br>${esc(sel.books.author)}<br><small>${sel.rating?"★ "+esc(String(sel.rating).replace(".",",")):""} · Toca para abrir</small></div></button>`:`<p class="center">${list.length?"Toca un libro para verlo.":"Esta repisa está vacía todavía."}</p>`;
   const see=pick.querySelector("#see");if(see)see.onclick=()=>open(sel)};
  c.onclick=e=>{const r=c.getBoundingClientRect(),a=(e.clientX-r.left)*c.width/r.width,b=(e.clientY-r.top)*c.height/r.height;
   const hit=[...boxes].reverse().find(q=>a>=q.x&&a<=q.x+q.w&&b>=q.y&&b<=q.y+q.h);if(hit){sel=hit.s;paint()}};
  paint();document.fonts?.load("30px 'DM Serif Display'").then(paint,()=>{});
  const covers=Promise.all(list.slice(0,80).map(async s=>{if(!imgs.has(s))imgs.set(s,await coverImg(s.books))})).then(()=>{if(c.isConnected)paint()});
  v.querySelectorAll("[data-t]").forEach(b=>b.onclick=()=>{tab=b.dataset.t;sel=null;draw()});
  const btn=v.querySelector("#shareLib");if(btn)shareBtn(btn,covers.then(()=>shelfCard(list,tab,app,imgs)),"Mi librería en Bukmi 📚");
 };draw()}

const W=1080,H=1920;
function canvas(bg){const c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");x.fillStyle=bg;x.fillRect(0,0,W,H);x.textAlign="center";return [c,x]}
const toFile=(c,name)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(new File([b],name,{type:"image/png"})):no(new Error("sin imagen")),"image/png"));
function footer(x,logo){if(!logo)return;const h=200,w=h*logo.width/logo.height;x.drawImage(logo,540-w/2,1690,w,h)}

async function shelfCard(list,tab,{loadImg},imgs){const logo=await loadImg("logo.png");await document.fonts?.ready;
 const room=document.createElement("canvas");scene(room,list,null,imgs,1350);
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
