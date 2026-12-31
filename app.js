import {createClient} from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import {SUPABASE_URL,SUPABASE_KEY,GOOGLE} from "./config.js";
import {summary,yearCard,typeCard,typeVideo,yearVideo,finishCard,finishVideo,THEMES,MIN_BOOKS,lookupGenre,estimatePages,FORMATS} from "./resumen.js";
import * as juegos from "./juegos.js";
import * as social from "./social.js";
const $=i=>document.getElementById(i), v=$("v");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const toTop=globalThis.toTop=()=>$("scroll")?.scrollTo(0,0);
const say=t=>{$("msg").textContent=t;if(t)toTop()};
const EST={quiero:"Quiero leer",leyendo:"Estoy leyendo",leido:"Leído",abandonado:"Abandonado"};
const GENRES=["Novela","Romance","Thriller","Policial","Fantasía","Ciencia ficción","Terror","Histórica","Juvenil","Clásicos","Poesía","Biografía","No ficción","Autoayuda","Desarrollo profesional","Cómic y manga"];
const field=(id,label,type="text",val="",extra="")=>`<label>${label}<input id="${id}" type="${type}" value="${esc(val)}" ${extra}></label>`;
const mascot=(t,p="mascota")=>`<div class="brand"><img src="${p}.png" alt="" style="max-width:150px"><p>${t}</p></div>`;
// Pantalla de espera: un tapiz de libritos que se van moviendo como una ola.
const bookWall=text=>`<div class="wall" role="status">${Array.from({length:160},(_,i)=>`<svg viewBox="0 0 24 24" aria-hidden="true" style="--c:${["#176F76","#85CED1","#EAAE92","#6D1F33","#4E98A0"][(i*3+(i/7|0))%5]};--d:${(i%8+(i/8|0))*-0.12}s"><path d="${i%3?"M12 6C10 4 6 4 3 5v14c3-1 7-1 9 1 2-2 6-2 9-1V5c-3-1-7-1-9 1zv14":"M6 4a2 2 0 0 1 2-2h11v17H8a2 2 0 0 0-2 2zm0 17a2 2 0 0 0 2 1h11M10 7h5"}"/></svg>`).join("")}<b><span class="pc">0%</span><span class="bar"><i></i></span><small>${text}</small></b></div>`;
// Cuenta hasta 100. Se queda en 95 mientras el trabajo de verdad no haya terminado.
async function countUp(work){const wall=v.querySelector(".wall");let done=false,p=0;const start=Date.now(),end=work.finally(()=>done=true);
 while(p<100&&wall.isConnected){await new Promise(ok=>setTimeout(ok,40));p=Math.min(done?100:95,Math.round(100*(Date.now()-start)/2600));
  wall.querySelector(".pc").textContent=p+"%";wall.querySelector("i").style.width=p+"%";
  wall.querySelector("small").textContent=p<35?"Contando tus libros…":p<70?"Buscando tu género favorito…":p<100?"Descubriendo tu personalidad…":"¡Listo! ✨"}
 await end;await new Promise(ok=>setTimeout(ok,450))}
const coverSrc=b=>/^https:\/\/((books\.google\.com|[a-z0-9-]+\.mzstatic\.com)\/|clobycotelopez\.cl\/cdn\/)/.test(b.cover_url||"")?b.cover_url:Number(b.cover_id)>0?`https://covers.openlibrary.org/b/id/${Number(b.cover_id)}-M.jpg`:"";
const cover=b=>coverSrc(b)?`<img src="${esc(coverSrc(b))}" alt="">`:`<div class="nocover"></div>`;
if(!SUPABASE_URL.startsWith("https://")){v.innerHTML=mascot("Falta conectar la base de datos. Sigue la guía y completa config.js.","duerme");throw 0}
const sb=createClient(SUPABASE_URL,SUPABASE_KEY);
let me=null, prof=null;
// La foto propia se guarda en el teléfono: se descarga una vez y después aparece al instante.
let myPhoto=null;
async function loadPhoto(path){const key="foto/"+path,cache=await self.caches?.open("bukmi-fotos").catch(()=>null);
 let res=await cache?.match(key);
 if(!res){const {data}=await sb.storage.from("avatars").createSignedUrl(path,3600);if(!data)return"";
  try{res=await fetch(data.signedUrl);if(!res.ok)return data.signedUrl}catch{return data.signedUrl}
  cache?.put(key,res.clone()).catch(()=>{})}
 return URL.createObjectURL(await res.blob())}
function forgetPhoto(){myPhoto=null;self.caches?.delete("bukmi-fotos").catch(()=>{})}
const face=async size=>{if(!prof.avatar)return"";
 if(myPhoto?.path!=prof.avatar)myPhoto={path:prof.avatar,url:loadPhoto(prof.avatar)};
 const url=await myPhoto.url;if(!url){myPhoto=null;return""}
 return `<img src="${esc(url)}" alt="Tu foto de perfil" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover">`};
// Ajuste de la foto: acercar con la barra o con dos dedos, y arrastrar para mover.
async function cropper(file,save,cancel){const img=new Image(),url=URL.createObjectURL(file);img.src=url;await img.decode();URL.revokeObjectURL(url);
 v.innerHTML=`<h2 class="center">Ajusta tu foto</h2><canvas id="crop" width="400" height="400" aria-label="Vista previa de tu foto"></canvas>
 <p class="center">Arrastra para mover</p><label>Acercar<input id="zoom" type="range" min="1" max="4" step="0.01" value="1"></label><button class="go" id="use">Usar esta foto</button><button id="nope">Cancelar</button>`;
 toTop();
 const c=$("crop"),x=c.getContext("2d"),base=400/Math.min(img.width,img.height);let z=1,dx=0,dy=0;const pts=new Map();
 const paint=()=>{const k=base*z,w=img.width*k,h=img.height*k,mx=(w-400)/2,my=(h-400)/2;dx=Math.max(-mx,Math.min(mx,dx));dy=Math.max(-my,Math.min(my,dy));
  x.clearRect(0,0,400,400);x.drawImage(img,200-w/2+dx,200-h/2+dy,w,h)};
 const zoom=n=>{z=Math.max(1,Math.min(4,n));$("zoom").value=z;paint()};
 c.onpointerdown=e=>{c.setPointerCapture?.(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY])};
 c.onpointermove=e=>{const old=pts.get(e.pointerId);if(!old)return;const other=[...pts].find(p=>p[0]!=e.pointerId)?.[1];
  if(other){const d0=Math.hypot(old[0]-other[0],old[1]-other[1]),d1=Math.hypot(e.clientX-other[0],e.clientY-other[1]);if(d0)zoom(z*d1/d0)}
  else{const r=400/c.getBoundingClientRect().width;dx+=(e.clientX-old[0])*r;dy+=(e.clientY-old[1])*r;paint()}
  pts.set(e.pointerId,[e.clientX,e.clientY])};
 c.onpointerup=c.onpointercancel=e=>pts.delete(e.pointerId);
 $("zoom").oninput=()=>zoom(+$("zoom").value);$("nope").onclick=run(cancel);
 $("use").onclick=run(async()=>{$("use").disabled=true;const blob=await new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error("No pude leer la foto")),"image/jpeg",0.85));await save(blob)});
 paint();
}
const ok=({data,error})=>{if(error)throw error;return data};
const run=f=>async e=>{e?.preventDefault?.();say("");try{await f()}catch(x){say("Error: "+(x.message||"inténtalo de nuevo"))}};

