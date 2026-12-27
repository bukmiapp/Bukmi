import {summary} from "./resumen.js";
// Comunidad: buscar lectores, seguirse, ver perfiles públicos, bloquear y denunciar.
// app = {sb,v,$,me,prof,esc,cover,coverSrc,ok,run,say,mascot,add,back,save}
const COLS="id,username,name,bio,country,city,genres,avatar,in_club,club,show_type,club_founder";
const photo=async(app,p,size)=>{if(p.avatar){const {data}=await app.sb.storage.from("avatars").createSignedUrl(p.avatar,3600);
  if(data)return `<img class="pic" src="${app.esc(data.signedUrl)}" alt="" style="width:${size}px;height:${size}px">`}
 return `<span class="pic" style="width:${size}px;height:${size}px;font-size:${size/2.4}px">${app.esc((p.name||p.username)[0].toUpperCase())}</span>`};
const counts=async app=>app.ok(await app.sb.rpc("social_counts",{u:app.me.id}))?.[0]||{followers:0,following:0};
const myFollows=async app=>new Set(app.ok(await app.sb.from("follows").select("followed").eq("follower",app.me.id)).map(f=>f.followed));
async function toggle(app,id,following){const t=app.sb.from("follows");
 app.ok(following?await t.delete().eq("follower",app.me.id).eq("followed",id):await t.insert({followed:id}))}