// Instagram y Facebook abren los enlaces en su propio navegador: ahí Google no funciona y no se puede instalar.
const EMBEDDED=/Instagram|FBAN|FBAV|FB_IAB/i.test(navigator.userAgent);
function auth(mode="in"){
 $("nav").hidden=true;$("goback").hidden=true;
 const up=mode=="up", rec=mode=="rec";
 v.innerHTML=`<div class="welcome"><img src="logo.png" alt="Bukmi"><p>Una vida. Miles de historias.</p></div>${EMBEDDED?'<div class="panel" id="outside" role="status"><strong>Abre Bukmi en tu navegador 🧭</strong><p>Toca los tres puntitos <b>···</b> de arriba y elige <b>“Abrir en navegador externo”</b>. Así podrás entrar con Google e instalarla.</p></div>':""}<div class="panel edit enter"><h2>${up?"Crea tu cuenta":rec?"Recupera tu clave":"Entra a tu diario"}</h2>${GOOGLE&&!rec&&!EMBEDDED?'<button id="g">Continuar con Google</button><p class="or">o con tu correo</p>':""}<form id="f">
 ${up?field("n","Nombre o apodo","text","","required maxlength=60")+field("u","Usuario (sin @)","text","",'required pattern="[A-Za-z0-9_]{3,20}" autocapitalize="none"')+field("c","País","text","Chile"):""}
 ${field("e","Correo","email","","required autocomplete=email")}
 ${rec?"":field("p","Contraseña (mínimo 8)","password","","required minlength=8")}
 ${up?'<label><input type="checkbox" required> Acepto la <a href="privacidad.html">política de privacidad</a></label>':""}
 <button class="go">${up?"Crear mi cuenta":rec?"Enviar enlace":"Entrar"}</button></form>
 ${mode=="in"?'<button id="r" class="link">Olvidé mi contraseña</button>':""}</div>
 <p class="swap">${up||rec?"¿Ya tienes cuenta?":"¿Primera vez?"} <button id="a" class="link">${up||rec?"Entrar":"Crear cuenta"}</button></p>`;
 if($("g"))$("g").onclick=run(async()=>{ok(await sb.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.origin+location.pathname}}))});
 $("a").onclick=()=>auth(up||rec?"in":"up"); if($("r"))$("r").onclick=()=>auth("rec");
 $("f").onsubmit=run(async()=>{
  const email=$("e").value.trim(), redirect=location.origin+location.pathname;
  if(rec){ok(await sb.auth.resetPasswordForEmail(email,{redirectTo:redirect}));return say("Revisa tu correo para cambiar la contraseña.")}
  if(up){const username=$("u").value.trim().toLowerCase();if(!ok(await sb.rpc("username_free",{u:username})))return say("Ese nombre de usuario ya existe.");
   const d=ok(await sb.auth.signUp({email,password:$("p").value,options:{emailRedirectTo:redirect,data:{username,name:$("n").value,country:$("c").value}}}));
   return say(d.session?"¡Bienvenida a Bukmi!":"Te enviamos un correo. Confírmalo y luego entra.")}
  ok(await sb.auth.signInWithPassword({email,password:$("p").value}));
 });
}
function newPassword(){
 $("nav").hidden=true;$("goback").hidden=true;
 v.innerHTML=`<div class="panel edit enter"><h2>Nueva contraseña</h2><form id="f">${field("p","Contraseña (mínimo 8)","password","","required minlength=8")}<button class="go">Guardar</button></form></div>`;
 $("f").onsubmit=run(async()=>{ok(await sb.auth.updateUser({password:$("p").value}));await home();say("Contraseña actualizada.")});
}
const tabs={home:"Inicio",search:"Buscar",library:"Biblioteca",profile:"Perfil"};
const ICON={home:'<path d="M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10"/>',search:'<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4.5 4.5"/>',
 library:'<path d="M4 4h4v16H4zM8 6h4v14H8zM13.5 6.5l3.8-1 3.7 14-3.8 1zM3 20h18"/>',profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>'};
function nav(k){toTop();$("goback").hidden=true;$("nav").hidden=false;$("nav").innerHTML=Object.entries(tabs).map(([i,n])=>`<button data-k="${i}" class="${i==k?"on":""}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[i]}</svg>${n}</button>`).join("");
 $("nav").querySelectorAll("button").forEach(b=>b.onclick=run(()=>({home,search,library,profile})[b.dataset.k]()))}
const ratings=async books=>{if(!books.length)return{};const {data}=await sb.rpc("book_ratings",{keys:books.map(b=>b.work_key)});
 return Object.fromEntries((data||[]).map(r=>[r.work_key,r]))};
const general=r=>r?`★ ${esc(Number(r.average).toFixed(1).replace(".",","))} en Bukmi (${Number(r.votes)} ${r.votes==1?"calificación":"calificaciones"})`:"";
const mine=async()=>ok(await sb.from("shelves").select("*, books(*)").eq("user_id",me.id));
const pct=s=>{const t=s.pages||s.books.pages;return t?Math.min(100,Math.round(100*s.page/t)):0};
// Quita un libro de «Quiero leer», previa confirmación.
async function unwant(s){if(!confirm(`¿Ya no quieres leer «${s.books.title}»? Se quitará de tu lista.`))return false;
 ok(await sb.from("shelves").delete().eq("user_id",me.id).eq("book_id",s.books.id));return true}
async function list(rows){const gen=await ratings(rows.map(s=>s.books));const box=v.querySelector("#l");if(!box)return;box.innerHTML=rows.map((s,i)=>`<div class="fila"><button class="card book" data-i="${i}">${cover(s.books)}<div style="flex:1"><b>${esc(s.books.title)}</b><br>${esc(s.books.author)}<br><small>${EST[s.status]}${s.rating?" · Tu nota: "+esc(String(s.rating).replace(".",",")):""}${s.spicy>0?" "+"🌶️".repeat(s.spicy):""}</small>${gen[s.books.work_key]?`<br><small>${general(gen[s.books.work_key])}</small>`:""}${s.status=="leyendo"?`<progress max="100" value="${pct(s)}"></progress><small>${pct(s)}%</small>`:""}</div></button>${s.status=="quiero"?`<button class="heart" data-x="${i}" aria-label="Quitar de Quiero leer">✕</button>`:`<button class="heart" data-h="${i}" aria-pressed="${!!s.favorite}" aria-label="Me encantó">${s.favorite?"♥":"♡"}</button>`}</div>`).join("");
 v.querySelectorAll("[data-i]").forEach(b=>b.onclick=run(()=>detail(rows[b.dataset.i])));
 v.querySelectorAll("[data-x]").forEach(b=>b.onclick=run(async()=>{const s=rows[b.dataset.x];if(await unwant(s))await library($("f").value)}));
 v.querySelectorAll("[data-h]").forEach(b=>b.onclick=run(async()=>{const s=rows[b.dataset.h],favorite=!s.favorite;b.disabled=true;
  try{ok(await sb.from("shelves").update({favorite}).eq("user_id",me.id).eq("book_id",s.books.id));s.favorite=favorite;b.textContent=favorite?"♥":"♡";b.setAttribute("aria-pressed",favorite)}finally{b.disabled=false}}))}
const seen=y=>{try{return localStorage.getItem("bukmi-type-"+me.id)==y}catch{return false}};
// Años: cada libro leído cuenta en el año en que se terminó. «Antes» queda sin fecha y solo sale en «Todos».
const thisYear=()=>new Date().getFullYear(), today=()=>new Date().toLocaleDateString("sv");
const WHEN=()=>[["hoy","Hoy"],["pasado",`En ${thisYear()-1}`],["antes","Antes"]];
const whenDate=k=>k=="antes"?null:k=="pasado"?`${thisYear()-1}-12-31`:today();
let libYear="";
const newYearSeen=y=>{try{return localStorage.getItem("bukmi-year-"+me.id)==y}catch{return true}};
async function home(){nav("home");last=home;const all=await mine();
 const by=k=>all.filter(s=>s.status==k),now=by("leyendo"),read=by("leido").sort((a,b)=>String(b.finished||"").localeCompare(String(a.finished||""))),want=by("quiero");
 const y=String(new Date().getFullYear()),n=read.filter(s=>s.finished?.startsWith(y)).length,q=Math.min(100,Math.round(100*n/prof.goal));
 const pic=await face(56),rows=[],got=(await sb.rpc("my_recs")).data,recs=Array.isArray(got)?got:[];
 const key=s=>rows.push(s)-1;
 const tile=s=>`<button class="mini" data-i="${key(s)}">${coverSrc(s.books)?cover(s.books):`<div class="nocover">${esc(s.books.title)}</div>`}<small>${s.rating?"★ "+esc(String(s.rating).replace(".",",")):esc(s.books.title)}${s.spicy>0?" "+"🌶️".repeat(s.spicy):""}</small></button>`;
 const shelf=(title,list)=>list.length?`<h2>${title}</h2><div class="shelf">${list.slice(0,12).map(tile).join("")}</div>`:"";
 const left=prof.goal-n;
 const icon=d=>`<span><svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg></span>`;
 const quick=[["wishlist","Deseos",'<path d="M4 11h16v10H4zM2 7h20v4H2zM12 7v14M12 7C9 7 7 6 7 4.500C7 2 11 2 12 7c1-5 5-5 5-2.500C17 6 15 7 12 7"/>'],
  ["battle","Batallas",'<path d="M4 4l12 12M20 4L8 16M4 4v3.500M4 4h3.500M20 4v3.500M20 4h-3.500M5 14l5 5M19 14l-5 5M7 17l-3 3M17 17l3 3"/>'],
  ["shelves","Librería",ICON.library],["wrapped","Mi año",'<path d="M5 21v-8M12 21V4M19 21v-12"/>']];
 // Diciembre y enero son la temporada del resumen: banner grande con las portadas del año.
 const month=new Date().getMonth(),season=String(month==0?y-1:y),done=read.filter(s=>s.finished?.startsWith(season)),miss=MIN_BOOKS-done.length;
 const covers=done.filter(s=>coverSrc(s.books)).slice(0,4).map(s=>cover(s.books)),peek=covers.join("")+"<i></i>".repeat(4-covers.length);
 const banner=(month==11||(month==0&&miss<=0))?`<button class="season" id="season"><span class="fan" aria-hidden="true">${peek}</span><b>✨ ${miss>0?`Tu ${season} en libros te espera`:`Tu ${season} en libros<br>ya está listo`}</b><small>${miss>0?`Agrega ${miss==1?"1 libro leído más":miss+" libros leídos"} para descubrirlo →`:"Descubre tu personalidad lectora →"}</small></button>`:"";
 const welcome=month==0&&!newYearSeen(y)&&read.some(s=>s.finished?.startsWith(String(y-1)));
 v.innerHTML=`<header class="hola"><h1>Hola, ${esc((prof.name||prof.username).split(" ")[0])} 👋</h1><button data-go="profile" aria-label="Mi perfil">${pic||'<img src="mascota.png" alt="">'}</button></header>
 ${welcome?`<form class="panel center" id="newyear"><b>🥂 ¡Feliz ${y}! Tu ${y-1} quedó guardado 📚</b><p>¿Cuántos libros quieres leer este año?</p><input id="ny" type="number" min="1" max="1000" inputmode="numeric" value="${Number(prof.goal)}" aria-label="Libros en ${y}"><button class="go">Guardar mi meta</button></form>`:""}
 ${banner||`${n<MIN_BOOKS?`<section class="panel unlock"><b>✨ Descubre tu personalidad lectora</b><p>${n?`Llevas ${n} de ${MIN_BOOKS} libros leídos.`:`Agrega ${MIN_BOOKS} libros que hayas leído este año.`}</p><progress max="${MIN_BOOKS}" value="${n}"></progress><button class="go" data-go="search">Agregar un libro que leí</button></section>`
 :!seen(y)?`<section class="panel unlock center"><b>🎉 ¡Tu personalidad lectora está lista!</b><button class="go" data-go="wrapped">Descubrirla</button></section>`:""}`}
 <h2>${now.length?"Continúa leyendo":"Tu próxima lectura"}</h2>
 <div id="l">${now.map(s=>`<section class="panel reading">${cover(s.books)}<div><b>${esc(s.books.title)}</b><small>${esc(s.books.author)}</small><progress max="100" value="${pct(s)}"></progress><small>${pct(s)}% completado</small><button data-i="${key(s)}">Registrar progreso</button></div></section>`).join("")}</div>
 ${now.length?"":'<section class="panel center"><p>No estás leyendo nada todavía.</p><button class="go" data-go="search">Buscar mi próximo libro</button></section>'}
 <section class="panel meta"><div><small>Tu meta lectora ${y}</small><b>${n} de ${Number(prof.goal)} libros</b><small>${left<=0?"¡La cumpliste! 🎉":left==1?"¡Solo te queda uno!":`Te faltan ${left} libros`}</small></div><div class="pring" style="--q:${q}%"><span>${q}%</span></div></section>
 <div class="quick">${quick.map(([go,t,d])=>`<button data-go="${go}">${icon(d)}${t}</button>`).join("")}</div>
 ${recs.length?`<h2>💌 Te recomendaron</h2>${recs.map((r,i)=>`<div class="rec card"><button type="button" class="recbook" data-rec="${i}">${cover(r)}<span><b>${esc(r.title)}</b><small>${esc(r.author)}</small><small class="from">De ${esc(r.sender.split(" ")[0])}${r.message?": “"+esc(r.message)+"”":""}</small></span></button><button type="button" class="recx" data-recx="${i}" aria-label="Quitar recomendación">✕</button></div>`).join("")}`:""}
 <button class="panel foryou" data-go="foryou"><span><b>Para ti</b><small>Libros que te pueden gustar</small></span><i>›</i></button>
 ${shelf("Últimos leídos",read.filter(s=>s.finished?.startsWith(y)))}${shelf("Quiero leer",want)}`;
 v.querySelectorAll("[data-i]").forEach(b=>b.onclick=run(()=>detail(rows[b.dataset.i])));
 if($("newyear"))$("newyear").onsubmit=run(async e=>{const goal=Math.max(1,Math.min(1000,+$("ny").value||12));
  ok(await sb.from("profiles").update({goal}).eq("id",me.id));prof.goal=goal;try{localStorage.setItem("bukmi-year-"+me.id,y)}catch{}await home()});
 v.querySelectorAll("[data-rec]").forEach(b=>b.onclick=run(()=>{const {work_key,title,author,cover_id,cover_url}=recs[b.dataset.rec];return add({work_key,title,author,cover_id,cover_url},home)}));
 v.querySelectorAll("[data-recx]").forEach(b=>b.onclick=run(async()=>{ok(await sb.from("recs").delete().eq("id",recs[b.dataset.recx].id));await home()}));
 if($("season"))$("season").onclick=run(()=>miss>0?search():wrapped(season));
 v.querySelectorAll("[data-go]").forEach(b=>b.onclick=run(()=>({search,library,profile,wishlist,wrapped,shelves,battle,passport,foryou:forYou})[b.dataset.go]()))}
// Lista de deseos: se eligen libros «quiero leer» y se comparten como mensaje o imagen.
async function wishCard(title,books){const [logo,pics]=await Promise.all([loadImg("logo.png"),Promise.all(books.slice(0,7).map(coverImg))]);await document.fonts?.ready;
 const make=withPics=>{const c=document.createElement("canvas");c.width=1080;c.height=1920;const x=c.getContext("2d");
  x.fillStyle="#F2D6C8";x.fillRect(0,0,1080,1920);x.textAlign="center";x.fillStyle="#176F76";x.font="110px sans-serif";x.fillText("🎁",540,170);x.font="70px 'DM Serif Display',serif";x.fillText(title,540,290,960);
  books.slice(0,7).forEach((b,i)=>{const y=350+i*176,pic=withPics&&pics[i];x.fillStyle="#F7F5F0";x.fillRect(70,y,940,160);x.fillStyle="#176F76";x.fillRect(90,y+10,93,140);
   if(pic){const k=Math.max(93/pic.width,140/pic.height),w=93/k,h=140/k;x.drawImage(pic,(pic.width-w)/2,(pic.height-h)/2,w,h,90,y+10,93,140)}else{x.font="50px sans-serif";x.fillText("📖",136,y+97)}
   x.textAlign="left";x.fillStyle="#202829";x.font="44px 'DM Serif Display',serif";x.fillText(b.title,210,y+72,775);x.font="32px 'DM Sans',sans-serif";x.fillText(b.author,210,y+122,775);x.textAlign="center"});
  if(books.length>7){x.fillStyle="#202829";x.font="36px 'DM Sans',sans-serif";x.fillText(`y ${books.length-7} más`,540,1625)}
  if(logo){const h=220,w=h*logo.width/logo.height;x.drawImage(logo,540-w/2,1660,w,h)}
  return new Promise((ok,no)=>{try{c.toBlob(b=>b?ok(new File([b],"bukmi-lista-de-deseos.png",{type:"image/png"})):no(),"image/png")}catch(e){no(e)}})};
 return make(true).catch(()=>make(false))}
async function wishlist(){nav("library");back();const want=(await mine()).filter(s=>s.status=="quiero").map(s=>s.books);
 if(!want.length){v.innerHTML=`<h1>🎁 Mi lista de deseos</h1>${mascot("Agrega libros como «Quiero leer» y aquí armas tu lista.","duerme")}<button class="go" id="add">Buscar libros</button>`;$("add").onclick=run(search);return}
 v.innerHTML=`<h1>🎁 Mi lista de deseos</h1><p>Elige los libros que te gustaría recibir.</p>${field("wt","Título","text","Mi lista de deseos","maxlength=40")}
 ${want.map((b,i)=>`<label class="card wish">${cover(b)}<div><b>${esc(b.title)}</b><br><small>${esc(b.author)}</small></div><input type="checkbox" data-w="${i}" checked></label>`).join("")}
 <div class="row"><a class="btn wsp" id="wsp" target="_blank" rel="noopener">WhatsApp</a><button type="button" id="share" disabled>Preparando imagen…</button></div>`;
 toTop();let version=0,timer;
 const update=()=>{const n=++version,books=want.filter((b,i)=>v.querySelector(`[data-w="${i}"]`).checked),title=$("wt").value.trim()||"Mi lista de deseos";
  const msg=`🎁 ${title}\nEstos libros me encantaría tener:\n\n${books.map(b=>"📖 "+b.title+(b.author?" — "+b.author:"")).join("\n")}\n\nHecha en Bukmi 💛`;
  const link=$("wsp"),btn=$("share");btn.disabled=true;btn.onclick=null;btn.textContent=books.length?"Preparando imagen…":"Elige un libro";
  if(books.length)link.href="https://wa.me/?text="+encodeURIComponent(msg);else link.removeAttribute("href");
  clearTimeout(timer);if(books.length)timer=setTimeout(()=>wishCard(title,books).then(file=>{if(n==version&&btn.isConnected)shareBtn(btn,Promise.resolve(file),title)},()=>{btn.textContent="Imagen no disponible"}),400)};
 v.querySelectorAll("[data-w]").forEach(x=>x.onchange=update);$("wt").oninput=update;update();
}
const wishButton='<button class="wishbtn" data-go="wishlist">🎁 Mi lista de deseos</button>';
async function library(f="todos"){nav("library");last=library;const all=await mine();
 v.innerHTML=`<h1>Mi biblioteca</h1>${gameButtons}${wishButton}<select id="f">${Object.entries({todos:"Todos",favoritos:"♥ Me encantaron",...EST}).map(([k,n])=>`<option value="${k}" ${k==f?"selected":""}>${n}</option>`).join("")}</select><div id="l"></div>${all.length?"":mascot("Tu biblioteca todavía duerme.","duerme")}`;
 v.querySelectorAll("[data-go]").forEach(b=>b.onclick=run(()=>({shelves,battle,passport,wishlist})[b.dataset.go]()));
 $("f").onchange=run(()=>library($("f").value));
 // El año solo separa los leídos: «Quiero leer» y «Leyendo» pasan de un año a otro.
 const now=String(thisYear()),byYear=f=="todos"||f=="leido",year=libYear||now;
 if(byYear&&all.length){const years=[...new Set([now,...all.filter(s=>s.status=="leido"&&s.finished).map(s=>s.finished.slice(0,4))])].sort().reverse().slice(0,3);
  $("l").insertAdjacentHTML("beforebegin",`<p><small>Leídos en:</small></p><div class="seg" id="years">${[...years,"todos"].map(y=>`<button type="button" data-y="${y}" class="${y==year?"on":""}">${y=="todos"?"Todos":y}</button>`).join("")}</div>`);
  v.querySelectorAll("[data-y]").forEach(b=>b.onclick=run(()=>{libYear=b.dataset.y;return library(f)}))}
 const rows=all.filter(s=>(f=="todos"||(f=="favoritos"?s.favorite:s.status==f))&&(!byYear||year=="todos"||s.status!="leido"||s.finished?.startsWith(year)));
 if(all.length&&byYear&&year!="todos"&&!rows.some(s=>s.status=="leido"))$("l").insertAdjacentHTML("beforebegin",`<p class="center">Tu ${year} empieza aquí ✨ Todavía no terminas ningún libro.</p>`);
 list(rows)}
const norm=t=>String(t||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/\(.*?\)/g,"").replace(/[^a-z0-9]+/g," ").trim();
const pagesOk=n=>n>0&&n<=20000?Math.round(n):null;
const getJson=async url=>{const r=await fetch(url,{signal:AbortSignal.timeout?.(8000)});if(!r.ok)throw new Error(r.status);return r.json()};
const book=(work_key,title,author,extra)=>({work_key,title:String(title||"").slice(0,300),author:String(author||"").slice(0,200),...extra});
// Libros que los catálogos no traen; se agregan a mano aquí, solo con títulos comprobados.
const EXTRA=[["cote-1","Tú tampoco eras para mí","127-1-CLO-Tu-Tampoco-Eras-Para-Mi.jpg?v=1690475325"],["cote-2","Discúlpame, fue un error","128-1-CLO-Disculpame-Fue-Un-Error.jpg?v=1690474708"],["cote-3","Hasta que la muerte nos separe","130-1-CLO-Hasta-Que-La-Muerte-Nos-Separe.jpg?v=1690817483"],["cote-4","Explicit","172-1-CLO-Explicit.jpg?v=1757686965"],["cote-5","Separados","Mockup_Separados_2.png?v=1757686831"],["cote-6","La versión que inventaron de mí","42BE3835-BEA7-437B-BB17-BEB052DCF7AF.png?v=1793828862"]].map(([k,t,f])=>[k,t,"Cote López",`https://clobycotelopez.cl/cdn/shop/files/${f}&width=533`]);
const sources=[
 async(q,isbn)=>isbn?[]:EXTRA.filter(([,t,a])=>norm(t+" "+a).includes(norm(q))||norm(q).includes(norm(a))).map(([k,t,a,cover_url])=>book("bukmi:"+k,t,a,{cover_url})),
 async(q,isbn)=>((await getJson("https://www.googleapis.com/books/v1/volumes?maxResults=20&printType=books&q="+encodeURIComponent(isbn?"isbn:"+isbn:q))).items||[]).map(({id,volumeInfo:i})=>
  book("g:"+id,i.title,i.authors?.[0],{pages:pagesOk(i.pageCount),cover_url:i.imageLinks?.thumbnail?.replace(/^http:/,"https:")||null})),
 async(q,isbn)=>isbn?[]:(await getJson("https://itunes.apple.com/search?media=ebook&country=cl&limit=15&term="+encodeURIComponent(q))).results.map(i=>
  book("a:"+i.trackId,i.trackName,i.artistName,{cover_url:i.artworkUrl100?.replace("100x100","300x300")||null})),
 async q=>(await getJson("https://openlibrary.org/search.json?limit=20&lang=es&fields=key,title,author_name,cover_i,number_of_pages_median,editions,editions.title,editions.cover_i&q="+encodeURIComponent(q))).docs.map(d=>
  book(d.key,d.editions?.docs?.[0]?.title||d.title,d.author_name?.[0],{cover_id:d.editions?.docs?.[0]?.cover_i||d.cover_i||null,pages:pagesOk(d.number_of_pages_median)}))];
// «Para ti»: otros libros de las autoras y autores que más te han gustado.
const bare=t=>norm(String(t||"").split(":")[0]);
async function byAuthor(name){
 try{const got=(await getJson("https://itunes.apple.com/search?media=ebook&country=cl&attribute=authorTerm&limit=50&term="+encodeURIComponent(name))).results.map(i=>
   book("a:"+i.trackId,i.trackName,i.artistName,{cover_url:i.artworkUrl100?.replace("100x100","300x300")||null,date:i.releaseDate||""}));if(got.length)return got}catch{}
 return ((await getJson("https://www.googleapis.com/books/v1/volumes?maxResults=30&printType=books&langRestrict=es&q="+encodeURIComponent(`inauthor:"${name}"`))).items||[]).map(({id,volumeInfo:i})=>
  book("g:"+id,i.title,i.authors?.[0],{cover_url:i.imageLinks?.thumbnail?.replace(/^http:/,"https:")||null,date:i.publishedDate||""}))}
async function forYou(){nav("home");back();const all=await mine(),score=new Map();
 for(const s of all){const name=s.books.author;if(!norm(name)||s.status=="quiero")continue;const r=Number(s.rating)||0;
  const points=s.favorite?3:r>=4?2:(r&&r<3)||s.status=="abandonado"?-2:1;score.set(name,(score.get(name)||0)+points)}
 const authors=[...score].filter(a=>a[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,4).map(a=>a[0]);
 v.innerHTML=`<h1>✨ Para ti</h1>${authors.length?'<p>Otros libros de quienes más te han gustado, los más nuevos primero.</p><div id="rec"><p>Buscando…</p></div>':mascot("Marca algunos libros como leídos y aquí aparecen sugerencias.","duerme")}`;
 if(!authors.length)return;toTop();const box=$("rec"),owned=new Set(all.map(s=>bare(s.books.title)));
 const got=await Promise.allSettled(authors.map(byAuthor));if(!box.isConnected)return;
 const found=[],html=authors.map((name,i)=>{const seen=new Set();
  const list=(got[i].value||[]).filter(b=>{const k=bare(b.title),a=norm(b.author),n=norm(name);if(!k||!a||!(a.includes(n)||n.includes(a))||owned.has(k)||seen.has(k))return false;seen.add(k);return true})
   .sort((a,b)=>b.date.localeCompare(a.date)).slice(0,10);
  return list.length?`<h2>${esc(name)}</h2><div class="shelf">${list.map(({date,...b})=>`<button class="mini" data-r="${found.push(b)-1}">${coverSrc(b)?cover(b):`<div class="nocover">${esc(b.title)}</div>`}<small>${esc(b.title)}</small></button>`).join("")}</div>`:""}).join("");
 box.innerHTML=html?html+"<p><small>Toca un libro para verlo y guardarlo.</small></p>":got.every(g=>g.status=="rejected")?"<p>Los catálogos no respondieron. Inténtalo en un rato.</p>":"<p>No encontré libros nuevos de tus autoras por ahora.</p>";
 box.querySelectorAll("[data-r]").forEach(b=>b.onclick=run(()=>add(found[b.dataset.r],forYou)));
}
async function findBooks(q){
 const digits=q.replace(/[\s-]/g,""), isbn=/^(\d{13}|\d{9}[\dXx])$/.test(digits)?digits:"";
 const got=await Promise.allSettled(sources.map(f=>f(q,isbn)));
 if(got.slice(1).every(g=>g.status=="rejected")&&!got[0].value?.length)throw new Error("Los catálogos no respondieron");
 const seen=new Map();
 for(const b of got.flatMap(g=>g.value||[])){if(!b.title)continue;const k=norm(b.title)+"|"+norm(b.author),old=seen.get(k);
  if(!old||(!coverSrc(old)&&coverSrc(b)))seen.set(k,b)}
 const hit=b=>norm(b.title).includes(norm(q))?0:1;
 return [...seen.values()].sort((a,b)=>hit(a)-hit(b)).slice(0,25);
}
function search(again=""){nav("search");last=search;
 v.innerHTML=`<header class="find"><h1>¿Qué vas a leer? ✨</h1><form id="f" role="search"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON.search}</svg><input id="q" type="search" placeholder="Título, autora o ISBN" aria-label="Título, autor o ISBN" enterkeyhint="search" required><button aria-label="Buscar">→</button></form></header>
 <div id="hints"></div><div id="r" class="grid" aria-live="polite"></div>
 <details class="card" id="manual"><summary>✍️ ¿No aparece? Agrégalo a mano</summary><form id="m">${field("t","Título","text","","required maxlength=300")}${field("au","Autor")}<button class="go">Agregar</button></form></details>
 <p class="center"><small>Catálogos: Google Books, Apple Books y Open Library.</small></p>`;
 $("m").onsubmit=run(()=>add({work_key:"manual:"+crypto.randomUUID(),title:$("t").value.trim(),author:$("au").value.trim()},null,true));
 const go=run(async()=>{const q=$("q").value.trim(),box=$("r");if(!q)return;$("q").blur();$("hints").hidden=true;
  box.innerHTML='<div class="skel"></div>'.repeat(4);let found,gen;
  try{found=await findBooks(q);gen=await ratings(found)}catch(e){box.innerHTML="";throw e}
  if(!box.isConnected||q!=$("q").value.trim())return;
  last=()=>search(q);
  box.innerHTML=found.map((b,i)=>`<button class="hit" data-i="${i}">${coverSrc(b)?cover(b):`<div class="nocover">${esc(b.title)}</div>`}<b>${esc(b.title)}</b><small>${esc(b.author)}</small>${gen[b.work_key]?`<small>${general(gen[b.work_key])}</small>`:""}<span>Ver</span></button>`).join("")||`<div class="none">${mascot("No encontré ese libro. Puedes agregarlo a mano.","duerme")}</div>`;
  if(!found.length){$("manual").open=true;$("t").value=q}
  box.querySelectorAll("[data-i]").forEach(e=>e.onclick=run(()=>add(found[e.dataset.i])))});
 $("f").onsubmit=go;
 $("q").oninput=()=>{if(!$("q").value){$("r").innerHTML="";$("hints").hidden=false}};
 if(again){$("q").value=again;go()}
 // accesos rápidos a las autoras que ya están en la biblioteca
 else mine().then(all=>{const box=$("hints"),names=[...new Set(all.map(s=>s.books.author).filter(Boolean))].slice(0,8);if(!box||!names.length)return;
  box.innerHTML=`<p>Más de quienes ya lees</p><div class="chiprow">${names.map(n=>`<button type="button">${esc(n)}</button>`).join("")}</div>`;
  box.querySelectorAll("button").forEach(c=>c.onclick=()=>{$("q").value=c.textContent;go()})}).catch(()=>{});
}
// Tocar un libro solo lo muestra: se guarda cuando la persona elige.
// Recomendar dentro de Bukmi a las personas que sigues; les aparece en su inicio.
async function recommend(b){const box=$("inapp");if(!box)return;
 const ids=ok(await sb.from("follows").select("followed").eq("follower",me.id)).map(f=>f.followed);
 const people=ids.length?ok(await sb.from("profiles").select("id,name").in("id",ids)):[];if(!box.isConnected)return;
 if(!people.length){box.innerHTML="<p><small>Sigue a alguien en Comunidad para recomendarle libros aquí.</small></p>";return}
 box.innerHTML=`<p><b>En Bukmi</b></p><div class="known" role="group" aria-label="¿A quién?">${people.map(p=>`<button type="button" data-to="${p.id}" aria-pressed="false">${esc((p.name||"Sin nombre").split(" ").slice(0,2).join(" "))}</button>`).join("")}</div><input id="recmsg" maxlength="140" placeholder="Mensaje (opcional): te va a encantar…" aria-label="Mensaje opcional"><button type="button" class="go" id="recsend" disabled>Enviar recomendación</button><p><small id="recok" role="status"></small></p>`;
 const send=$("recsend"),picked=()=>[...box.querySelectorAll("[data-to].on")];
 box.querySelectorAll("[data-to]").forEach(p=>p.onclick=()=>{p.setAttribute("aria-pressed",p.classList.toggle("on"));send.disabled=!picked().length});
 send.onclick=run(async()=>{send.disabled=true;const message=$("recmsg").value.trim(),chosen=picked();
  for(const p of chosen){const {error}=await sb.from("recs").insert({to_id:p.dataset.to,book_id:b.id,message});if(error&&error.code!="23505"){send.disabled=false;throw error}}
  chosen.forEach(p=>{p.classList.remove("on");p.setAttribute("aria-pressed",false)});$("recmsg").value="";$("recok").textContent="¡Enviado! 💌 Le aparecerá en su inicio."})}
async function add(b,from,direct){
 const found=ok(await sb.from("books").select("*").eq("work_key",b.work_key).maybeSingle());
 const mineAlready=found&&ok(await sb.from("shelves").select("*, books(*)").eq("user_id",me.id).eq("book_id",found.id).maybeSingle());
 if(mineAlready)return detail(mineAlready);
 const save=async(status,when="hoy")=>{const book=found||ok(await sb.from("books").insert(b).select().single());
  const s=ok(await sb.from("shelves").insert({book_id:book.id,status,...(status=="leido"?{finished:whenDate(when)}:{})}).select("*, books(*)").single());
  await detail(s);say({quiero:"Guardado en «Quiero leer».",leyendo:"Guardado en «Estoy leyendo».",leido:"Guardado en «Leídos». Ponle tu nota."}[status])};
 if(direct)return save("quiero");
 const gen=(await ratings([b]))[b.work_key];back(from);toTop();
 v.innerHTML=`<div class="hero">${cover(b)}<h2>${esc(b.title)}</h2><p>${esc(b.author)}</p>${gen?`<p class="gen">${general(gen)}</p>`:""}</div>
 <button class="go" data-save="quiero">🔖 Quiero leerlo</button><button data-save="leyendo">📖 Lo estoy leyendo</button><button data-save="leido">✅ Ya lo leí</button>
 <p class="center"><small>No se guarda nada hasta que elijas.</small></p>`;
 v.querySelectorAll("[data-save]").forEach(x=>x.onclick=run(async()=>{
  if(x.dataset.save=="leido"){v.querySelectorAll("[data-save]").forEach(y=>y.remove());
   v.querySelector(".hero").insertAdjacentHTML("afterend",`<h3 class="center">¿Cuándo lo terminaste?</h3>${WHEN().map(([k,n])=>`<button type="button" data-when="${k}">${n}</button>`).join("")}`);
   v.querySelectorAll("[data-when]").forEach(w=>w.onclick=run(async()=>{v.querySelectorAll("[data-when]").forEach(y=>y.disabled=true);await save("leido",w.dataset.when)}));return}
  v.querySelectorAll("[data-save]").forEach(y=>y.disabled=true);await save(x.dataset.save)}));
}
const loadImg=(src,cors)=>new Promise(ok=>{const i=new Image();if(cors)i.crossOrigin="anonymous";i.onload=()=>ok(i);i.onerror=()=>ok(null);setTimeout(()=>ok(null),4000);i.src=src});
async function shareCard(b,rating){
 const src=coverSrc(b);
 const [pic,logo]=await Promise.all([src?loadImg(src+(src.includes("?")?"&":"?")+"cb=1",true):null,loadImg("logo.png"),document.fonts?.ready]);
 const c=document.createElement("canvas");c.width=1080;c.height=1920;const x=c.getContext("2d");
 x.fillStyle="#E4F0F1";x.fillRect(0,0,1080,1920);x.textAlign="center";x.fillStyle="#176F76";x.font="72px 'DM Serif Display',serif";x.fillText("Te recomiendo leer",540,190);
 x.fillStyle="#176F76";x.fillRect(260,280,560,840);
 if(pic){const k=Math.max(560/pic.width,840/pic.height),w=560/k,h=840/k;x.drawImage(pic,(pic.width-w)/2,(pic.height-h)/2,w,h,260,280,560,840)}
 else{x.fillStyle="#F7F5F0";x.font="150px serif";x.fillText("📖",540,750)}
 const lines=(text,y,size,max)=>{const out=[""];for(const word of String(text).split(/\s+/)){const t=(out.at(-1)+" "+word).trim();if(x.measureText(t).width<=940||!out.at(-1))out[out.length-1]=t;else out.push(word)}
  if(out.length>max){out.length=max;out[max-1]+="…"}out.forEach((t,i)=>x.fillText(t,540,y+i*size,940));return y+out.length*size};
 x.fillStyle="#202829";x.font="66px 'DM Serif Display',serif";let y=lines(b.title,1230,78,3);
 x.font="42px 'DM Sans',sans-serif";y=lines(b.author,y+5,52,1);
 if(rating){x.fillStyle="#176F76";x.font="700 48px 'DM Sans',sans-serif";x.fillText("Mi nota: ★ "+String(rating).replace(".",",")+" de 5",540,y+40)}
 if(logo){const h=260,w=h*logo.width/logo.height;x.drawImage(logo,540-w/2,1620,w,h)}
 const blob=await new Promise(ok=>c.toBlob(ok,"image/png"));
 return new File([blob],"bukmi-recomendacion.png",{type:"image/png"});
}
function shareBtn(btn,filePromise,msg,label="Compartir imagen"){filePromise.then(file=>{btn.disabled=false;btn.textContent=label;
  btn.onclick=async()=>{if(navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]})}catch(e){if(e.name!="AbortError")say("No se pudo compartir.")}}
   else{const a=document.createElement("a");a.href=URL.createObjectURL(file);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)}}})
 .catch(()=>{btn.textContent="Imagen no disponible"})}