export async function community(app,tab="all"){const {v,$,esc,run,ok,sb,me}=app;app.back();
 const [n,follows,blocked]=await Promise.all([counts(app),myFollows(app),sb.rpc("my_blocks").then(ok)]);
 v.innerHTML=`<h1>Mis lectores 👯</h1>
 ${app.prof().is_public?"":`<section class="card center"><b>Tu perfil es privado</b><p><small>Para que te encuentren y te sigan, hazlo público. Se verán tu nombre, foto, ciudad y país, géneros, meta, personalidad lectora (si quieres), club de lectura, libros, notas y reseñas. Tu diario nunca se muestra.</small></p><button class="go" id="open">Hacer público mi perfil</button></section>`}
 <div class="tabs3">${[["all","Descubrir",""],["following","Siguiendo",n.following],["followers","Seguidores",n.followers]].map(([k,t,c])=>`<button data-t="${k}" class="${k==tab?"on":""}"><b>${c===""?"🔎":Number(c)}</b><small>${t}</small></button>`).join("")}</div>
 ${tab=="all"?'<form id="f" role="search"><input id="q" type="search" placeholder="Busca por nombre o usuario" aria-label="Buscar personas" enterkeyhint="search"></form>':""}
 <div id="people"><p>Buscando…</p></div>
 ${blocked.length?`<details class="card"><summary>Bloqueados (${blocked.length})</summary>${blocked.map(b=>`<button data-u="${b.id}">Desbloquear a ${b.username.startsWith("lector_")?"esta persona":esc(b.username)}</button>`).join("")}</details>`:""}`;
 if($("open"))$("open").onclick=run(async()=>{await app.save({is_public:true});await community(app,tab)});
 v.querySelectorAll("[data-t]").forEach(b=>b.onclick=run(()=>community(app,b.dataset.t)));
 v.querySelectorAll("[data-u]").forEach(b=>b.onclick=run(async()=>{ok(await sb.from("blocks").delete().eq("blocker",me.id).eq("blocked",b.dataset.u));await community(app,tab)}));
 let version=0;
 const paint=async q=>{const turn=++version;let people,hidden=0;
  if(tab=="all"){let query=sb.from("profiles").select(COLS).eq("is_public",true).neq("id",me.id);
   q=String(q||"").replace(/[^\p{L}\p{N}_ ]/gu,"").trim();if(q)query=query.or(`username.ilike.%${q}%,name.ilike.%${q}%`);
   people=ok(await query.limit(30))}
  else{const [mine,other]=tab=="following"?["follower","followed"]:["followed","follower"];
   const ids=ok(await sb.from("follows").select(other).eq(mine,me.id)).map(f=>f[other]);
   people=ids.length?ok(await sb.from("profiles").select(COLS).in("id",ids.slice(0,100))):[];hidden=ids.length-people.length}
  const pics=await Promise.all(people.map(p=>photo(app,p,52))),box=$("people");if(!box||turn!=version)return;
  box.innerHTML=people.map((p,i)=>`<div class="person card"><button class="who" data-p="${i}">${pics[i]}<span><b>${esc(p.name||p.username)}${p.in_club&&p.club_founder?'<span class="founder" role="img" aria-label="Fundadora de club" title="Fundadora de club"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8C10 6.500 7.500 6.500 5.500 7.200v9.300c2-.700 4.500-.700 6.500.800 2-1.500 4.500-1.500 6.500-.800V7.200c-2-.700-4.500-.700-6.500.800zv9"/></svg></span>':""}</b><small>${p.genres?esc(p.genres.split(", ").slice(0,2).join(", ")):""}</small></span></button><button class="follow ${follows.has(p.id)?"yes":""}" data-f="${i}">${follows.has(p.id)?"Siguiendo":"Seguir"}</button></div>`).join("")
   +(hidden>0?`<p class="center"><small>Y ${hidden} con perfil privado.</small></p>`:"")
   ||app.mascot(tab=="all"?(q?"No encontré a nadie con ese nombre.":"Todavía no hay otros perfiles públicos. ¡Invita a tus amigas!"):tab=="following"?"Aún no sigues a nadie.":"Aún no tienes seguidores.","duerme");
  box.querySelectorAll("[data-p]").forEach(b=>b.onclick=run(()=>person(app,people[b.dataset.p].id,tab)));
  box.querySelectorAll("[data-f]").forEach(b=>b.onclick=run(async()=>{b.disabled=true;const id=people[b.dataset.f].id;
   try{await toggle(app,id,follows.has(id))}finally{b.disabled=false}
   follows.has(id)?follows.delete(id):follows.add(id);b.classList.toggle("yes",follows.has(id));b.textContent=follows.has(id)?"Siguiendo":"Seguir";
   const total=v.querySelector("[data-t=following] b");if(total)total.textContent=follows.size}))};
 if($("f")){$("f").onsubmit=run(async()=>{$("q").blur();await paint($("q").value)});let timer;$("q").oninput=()=>{clearTimeout(timer);timer=setTimeout(run(()=>paint($("q")?.value)),350)}}
 await paint("");
}

export async function person(app,id,tab="all"){const {v,$,esc,run,ok,sb,me}=app;
 const p=ok(await sb.from("profiles").select(COLS).eq("id",id).maybeSingle());
 if(!p){app.say("Ese perfil ya no está disponible.");return community(app,tab)}
 const [c,follows,shelf,pic]=await Promise.all([sb.rpc("social_counts",{u:id}).then(ok),myFollows(app),sb.from("shelves").select("*, books(*)").eq("user_id",id).then(ok),photo(app,p,120)]);
 app.back(()=>community(app,tab));
 const n=c?.[0]||{followers:0,following:0},read=shelf.filter(s=>s.status=="leido").sort((a,b)=>String(b.finished||"").localeCompare(String(a.finished||"")));
 const loved=shelf.filter(s=>s.favorite||Number(s.rating)>=4.5),now=shelf.filter(s=>s.status=="leyendo"),list=[],following=follows.has(id);
 const y=new Date().getFullYear(),type=summary(shelf,String(y)).type||summary(shelf,String(y-1)).type;
 const row=(title,items)=>items.length?`<h2>${title}</h2><div class="shelf">${items.slice(0,12).map(s=>`<button class="mini" data-b="${list.push(s.books)-1}">${app.coverSrc(s.books)?app.cover(s.books):`<div class="nocover">${esc(s.books.title)}</div>`}<small>${s.rating?"★ "+esc(String(s.rating).replace(".",",")):esc(s.books.title)}${s.spicy>0?" "+"🌶️".repeat(s.spicy):""}</small></button>`).join("")}</div>`:"";
 const reviews=read.filter(s=>s.review).slice(0,5);
 const place=[p.city,p.country].filter(Boolean).join(", ");
 v.innerHTML=`<header class="me">${pic}<div><h1>${esc(p.name||p.username)}${p.in_club&&p.club_founder?'<span class="founder" role="img" aria-label="Fundadora de club" title="Fundadora de club"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8C10 6.500 7.500 6.500 5.500 7.200v9.300c2-.700 4.500-.700 6.500.800 2-1.500 4.500-1.500 6.500-.800V7.200c-2-.700-4.500-.700-6.500.800zv9"/></svg></span>':""}</h1>${place?`<small>${esc(place)}</small>`:""}</div></header>
 ${p.bio?`<p class="bio">${esc(p.bio)}</p>`:""}
 ${p.in_club?`<p class="club">📚 ${p.club_founder?"Fundadora "+(p.club?"del Club "+esc(p.club.replace(/^club\s+/i,"")):"de un club de lectura"):p.club?"Club "+esc(p.club.replace(/^club\s+/i,"")):"En un club de lectura"}</p>`:""}
 <div class="panel trio"><div><b>${Number(n.followers)}</b>seguidores</div><div><b>${Number(n.following)}</b>siguiendo</div><div><b>${read.length}</b>leídos</div></div>
 ${id==me.id?"":`<button class="${following?"":"go"}" id="follow">${following?"✓ Siguiendo":"Seguir"}</button>`}
 ${p.genres?`<p class="likes">${p.genres.split(", ").map(esc).join("  ·  ")}</p>`:""}
 ${type&&p.show_type!==false?`<section class="panel persona" style="--c:${type.color}"><span>${type.emoji}</span><div><small>Su personalidad lectora</small><b>${type.name}</b></div></section>`:""}
 ${row("Sus imprescindibles ♥",loved)}${row("Está leyendo",now)}${row("Leídos",read)}
 ${reviews.length?`<h2>Sus reseñas</h2>${reviews.map(s=>`<section class="card"><b>${esc(s.books.title)}</b><p>${esc(s.review)}</p></section>`).join("")}`:""}
 ${list.length?'<p class="center"><small>Toca un libro para verlo y guardarlo.</small></p>':app.mascot("Todavía no tiene libros en su estante.","duerme")}
 ${id==me.id?"":'<div class="row"><button class="quiet" id="report">Denunciar</button><button class="quiet" id="block">Bloquear</button></div>'}`;
 globalThis.toTop?.();
 v.querySelectorAll("[data-b]").forEach(b=>b.onclick=run(()=>app.add(list[b.dataset.b])));
 if($("follow"))$("follow").onclick=run(async()=>{$("follow").disabled=true;await toggle(app,id,following);await person(app,id,tab)});
 if($("report"))$("report").onclick=run(async()=>{const reason=prompt("¿Qué pasó? Cuéntalo en pocas palabras.")?.trim();if(!reason)return;
  if(reason.length<3)return app.say("Escribe un poco más para poder revisarlo.");
  const {error}=await sb.from("reports").insert({reported:id,reason:reason.slice(0,500)});if(error&&error.code!="23505")throw error;
  app.say(error?"Ya habías denunciado este perfil.":"Denuncia enviada. La revisaremos.");globalThis.toTop?.()});
 if($("block"))$("block").onclick=run(async()=>{if(!confirm(`¿Bloquear a ${p.name||p.username}? No podrán verse ni seguirse.`))return;
  ok(await sb.from("blocks").insert({blocked:id}));await community(app,tab);app.say("Perfil bloqueado.")});
}