const coverImg=b=>{const src=coverSrc(b);return src?loadImg(src+(src.includes("?")?"&":"?")+"cb=1",true):Promise.resolve(null)};
async function wrapped(year,quiet){nav("home");back();const all=await mine(),now=new Date().getFullYear();
 const years=[...new Set([String(now),...all.filter(s=>s.status=="leido"&&s.finished).map(s=>s.finished.slice(0,4))])].sort().reverse();
 // En enero, mientras el año nuevo no tenga libros, se abre el resumen del que termina.
 const reads=y=>all.some(s=>s.status=="leido"&&s.finished?.startsWith(String(y)));
 year=year||String(new Date().getMonth()==0&&!reads(now)&&reads(now-1)?now-1:now);
 const missing=all.filter(s=>s.status=="leido"&&s.finished?.startsWith(year)&&!s.genre).slice(0,20);
 const genres=Promise.all(missing.map(async s=>{s.genre=await lookupGenre(s.books.title,s.books.author).catch(()=>"");
  if(s.genre)await sb.from("shelves").update({genre:s.genre}).eq("user_id",me.id).eq("book_id",s.book_id)}));
 const counting=estimatePages(all.filter(s=>s.status=="leido"&&s.finished?.startsWith(year))).catch(()=>0);
 const read=all.some(s=>s.status=="leido"&&s.finished?.startsWith(year));
 if(!quiet&&read){v.innerHTML=bookWall("Contando tus libros…");await countUp(Promise.all([genres,counting]));if(!v.querySelector(".wall"))return}else await genres;
 const d=summary(all,year),num=n=>n.toFixed(1).replace(".",",");d.pages=await counting;
 v.innerHTML=`<h1>Mi año lector ✨</h1>${years.length>1?`<select id="yr" aria-label="Año">${years.map(y=>`<option ${y==year?"selected":""}>${y}</option>`).join("")}</select>`:""}
 ${!d.read.length?mascot(`Todavía no tienes libros terminados en ${year}. Márcalos como «Leído» y aquí aparece tu resumen.`,"duerme")+'<button class="go" id="add">Agregar un libro</button>':`
 <section class="goal"><div style="flex:1;text-align:center"><b class="big">${d.read.length}</b><p>${d.read.length==1?"libro leído":"libros leídos"} en ${year}</p></div></section>
 <div class="tiles"><div><b>${d.average?"★ "+num(d.average):"–"}</b><small>promedio</small></div><div><b>${d.favorites}</b><small>favoritos</small></div><div><b>${esc(d.genres[0]?.[0]||"–")}</b><small>tu género</small></div></div>
 ${d.format?`<section class="card book"><span class="bigemoji">${d.format.emoji}</span><div><b>${d.format.title}</b><br>${d.format.text}<br><small>${d.format.mix}</small></div></section>`:""}
 ${d.read.some(s=>!s.format)?`<section class="card center"><b>¿Cómo leíste ${d.read.filter(s=>!s.format).length==1?"el libro que falta":"los "+d.read.filter(s=>!s.format).length+" libros sin formato"}?</b><p><small>Se marcan todos juntos; después puedes cambiar cualquiera en su ficha.</small></p><div class="row three">${Object.entries(FORMATS).map(([k,f])=>`<button data-fm="${k}">${f.emoji}<br><small>${f.name}</small></button>`).join("")}</div></section>`:""}
 ${d.type?`<section class="type"><small>En ${year} fuiste…</small><div class="emoji">${d.type.emoji}</div><h2>${d.type.name}</h2><p>${d.type.text}</p>
 ${d.why.length?`<div class="why"><small>Por qué te salió</small>${d.why.map(w=>`<p>✦ ${esc(w)}</p>`).join("")}</div>`:""}
 ${[["Tu superpoder",d.type.power],["Tu debilidad",d.type.weak],["Tu frase","«"+d.type.phrase+"»"]].map(([a,b])=>`<div><small>${a}</small><br>${b}</div>`).join("")}
 ${d.mix.map(([g,n])=>`<p class="mix">${esc(g)} ${n}%<progress max="100" value="${n}"></progress></p>`).join("")}</section>`:""}
 ${d.type?`<section class="panel center"><h3>Comparte tu personalidad ✨</h3><div class="swatches" role="group" aria-label="Color de tu tarjeta">${Object.entries(THEMES).map(([k,t])=>`<button data-theme="${k}" style="--c:${t.bg}" aria-label="${t.name}" title="${t.name}"><i></i></button>`).join("")}</div><canvas id="anim" class="preview" role="img" aria-label="Tarjeta animada con tu personalidad lectora"></canvas><button id="sv" class="go" disabled>Grabando video…</button><button id="s2" class="link" disabled>Preparando imagen…</button></section>`:""}
 ${d.type?"":`<section class="panel unlock center"><b>🔒 Tu personalidad lectora</b><p>Te ${MIN_BOOKS-d.read.length==1?"falta 1 libro leído":`faltan ${MIN_BOOKS-d.read.length} libros leídos`} en ${year} para descubrirla.</p><progress max="${MIN_BOOKS}" value="${d.read.length}"></progress></section>`}
 ${d.top?`<section class="card book">${cover(d.top.books)}<div><small>Tu libro del año</small><br><b>${esc(d.top.books.title)}</b><br>${esc(d.top.books.author)}</div></section>`:""}
 <section class="panel center"><h3>Comparte tus libros 📚</h3><canvas id="anim1" class="preview" role="img" aria-label="Resumen animado con tus libros del año"></canvas><button id="sv1" class="go" disabled>Preparando video…</button><button id="s1" class="link" disabled>Preparando imagen…</button></section>`}`;
 v.querySelectorAll("[data-fm]").forEach(b=>b.onclick=run(async()=>{const ids=d.read.filter(s=>!s.format).map(s=>s.book_id);b.disabled=true;
  ok(await sb.from("shelves").update({format:b.dataset.fm}).eq("user_id",me.id).in("book_id",ids));await wrapped(year,true)}));
 if($("yr"))$("yr").onchange=run(()=>wrapped($("yr").value));
 if($("add"))$("add").onclick=run(async()=>search());
 if(!d.read.length)return;
 if(d.type)try{localStorage.setItem("bukmi-type-"+me.id,year)}catch{}
 const msg=`Mi ${year} en libros 📚 (desde Bukmi)`;
 const make=async withCovers=>{const logo=await loadImg("logo.png");await document.fonts?.ready;
  const list=[...d.read].sort((a,b)=>(b.rating||0)-(a.rating||0));
  const imgs=await Promise.all(list.map(async(s,i)=>({title:s.books.title,img:withCovers&&i<35?await coverImg(s.books):null})));
  return [await yearCard(d,year,imgs,logo),imgs,logo]};
 const files=make(true).catch(()=>make(false));
 shareBtn($("s1"),files.then(f=>f[0]),msg,"Compartir como foto");
 // Los videos se graban de a uno para no exigirle demasiado al teléfono.
 const ready=(btn,video)=>{if(video)shareBtn(btn,Promise.resolve(video),msg,"Compartir video ✨");else btn.hidden=true};
 const busy=(btn,text)=>{btn.hidden=false;btn.disabled=true;btn.onclick=null;btn.textContent=text};
 let color="nube";try{const c=localStorage.getItem("bukmi-color");if(THEMES[c])color=c}catch{}
 const personality=async()=>{if(!d.type)return;const theme=THEMES[color],box=v.querySelector(".type");
  box.style.cssText=`background:${theme.bg};color:${theme.ink};--box:${theme.box}`;
  v.querySelectorAll("[data-theme]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.theme==color));
  const old=$("anim"),view=old.cloneNode(),sv=$("sv"),s2=$("s2");old.replaceWith(view);busy(sv,"Grabando video…");busy(s2,"Preparando imagen…");
  const [,,logo]=await files;if(!view.isConnected)return;
  typeCard(d,year,null,logo,theme).then(f=>{if(view.isConnected)shareBtn(s2,Promise.resolve(f),msg,"Compartir como foto")});
  const video=await typeVideo(view,d,year,logo,theme);if(view.isConnected)ready(sv,video)};
 v.querySelectorAll("[data-theme]").forEach(b=>b.onclick=run(async()=>{color=b.dataset.theme;try{localStorage.setItem("bukmi-color",color)}catch{}await personality()}));
 const view1=$("anim1"),sv1=$("sv1");
 personality().then(async()=>{const [,imgs,logo]=await files;if(view1.isConnected)ready(sv1,await yearVideo(view1,d,year,imgs,logo))}).catch(()=>{sv1.hidden=true});
}
async function game(name){nav("library");back();const all=await mine();
 const visits=name=="passport"?ok(await sb.from("notes").select("book_id,store").eq("user_id",me.id).neq("store","")):[];
 juegos[name]({v,esc,cover,all,visits,uid:me.id,shareBtn,loadImg,coverImg,open:s=>run(()=>detail(s))()})}
const shelves=()=>game("library"), battle=()=>game("battle"), passport=()=>game("passport");
const KNOWN=["Antártica","Feria Chilena del Libro","Buscalibre","Miralibros","Casa del Libro","Qué Leo","Contrapunto"];
const gameButtons='<div class="row games"><button data-go="shelves">📚 Librería</button><button data-go="battle">⚔️ Batalla</button><button data-go="passport">🛂 Pasaporte</button></div>';
async function detail(s){nav("library");back();const b=s.books;
 const st=ok(await sb.rpc("book_stats",{b:b.id}))[0];
 const gen=(await ratings([b]))[b.work_key];
 const spice=(await sb.rpc("book_spice",{b:b.id})).data?.[0];
 const note=ok(await sb.from("notes").select("body,obtained,store").eq("user_id",me.id).eq("book_id",b.id).maybeSingle());
 const stores=[...new Set(ok(await sb.from("notes").select("store").eq("user_id",me.id).neq("store","")).map(n=>n.store))];
 const svg=d=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
 const ST={quiero:'<path d="M6 3h12v18l-6-4-6 4z"/>',leyendo:'<path d="M12 6C10 4 6 4 3 5v14c3-1 7-1 9 1 2-2 6-2 9-1V5c-3-1-7-1-9 1zv14"/>',leido:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',abandonado:'<path d="M9 6v12M15 6v12"/>'};
 const note0=Number(s.rating)||0;
 v.innerHTML=`<div class="hero">${cover(b)}<h2>${esc(b.title)}</h2><p>${esc(b.author)}</p><p class="gen">${gen?general(gen):"Todavía sin calificaciones. ¡Pon la primera!"}</p>${spice?.votes>0?`<p class="hot">Spicy: ${"🌶️".repeat(Math.round(spice.average))} <small>(${Number(spice.votes)})</small></p>`:""}</div>
 <div class="tiles">${[[ST.leyendo,st.reading,"leyendo"],[ST.leido,st.finished,"lo leyeron"],[ST.quiero,st.wanted,"lo quieren"]].map(([d,n,t])=>`<div>${svg(d)}<b>${Number(n)}</b><small>${t}</small></div>`).join("")}</div>
 ${s.status=="leido"?'<button type="button" class="go" id="story-btn">✨ Crear mi historia de este libro</button>':""}${s.status=="quiero"?'<button type="button" id="unwant">✕ Ya no quiero leerlo</button>':""}<section class="card"><h3>💌 Recomendar este libro</h3><div class="row"><a class="btn wsp" id="wsp" target="_blank" rel="noopener">WhatsApp</a><button type="button" id="share" disabled>Preparando imagen…</button></div><div id="inapp"></div></section>
 <form id="f">
 <h3>¿En qué vas?</h3><div class="states">${Object.entries(EST).map(([k,n])=>`<label><input type="radio" name="s" value="${k}" ${k==s.status?"checked":""}><span>${svg(ST[k])}${n}</span></label>`).join("")}</div>
 <section class="card" id="sec-fm"><h3>¿En qué formato?</h3><div class="states three">${Object.entries(FORMATS).map(([k,f])=>`<label><input type="radio" name="fm" value="${k}" ${k==s.format?"checked":""}><span><i>${f.emoji}</i>${f.name}</span></label>`).join("")}</div></section>
 <section class="card" id="sec-when"><h3>¿Cuándo lo terminaste?</h3><div class="states three">${WHEN().map(([k,n])=>`<label><input type="radio" name="when" value="${k}" ${k=="hoy"?"checked":""}><span>${n}</span></label>`).join("")}</div></section>
 <section class="card" id="sec-ob"><h3>📍 ¿Dónde lo conseguiste?</h3><div class="states three">${[["libreria","🏪","Librería"],["biblioteca","🏛️","Biblioteca"],["prestamo","🤝","Préstamo"],["regalo","🎁","Regalo"]].map(([k,e,n])=>`<label><input type="radio" name="ob" value="${k}" ${k==note?.obtained?"checked":""}><span><i>${e}</i>${n}</span></label>`).join("")}</div>
  <div id="storebox">${field("store","¿Qué librería o tienda online?","text",note?.store||"",'maxlength=60 list="stores" placeholder="Nombre de la librería" autocomplete="off"')}<div class="known" role="group" aria-label="Librerías conocidas">${[...new Set([...stores,...KNOWN])].map(n=>`<button type="button" data-store="${esc(n)}">${esc(n)}</button>`).join("")}</div><datalist id="stores">${stores.map(n=>`<option value="${esc(n)}">`).join("")}</datalist><small>Suma un sello en tu pasaporte lector 🛂</small></div><small>Solo tú lo ves en la app.</small></section>
 <section class="card" id="sec-pg"><h3>Tu avance</h3><progress id="bar" max="100" value="0"></progress><p id="pct" class="center"></p><div class="row">${field("pg","Página actual","number",s.page||"",'min=0 inputmode="numeric"')}${field("tp","Páginas totales","number",s.pages||b.pages||"",'min=1 max=20000 inputmode="numeric"')}</div></section>
 <section class="card center" id="sec-ra"><h3>Tu nota</h3><div class="stars" aria-hidden="true">★★★★★<i id="fill">★★★★★</i></div><p id="num"></p><input id="ra" type="range" min="0" max="5" step="0.1" value="${note0}" aria-label="Tu nota de 0,5 a 5 estrellas"></section>
 <section class="card" id="sec-dt"><h3>Fechas</h3><div class="row">${field("st","Inicio","date",s.started||"")}${field("en","Término","date",s.finished||"")}</div></section>
 <section class="card" id="sec-sp"><h3>¿Qué tan spicy? 🌶️</h3><div class="states four">${["Nada","🌶️","🌶️🌶️","🌶️🌶️🌶️"].map((n,i)=>`<label><input type="radio" name="sp" value="${i}" ${i==(s.spicy||0)?"checked":""}><span>${n}</span></label>`).join("")}</div></section>
 <label class="fav"><input type="checkbox" id="fa" ${s.favorite?"checked":""}><span></span></label>
 <section class="card"><h3>Reseña</h3><textarea id="rv" rows="3" maxlength="3000" placeholder="¿Qué te pareció?" aria-label="Reseña">${esc(s.review)}</textarea><small>La ven otras personas si tu perfil es público.</small></section>
 <section class="card"><h3>🔒 Mi diario</h3><textarea id="no" rows="4" maxlength="5000" placeholder="Frases, emociones, recuerdos…" aria-label="Diario privado">${esc(note?.body)}</textarea><small>Solo tú lo ves en la app.</small></section>
 <button class="go">Guardar</button></form><button id="del" class="quiet">Quitar de mi biblioteca</button>`;
 const paint=()=>{const k=v.querySelector("[name=s]:checked").value;
  $("sec-fm").hidden=k=="quiero";$("sec-pg").hidden=k!="leyendo"&&k!="abandonado";$("sec-ra").hidden=$("sec-sp").hidden=k=="quiero";$("sec-ob").hidden=k=="quiero"||["digital","audio"].includes(v.querySelector("[name=fm]:checked")?.value);$("storebox").hidden=v.querySelector("[name=ob]:checked")?.value!="libreria";v.querySelectorAll("[data-store]").forEach(b=>b.classList.toggle("on",b.dataset.store==$("store").value));$("sec-dt").hidden=k=="quiero";$("sec-when").hidden=k!="leido"||s.status=="leido"||!!$("en").value;
  const t=+$("tp").value,q=t?Math.min(100,Math.round(100*(+$("pg").value||0)/t)):0;$("bar").value=q;$("pct").textContent=t?q+"% leído":"Escribe las páginas totales para ver tu avance";
  let n=+$("ra").value;if(n>0&&n<.5)$("ra").value=n=.5;$("fill").style.width=n*20+"%";$("num").textContent=n?n.toFixed(1).replace(".",",")+" de 5":"Desliza para poner tu nota"};
 v.querySelectorAll("[data-store]").forEach(b=>b.onclick=()=>{$("store").value=b.dataset.store;paint()});
 $("f").oninput=$("f").onchange=paint;paint();
 const msg=`Te recomiendo leer «${b.title}»${b.author?" de "+b.author:""} 📚${note0?` Yo le puse ★ ${String(note0).replace(".",",")} de 5.`:""} (desde Bukmi)`;
 $("wsp").href="https://wa.me/?text="+encodeURIComponent(msg);
 recommend(b).catch(()=>{});
 shareBtn($("share"),shareCard(b,note0).catch(()=>shareCard({...b,cover_id:null,cover_url:null},note0)),msg);
 $("f").onsubmit=run(async()=>{const rating=+$("ra").value||null;
  const status=v.querySelector("[name=s]:checked").value,finishedNow=status=="leido"&&s.status!="leido";
  ok(await sb.from("shelves").update({status,format:v.querySelector("[name=fm]:checked")?.value||"",page:+$("pg").value||0,pages:+$("tp").value||null,started:$("st").value||null,finished:$("en").value||(finishedNow?whenDate(v.querySelector("[name=when]:checked")?.value):null),rating,favorite:$("fa").checked,review:$("rv").value,spicy:status=="quiero"?0:+v.querySelector("[name=sp]:checked")?.value||0}).eq("user_id",me.id).eq("book_id",b.id));
  const obtained=$("sec-ob").hidden?"":v.querySelector("[name=ob]:checked")?.value||"";
  ok(await sb.from("notes").upsert({user_id:me.id,book_id:b.id,body:$("no").value,obtained,store:obtained=="libreria"?$("store").value.trim():""}));
  if(finishedNow)return finished(b.id,true);await library();say("Guardado.")});
 if($("story-btn"))$("story-btn").onclick=run(()=>finished(b.id));
 if($("unwant"))$("unwant").onclick=run(async()=>{if(await unwant(s)){await library();say("Quitado de «Quiero leer».")}});
 $("del").onclick=run(async()=>{if(!confirm("¿Quitar este libro y tu diario sobre él?"))return;ok(await sb.from("shelves").delete().eq("user_id",me.id).eq("book_id",b.id));await library()});
}
// Historia para compartir cuando terminas un libro.
const WORDS=["Me destruyó 😭","Obsesión total 🔥","Me encantó 💘","No pude soltarlo","Me dejó pensando","Meh 😐"];
async function finished(bookId,isNew){nav("library");
 const s=ok(await sb.from("shelves").select("*, books(*)").eq("user_id",me.id).eq("book_id",bookId).single());
 back(()=>detail(s));
 v.innerHTML=`<h1 class="center">${isNew?"¡Terminaste un libro! 🎉":"Tu historia ✨"}</h1><p class="center">¿Qué te pareció en pocas palabras?</p>
 <div class="chips words">${WORDS.map((w,i)=>`<label><input type="radio" name="word" value="${esc(w)}" ${i==2?"checked":""}><span>${esc(w)}</span></label>`).join("")}</div>
 <input id="own" maxlength="28" placeholder="O escríbelo con tus palabras" aria-label="Tu frase">
 <canvas id="story" class="preview" role="img" aria-label="Tarjeta del libro que terminaste"></canvas><button id="fv" class="go" disabled>Grabando video…</button><button id="fp" class="link" disabled>Preparando imagen…</button>
 ${s.rating?"":'<p class="center"><small>Ponle estrellas al libro y aparecerán en tu historia.</small></p>'}<button id="done">Listo</button>`;
 $("done").onclick=run(library);
 const title=v.querySelector("h1"),assets=Promise.all([coverImg(s.books),loadImg("logo.png"),document.fonts?.ready]);
 const make=async()=>{const old=$("story"),view=old.cloneNode(),fv=$("fv"),fp=$("fp");old.replaceWith(view);
  [[fv,"Grabando video…"],[fp,"Preparando imagen…"]].forEach(([b,t])=>{b.hidden=false;b.disabled=true;b.onclick=null;b.textContent=t});
  const [img,logo]=await assets;if(!view.isConnected)return;
  const book={title:s.books.title,author:s.books.author,rating:s.rating,img,word:$("own").value.trim()||v.querySelector("[name=word]:checked")?.value||""};
  const msg=`Acabo de terminar «${s.books.title}» 📚`;
  finishCard(book,logo).then(f=>{if(view.isConnected)shareBtn(fp,Promise.resolve(f),msg,"Compartir como foto")});
  const video=await finishVideo(view,book,logo);if(!view.isConnected)return;
  if(video)shareBtn(fv,Promise.resolve(video),msg,"Compartir video ✨");else fv.hidden=true};
 v.querySelectorAll("[name=word]").forEach(r=>r.onchange=run(()=>{$("own").value="";return make()}));
 $("own").onchange=run(()=>{v.querySelectorAll("[name=word]").forEach(r=>r.checked=false);return make()});
 if(title.isConnected)make().catch(()=>{});
}
// Cifras de la app para su dueña. La base de datos solo las entrega a esa cuenta, y nunca con nombres.
const ADMIN="69ebf910-4119-415d-b2b6-e63afcce0041";
async function adminPanel(){const d=ok(await sb.rpc("admin_stats"));back(profile);toTop();
 const stat=(n,t)=>`<div><b>${Number(n)}</b><small>${t}</small></div>`;
 v.innerHTML=`<h1>Panel Bukmi 📊</h1><h2>Cuentas</h2><div class="tiles">${stat(d.accounts,"en total")}${stat(d.today,"nuevas hoy")}${stat(d.week,"en 7 días")}</div>
 <h2>Uso</h2><div class="tiles">${stat(d.with_books,"con libros")}${stat(d.active,"activas 7 días")}${stat(d.saved,"libros guardados")}</div>
 <p class="center"><small>${Number(d.read)} marcados como leídos.</small></p>
 <h2>Libros más agregados</h2>${d.top.length?d.top.map(t=>`<p class="card"><b>${esc(t.title)}</b><br><small>${Number(t.readers)} personas</small></p>`).join(""):"<p>Todavía ningún libro se repite entre personas.</p>"}
 <p class="center"><small>Solo tú ves este panel. Muestra cifras, sin nombres.</small></p><button type="button" id="again">Actualizar</button>`;
 $("again").onclick=run(adminPanel)}
async function profile(){nav("profile");last=profile;const [all,pic,counted]=await Promise.all([mine(),face(120),sb.rpc("social_counts",{u:me.id})]);
 const fans=counted.data?.[0]||{followers:0,following:0};
 const year=String(new Date().getFullYear()),d=summary(all,year),type=d.type||summary(all,String(year-1)).type,read=all.filter(s=>s.status=="leido"),rated=read.filter(s=>s.rating);
 const average=rated.length?(rated.reduce((a,s)=>a+Number(s.rating),0)/rated.length).toFixed(1).replace(".",","):"–";
 const loved=all.filter(s=>s.favorite||Number(s.rating)>=4.5).sort((a,b)=>(b.rating||0)-(a.rating||0)).slice(0,10);
 const badges=[["🌱","Primera historia",read.length>=1,"Termina 1 libro"],["📚","Estante de 5",read.length>=5,"Termina 5 libros"],["🔥","Devoralibros",read.length>=12,"Termina 12 libros"],
  ["✍️","Con opinión",all.some(s=>s.review),"Escribe una reseña"],["⭐","Paladar crítico",rated.length>=10,"Califica 10 libros"],["🏆","Meta cumplida",d.read.length>=prof.goal,`Termina ${Number(prof.goal)} este año`]];
 const place=[prof.city,prof.country].filter(Boolean).join(", "),goal=Number(prof.goal),done=d.read.length;
 v.innerHTML=`<header class="me"><div class="avatar">${pic?`<button id="see" aria-label="Ver foto">${pic}</button>`:'<img src="mascota.png" alt="">'}<label aria-label="Cambiar foto de perfil">📷<input id="photo" type="file" accept="image/*"></label></div>
  <div><h1>${esc(prof.name||prof.username)}${prof.in_club&&prof.club_founder?'<span class="founder" role="img" aria-label="Fundadora de club" title="Fundadora de club"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8C10 6.500 7.500 6.500 5.500 7.200v9.300c2-.700 4.500-.700 6.500.800 2-1.500 4.500-1.500 6.500-.800V7.200c-2-.700-4.500-.700-6.500.800zv9"/></svg></span>':""}</h1>${place?`<small>${esc(place)}</small>`:""}</div></header>
 ${prof.bio?`<p class="bio">${esc(prof.bio)}</p>`:""}
 ${prof.in_club?`<p class="club">📚 ${prof.club_founder?"Fundadora "+(prof.club?"del Club "+esc(prof.club.replace(/^club\s+/i,"")):"de un club de lectura"):prof.club?"Club "+esc(prof.club.replace(/^club\s+/i,"")):"En un club de lectura"}</p>`:""}
 <div class="panel trio"><button data-c="followers"><b>${Number(fans.followers)}</b>seguidores</button><button data-c="following"><b>${Number(fans.following)}</b>siguiendo</button><div><b>${read.length}</b>leídos</div></div>
 <div class="row acts"><button class="go" id="edit">Editar perfil</button><button data-c="all">Buscar lectores</button></div>${me.id==ADMIN?'<button type="button" id="admin">📊 Panel Bukmi</button>':""}
 ${prof.genres?`<p class="likes">${prof.genres.split(", ").map(esc).join("  ·  ")}</p>`:""}
 <div class="duo"><section class="panel"><small>Meta ${year}</small><b>${done} de ${goal}</b><progress max="${goal}" value="${Math.min(done,goal)}"></progress></section><section class="panel"><small>Mi promedio</small><b>★ ${average}</b><small>${rated.length} calificados</small></section></div>
 ${type?`<button class="panel persona" id="persona" style="--c:${type.color}"><span>${type.emoji}</span><div><small>Mi personalidad lectora</small><b>${type.name}</b></div></button>`:""}
 ${loved.length?`<h2>Mis amores ♥</h2><div class="shelf">${loved.map((s,i)=>`<button class="mini" data-i="${i}">${coverSrc(s.books)?cover(s.books):`<div class="nocover">${esc(s.books.title)}</div>`}<small>${s.rating?"★ "+esc(String(s.rating).replace(".",",")):"♥"}</small></button>`).join("")}</div>`:""}
 <h2>Mis logros</h2><div class="badges">${badges.map(([e,n,got,how])=>`<div class="${got?"got":""}"><span>${e}</span><b>${n}</b><small>${got?"¡Conseguido!":how}</small></div>`).join("")}</div>`;
 v.querySelectorAll("[data-i]").forEach(b=>b.onclick=run(()=>detail(loved[b.dataset.i])));
 if($("persona"))$("persona").onclick=run(()=>wrapped(year));
 v.querySelectorAll("[data-c]").forEach(b=>b.onclick=run(()=>community(b.dataset.c)));
 $("edit").onclick=run(async()=>editProfile());
 if($("admin"))$("admin").onclick=run(adminPanel);
 if($("see"))$("see").onclick=()=>{const o=document.createElement("button");o.className="viewer";o.setAttribute("aria-label","Cerrar foto");const img=$("see").querySelector("img").cloneNode();img.removeAttribute("style");o.append(img);o.onclick=()=>o.remove();document.body.append(o)};
 $("photo").onchange=run(async()=>{const file=$("photo").files[0];if(!file)return;
  await cropper(file,async blob=>{say("Subiendo foto…");const old=prof.avatar,path=`${me.id}/${Date.now()}.jpg`;
   ok(await sb.storage.from("avatars").upload(path,blob,{contentType:"image/jpeg"}));
   prof=ok(await sb.from("profiles").update({avatar:path}).eq("id",me.id).select().single());
   if(old){await sb.storage.from("avatars").remove([old]);forgetPhoto()}await profile();say("Foto guardada.")},profile)});
}
const GENRE_ICON=["📖","💘","🔪","🕵️","🐉","🚀","👻","🏰","🎒","🏛️","🌸","👤","🧠","🌱","💼","💥"];
function editProfile(){
 const sw=(id,title,text,on)=>`<label class="switch"><span><b>${title}</b><small>${text}</small></span><input type="checkbox" id="${id}" ${on?"checked":""}></label>`;
 v.innerHTML=`<header class="edit-head"><h1>Editar perfil ✏️</h1><p>Cuéntale a Bukmi quién eres como lectora o lector.</p></header><form id="f" class="edit">
 <section class="panel"><h2>Sobre ti</h2>${field("name","Nombre","text",prof.name,"maxlength=60")}${field("username","Usuario (sin @)","text",prof.username,'required pattern="[A-Za-z0-9_]{3,20}" autocapitalize="none"')}<label>Biografía<textarea id="bio" rows="3" maxlength="300" placeholder="¿Qué historias te atrapan?">${esc(prof.bio)}</textarea></label><div class="row">${field("country","País","text",prof.country)}${field("city","Ciudad","text",prof.city,'placeholder="Opcional"')}</div></section>
 <section class="panel"><h2>Tus géneros</h2><div class="chips">${GENRES.map((g,i)=>`<label><input type="checkbox" name="g" value="${g}" ${prof.genres.split(", ").includes(g)?"checked":""}><span>${GENRE_ICON[i]} ${g}</span></label>`).join("")}</div></section>
 <section class="panel"><h2>Club de lectura</h2>${sw("inclub","Pertenezco a un club","Aparecerá en tu perfil",prof.in_club)}<div id="clubbox">${field("club","Nombre del club","text",prof.club,'maxlength=60 placeholder="Ej.: Las Trasnochadoras"')}${sw("founder","Yo fundé este club","Tu perfil mostrará la insignia celeste",prof.club_founder)}</div></section>
 <section class="panel"><h2>Meta anual</h2><div class="stepper"><button type="button" data-step="-1" aria-label="Un libro menos">−</button><input id="goal" type="number" min="1" max="1000" value="${Number(prof.goal)}" aria-label="Libros al año"><button type="button" data-step="1" aria-label="Un libro más">+</button></div><p class="center"><small>libros al año</small></p></section>
 <section class="panel">${sw("showtype","Mostrar mi personalidad lectora","Si la apagas, solo la ves tú",prof.show_type!==false)}</section>
 <section class="panel">${sw("pub","Perfil público","Otras personas podrán encontrarte. Tu diario nunca se ve.",prof.is_public)}</section>
 <button class="go save">Guardar cambios</button></form>
 <button id="back">Cancelar</button><button id="out">Cerrar sesión</button><button id="kill" class="quiet">Eliminar mi cuenta</button>`;
 const club=()=>{$("clubbox").hidden=!$("inclub").checked};$("inclub").onchange=club;club();
 v.querySelectorAll("[data-step]").forEach(b=>b.onclick=()=>{$("goal").value=Math.max(1,Math.min(1000,(+$("goal").value||12)+Number(b.dataset.step)))});
 toTop();$("back").onclick=run(profile);
 $("f").onsubmit=run(async()=>{const p=Object.fromEntries(["name","bio","country","city"].map(k=>[k,$(k).value.trim()]));p.genres=[...v.querySelectorAll("[name=g]:checked")].map(x=>x.value).join(", ");p.goal=+$("goal").value||12;p.show_type=$("showtype").checked;p.is_public=$("pub").checked;p.in_club=$("inclub").checked;p.club=p.in_club?$("club").value.trim():"";p.club_founder=p.in_club&&$("founder").checked;
  p.username=$("username").value.trim().toLowerCase();if(p.username!=prof.username&&!ok(await sb.rpc("username_free",{u:p.username})))return say("Ese nombre de usuario ya existe.");
  prof=ok(await sb.from("profiles").update(p).eq("id",me.id).select().single());await profile();say("Perfil guardado.")});
 $("out").onclick=run(async()=>{ok(await sb.auth.signOut())});
 $("kill").onclick=run(async()=>{if(prompt("Se borrará todo. Escribe ELIMINAR")!="ELIMINAR")return;if(prof.avatar)ok(await sb.storage.from("avatars").remove([prof.avatar]));ok(await sb.rpc("delete_me"));await sb.auth.signOut({scope:"local"})});
}
let recovering=false;
let last=home,prev=null;
const back=to=>{prev=to||null;$("goback").hidden=false};
$("goback").onclick=run(()=>{toTop();return (prev||last)()});
async function community(tab){nav("profile");await social.community({sb,v,$,me,prof:()=>prof,esc,cover,coverSrc,ok,run,say,mascot,add,back,
 save:async p=>{prof=ok(await sb.from("profiles").update(p).eq("id",me.id).select().single())}},tab)}
sb.auth.onAuthStateChange((event,session)=>setTimeout(run(async()=>{
 if(event=="PASSWORD_RECOVERY"){recovering=true;me=session.user;prof=ok(await sb.from("profiles").select("*").eq("id",me.id).single());return newPassword()}
 if(!session){me=null;recovering=false;forgetPhoto();return auth()}
 if(me?.id==session.user.id||recovering)return;
 me=session.user;prof=ok(await sb.from("profiles").select("*").eq("id",me.id).single());await home();
}),0));
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js");
