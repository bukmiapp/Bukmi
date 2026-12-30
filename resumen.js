// "Mi año lector": todo sale de los libros que la persona marcó como leídos.
const T=(name,emoji,genres,color,text,power,weak,phrase)=>({name,emoji,genres,color,text,power,weak,phrase});
const TYPES=[
 T("Corazón sin remedio","💘",["Romance"],"#B4436C","Sufres, suspiras y vuelves por más.","Detectar el «se van a enamorar» en la página 3","Los finales que no terminan en beso","Solo un capítulo más, que ya casi se besan."),
 T("Detective de trasnoche","🕵️",["Thriller","Policial"],"#2B3A55","Tu mayor mentira es «un capítulo y me duermo».","Sospechar de todo el mundo","Los giros de la última página","Yo sabía que era él. Bueno, casi."),
 T("Pasaporte a otros mundos","🐉",["Fantasía","Ciencia ficción"],"#5B3F8C","La realidad está bien, pero no tanto.","Aprenderte mapas y nombres imposibles","Las sagas sin terminar","No me hablen, estoy en otro reino."),
 T("Nervios de acero","👻",["Terror"],"#3A2430","Te asustas y te encanta.","Leer con la casa a oscuras","Los ruidos después de cerrar el libro","Eso que sonó no fue nada, ¿cierto?"),
 T("Viaje sin boleto de vuelta","⏳",["Histórica"],"#7A5230","Vives un poco en otro siglo.","Soltar datos históricos en la sobremesa","Las cartas escritas a mano","En 1800 esto no pasaba."),
 T("Cerebro con hambre","🧠",["Biografía","No ficción","Autoayuda","Desarrollo profesional"],"#1F5C45","Lees para entender la vida, y de paso a ti.","Empezar hábitos nuevos","Subrayar casi todo","Leí en un libro que…"),
 T("Alma vieja","🕯️",["Clásicos","Poesía"],"#4A4A3A","Las buenas palabras no pasan de moda.","Encontrar belleza en una sola frase","El olor a libro antiguo","Ya no se escribe así."),
 T("Adicto al drama ajeno","🎭",["Novela"],"#176F76","Vives cada historia como si les pasara a tus amigos.","Encariñarte en diez páginas","Los personajes que toman pésimas decisiones","¿Pero cómo se le ocurre hacer eso?"),
 T("Protagonista eterno","⚡",["Juvenil","Cómic y manga"],"#1F6FA8","Lees con toda la intensidad.","Maratonear sagas completas","Elegir bando y defenderlo","Ese personaje es mío.")];
const FEELINGS=T("Puro sentimiento","🥹",[],"#B4436C","Lees para sentir: te enamoras, lloras y los personajes se quedan contigo por días.","Ponerte en el lugar de cualquiera","Las historias de amor que duelen un poquito","Estoy bien, solo se me metió un capítulo en el ojo.");
// Mezclas: el romance junto a otro género que pesa harto dice más que cualquiera de los dos por separado.
const COMBOS=[
 [["Fantasía","Ciencia ficción"],T("Amor de otro mundo","🧚",[],"#5B3F8C","Quieres romance, pero con magia, reinos o galaxias de por medio.","Creer en amores imposibles","El enemigo que termina siendo el amor de su vida","Si no hay dragones, que al menos haya tensión.")],
 [["Thriller","Policial","Terror"],T("Corazón con suspenso","🖤",[],"#6D1F33","Te gusta enamorarte y desconfiar en el mismo libro: el corazón acelerado, por lo que sea.","Sospechar del galán","Los secretos que se revelan al final","Qué lindo… ¿y qué esconde?")],
 [["Histórica","Clásicos"],T("Amores de otra época","💌",[],"#7A5230","Te conmueven las historias donde amar costaba: guerras, cartas y esperas largas.","Emocionarte con una sola mirada","Las cartas que llegan tarde","Ya nadie escribe cartas así.")]];
const EXPLORER=T("Picaflor literario","🐦",[],"#A8512F","No te casas con ningún género: pruebas de todo.","Tener tema con cualquiera","La estantería de novedades","¿Y esto de qué se tratará?");
// Si ningún catálogo sabe el género, la personalidad sale de cuánto lee.
const BY_COUNT=[[12,T("Devoralibros","🔥",[],"#A8512F","Los libros no te duran nada.","Leer en cualquier parte","La pila de pendientes","¿Cuál sigue?")],
 [5,T("Lectura a fuego lento","☕",[],"#7A5230","Vas a tu ritmo y disfrutas cada página.","Constancia","Un buen café al lado","Sin apuro, que está bueno.")],
 [1,T("Historia en construcción","🌱",[],"#176F76","Tu estante recién está creciendo.","Elegir con cuidado","Las portadas lindas","Este año sí que leo más.")]];
const RULES=[["Romance",/romance|romant|love stor/],["Thriller",/thriller|suspens|misterio|mystery|crime|policial|detective/],["Fantasía",/fantasy|fantas/],["Ciencia ficción",/science fiction|ciencia ficcion/],["Terror",/horror|terror/],["Histórica",/histori/],["Biografía",/biograph|biograf|memoir/],["Autoayuda",/self.help|autoayuda|superacion/],["Poesía",/poetry|poesia/],["Clásicos",/classic|clasic/],["Juvenil",/young adult|juvenil|juvenile/],["Cómic y manga",/comic|manga|graphic/],["No ficción",/nonfiction|no ficcion|ensayo/],["Novela",/fiction|ficcion|novel|literatur/]];
export function guessGenre(labels){const t=labels.join(" · ").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();return RULES.find(r=>r[1].test(t))?.[0]||""}
export async function lookupGenre(title,author){
 const name=String(title).replace(/\(.*?\)/g,"").split(":")[0].trim(), q=encodeURIComponent(name+" "+author);
 const get=async u=>(await fetch(u,{signal:AbortSignal.timeout?.(7000)})).json();
 // La etiqueta de Apple es la más confiable; las materias de Open Library meten ruido y no se usan.
 const apple=await get("https://itunes.apple.com/search?media=ebook&country=cl&limit=3&term="+q).then(r=>guessGenre(r.results[0]?.genres?.filter(g=>g!="Libros")||[])).catch(()=>"");
 if(apple&&apple!="Novela")return apple;
 const google=await get("https://www.googleapis.com/books/v1/volumes?maxResults=1&q="+q).then(r=>guessGenre(r.items?.[0]?.volumeInfo.categories||[])).catch(()=>"");
 return google&&google!="Novela"?google:apple||google;
}

// Páginas aproximadas de los libros leídos (sin contar audiolibros). Si el libro no trae el dato se busca
// en los catálogos; el total es siempre aproximado.
export async function estimatePages(read){
 const list=read.filter(s=>s.format!="audio").slice(0,60),ok=n=>n>30&&n<3000?Math.round(n):0;
 const get=async u=>(await fetch(u,{signal:AbortSignal.timeout?.(6000)})).json();
 const median=a=>{const n=a.map(ok).filter(Boolean).sort((p,q)=>p-q);return n[Math.floor(n.length/2)]||0};
 const find=async s=>{const own=ok(s.pages)||ok(s.books.pages);if(own)return own;
  const title=String(s.books.title).replace(/\(.*?\)/g,"").split(":")[0].trim(),author=String(s.books.author||""),key="bukmi-pages-"+title+"|"+author;
  try{const saved=ok(+localStorage.getItem(key));if(saved)return saved}catch{}
  let n=await get("https://www.googleapis.com/books/v1/volumes?maxResults=5&q="+encodeURIComponent(`intitle:${title} ${author}`)).then(r=>median((r.items||[]).map(i=>i.volumeInfo.pageCount))).catch(()=>0);
  n||=await get("https://openlibrary.org/search.json?limit=3&fields=number_of_pages_median&title="+encodeURIComponent(title)+"&author="+encodeURIComponent(author)).then(r=>median((r.docs||[]).map(d=>d.number_of_pages_median))).catch(()=>0);
  if(n)try{localStorage.setItem(key,n)}catch{}
  return n};
 const found=[];for(let i=0;i<list.length;i+=5)found.push(...await Promise.all(list.slice(i,i+5).map(find)));
 if(!list.length)return 0;
 // Los libros sin dato se calculan con el promedio de los demás (o 350 si ningún catálogo responde).
 const known=found.filter(Boolean),sum=known.reduce((a,b)=>a+b,0),total=sum+(list.length-known.length)*(known.length?sum/known.length:350);
 return Math.round(total/100)*100;
}
export const FORMATS={papel:{emoji:"📖",name:"Papel",title:"Amante del papel",text:"Amas pasar las páginas y oler libro nuevo."},
 digital:{emoji:"📱",name:"Kindle / digital",title:"Biblioteca de bolsillo",text:"Tu biblioteca entera cabe en la cartera."},
 audio:{emoji:"🎧",name:"Audiolibro",title:"Todo oídos",text:"Las historias te acompañan a todas partes."}};
const HYBRID={emoji:"✨",title:"Lectura sin límites",text:"En papel, en pantalla o con audífonos: a ti lo que te importa es la historia."};
export const MIN_BOOKS=3;
// Las razones salen solo de lo que la persona registró: así la personalidad se reconoce.
function reasons(all,read,rated,genres,tagged,average,top,author,type){
 const why=[],total=read.length,n=g=>genres.find(x=>x[0]==g)?.[1]||0,dec=x=>x.toFixed(1).replace(".",",");
 const combo=COMBOS.find(c=>c[1]==type);
 if(combo){const [g,m]=genres.find(x=>combo[0].includes(x[0]));why.push(`Mezclaste romance (${n("Romance")}) con ${g.toLowerCase()} (${m}) entre tus ${tagged} libros: esa combinación te define.`)}
 else if(tagged){const feel=n("Romance")+n("Novela")+n("Juvenil"),[g,top1]=genres[0];
  if(n("Romance")&&feel/tagged>=0.5&&genres.filter(x=>["Romance","Novela","Juvenil"].includes(x[0])).length>1)why.push(`${feel} de tus ${tagged} libros fueron historias de emociones: romance y novela.`);
  else why.push(`${top1} de tus ${tagged} libros ${top1==1?"fue":"fueron"} de ${g.toLowerCase()}, tu género del año.`);
  const other=genres.find(x=>!["Romance","Novela","Juvenil"].includes(x[0]));
  if(other&&genres.length>=3&&other[1]/tagged<0.25)why.push(`Y aun así te diste una vuelta por ${other[0].toLowerCase()}: no lees una sola cosa.`)}
 const loved=rated.filter(s=>Number(s.rating)>=4.5).length;
 if(rated.length>=2){
  if(average>=4.4)why.push(`Cuando te gusta, te entregas: tu promedio es ★ ${dec(average)}${loved>1?` y ${loved} libros rozaron la perfección`:""}.`);
  else if(average<=3.4)why.push(`Tienes paladar exigente: tu promedio es ★ ${dec(average)}, no te convence cualquiera.`);
  else why.push(`Calificas con criterio: promedio ★ ${dec(average)}${loved?`, y solo ${loved==1?"uno se ganó":loved+" se ganaron"} casi todas las estrellas`:""}.`)}
 if(author)why.push(`Volviste a ${author[0]}: ${author[1]} libros. Ya tienes a alguien de cabecera.`);
 if(top&&Number(top.rating)>=4)why.push(`El que más te marcó fue «${top.books.title}» (★ ${dec(Number(top.rating))}).`);
 if(all.some(s=>s.status=="abandonado"))why.push("Si un libro no te atrapa, lo dejas sin culpa: tu tiempo vale.");
 else if(total>=12)why.push(`${total} libros en el año: más de uno al mes. La lectura es parte de tu rutina.`);
 return why.slice(0,4)}
export function summary(all,year){
 const read=all.filter(s=>s.status=="leido"&&s.finished?.startsWith(year));
 const rated=read.filter(s=>s.rating);
 const count=list=>Object.entries(list.reduce((o,k)=>(k&&(o[k]=(o[k]||0)+1),o),{})).sort((a,b)=>b[1]-a[1]);
 const genres=count(read.map(s=>s.genre)), tagged=genres.reduce((t,g)=>t+g[1],0);
 let type=null;
 if(tagged){const n=g=>genres.find(x=>x[0]==g)?.[1]||0, byName=name=>TYPES.find(t=>t.name==name);
  const love=n("Romance"),heart=love+n("Novela")+n("Juvenil");
  const [g,top]=genres.find(x=>x[0]!="Novela")||["",0];
  // Novelas y romance juntos pesan más que cualquier otro género suelto.
  const combo=COMBOS.find(([gs])=>gs.reduce((t,x)=>t+n(x),0)/tagged>=0.25);
  if(love/tagged>=0.6)type=byName("Corazón sin remedio");
  else if(love/tagged>=0.25&&combo)type=combo[1];
  else if(love&&heart/tagged>=0.5)type=FEELINGS;
  else if(top/tagged>=0.4)type=TYPES.find(t=>t.genres.includes(g));
  else if(n("Novela")/tagged>=0.4)type=byName("Adicto al drama ajeno");
  else if(genres.length>=4&&genres[0][1]/tagged<0.35)type=EXPLORER;
  else type=TYPES.find(t=>t.genres.includes(genres[0][0]))||EXPLORER}
 else if(read.length)type=BY_COUNT.find(c=>read.length>=c[0])[1];
 if(read.length<MIN_BOOKS)type=null;
 // Los porcentajes siempre suman 100: hasta 4 géneros; si hay más, el resto va junto en «Otros».
 const parts=genres.length>4?[...genres.slice(0,3),["Otros",genres.slice(3).reduce((t,g)=>t+g[1],0)]]:genres;
 const mix=parts.map(([g,n])=>[g,Math.floor(100*n/tagged),(100*n/tagged)%1]);
 let left=mix.length?100-mix.reduce((t,m)=>t+m[1],0):0;
 [...mix].sort((a,b)=>b[2]-a[2]).forEach(m=>{if(left>0){m[1]++;left--}});
 const average=rated.length?rated.reduce((a,s)=>a+Number(s.rating),0)/rated.length:0;
 const top=[...rated].sort((a,b)=>b.rating-a.rating||b.favorite-a.favorite)[0]||read.find(s=>s.favorite)||null;
 const formats=count(read.map(s=>s.format)),known=formats.reduce((t,f)=>t+f[1],0);
 let format=null;
 if(known){const [key,n]=formats[0];format={...(n/known>=0.6?FORMATS[key]:HYBRID),mix:formats.map(([k,n])=>`${FORMATS[k].name} ${Math.round(100*n/known)}%`).join(" · ")}}
 const author=count(read.map(s=>s.books?.author).filter(a=>a&&!/desconocid|unknown/i.test(a)))[0];
 const why=type?reasons(all,read,rated,genres,tagged,average,top,author?.[1]>1?author:null,type):[];
 return {why,read,average,top,genres,mix,type,format,author:author?.[1]>1?author:null,favorites:read.filter(s=>s.favorite).length,
  writer:author?.[1]>1?author[0]:(top&&(top.favorite||top.rating>=4)&&!/desconocid|unknown/i.test(top.books.author)?top.books.author:"")||""};
}

const W=1080,H=1920;
function canvas(bg){const c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");x.fillStyle=bg;x.fillRect(0,0,W,H);x.textAlign="center";return [c,x]}
const serif=n=>`${n}px 'DM Serif Display',serif`, sans=(n,b="")=>`${b} ${n}px 'DM Sans',sans-serif`;
function wrap(x,text,cx,y,max,size,width=940){const out=[""];for(const word of String(text).split(/\s+/)){const t=(out.at(-1)+" "+word).trim();if(x.measureText(t).width<=width||!out.at(-1))out[out.length-1]=t;else out.push(word)}
 if(out.length>max){out.length=max;out[max-1]+="…"}out.forEach((t,i)=>x.fillText(t,cx,y+i*size,width));return y+out.length*size}
function drawCover(x,img,title,px,py,w,h){x.fillStyle="#F7F5F0";x.fillRect(px,py,w,h);
 if(img){const k=Math.max(w/img.width,h/img.height),sw=w/k,sh=h/k;x.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,px,py,w,h)}
 else{x.fillStyle="#202829";x.font=serif(Math.round(w/8));wrap(x,title,px+w/2,py+h/3,4,Math.round(w/7),w-20)}}
const toFile=(c,name)=>new Promise((ok,no)=>c.toBlob(b=>b?ok(new File([b],name,{type:"image/png"})):no(new Error("sin imagen")),"image/png"));
// Logo sin recuadro. Sobre los fondos de color, solo las letras oscuras pasan a crema; el personaje no cambia.
const cream=new WeakMap();
function footer(x,logo,light){if(!logo)return;if(light)return put(x,logo);if(cream.has(logo))return put(x,cream.get(logo));const c=document.createElement("canvas");c.width=logo.width;c.height=logo.height;const l=c.getContext("2d");l.drawImage(logo,0,0);
 const top=Math.round(c.height*0.744),img=l.getImageData(0,top,c.width,c.height-top),p=img.data;
 for(let i=0;i<p.length;i+=4)if(p[i]<90&&p[i+1]<90&&p[i+2]<90){p[i]=247;p[i+1]=245;p[i+2]=240}
 l.putImageData(img,0,top);cream.set(logo,c);put(x,c)}
const put=(x,c)=>{const h=220,w=h*c.width/c.height;x.drawImage(c,540-w/2,1678,w,h)};
const ease=(s,from,len=.6)=>{const p=Math.max(0,Math.min(1,(s-from)/len));return 1-(1-p)**3};
const show=(x,s,from,draw,dy=60)=>{const p=ease(s,from);if(!p)return;x.save();x.globalAlpha=p;x.translate(0,(1-p)*dy);draw();x.restore()};

// Cada libro se dibuja una sola vez (recorte y sombra) y en el video solo se mueve esa imagen.
// Hacerlo en cada cuadro es demasiado para algunos teléfonos y el video queda detenido.
const sprites=new WeakMap(),PAD=40;
function sprite(book,w,h){let c=sprites.get(book);if(c?.key!=w+"x"+h){c=document.createElement("canvas");c.width=Math.ceil(w)+PAD*2;c.height=Math.ceil(h)+PAD*2;c.key=w+"x"+h;
 const x=c.getContext("2d");x.textAlign="center";x.save();x.shadowColor="#0006";x.shadowBlur=16;x.shadowOffsetY=8;x.fillStyle="#F7F5F0";x.fillRect(PAD,PAD,w,h);x.restore();drawCover(x,book.img,book.title,PAD,PAD,w,h);sprites.set(book,c)}return c}
// Resumen del año en el segundo "s" de la animación (sin "s": quieto, con todo a la vista).
const MAX=35;
function paintYear(x,data,year,covers,logo,s=99){
 const still=s>=99, m=still?0:s;
 x.textAlign="center";x.fillStyle="#176F76";x.fillRect(0,0,W,H);
 x.font=sans(34);for(let i=0;i<10;i++){x.save();x.globalAlpha=still?.4:.15+.6*Math.abs(Math.sin(m*2+i*1.7));x.fillStyle="#F2D6C8";x.fillText("✦",60+(i*431)%960,90+(i*577)%1560);x.restore()}
 show(x,s,0,()=>{x.fillStyle="#F2D6C8";x.font=serif(84);x.fillText(`Mi ${year} en libros`,540,170)},-50);
 // Dos contadores que suben juntos: páginas y libros. Sin páginas (solo audiolibros), los libros van al centro.
 const up=ease(s,.2,1.8),num=(value,label,cx,size,width)=>{x.fillStyle="#F7F5F0";x.font=serif(size);x.fillText(value,cx,440,width);x.font=sans(44);x.fillText(label,cx,515,width)};
 const books=String(Math.round(data.read.length*up)),word=data.read.length==1?"libro leído":"libros leídos";
 if(data.pages){num(Math.round(data.pages*up).toLocaleString("es-CL",{useGrouping:true}),"páginas aprox.",320,190,520);num(books,word,830,260,340)}
 else num(books,word,540,300,900);
 const facts=[data.favorites?`♥ ${data.favorites} ${data.favorites==1?"favorito":"favoritos"}`:"",data.average?`★ ${data.average.toFixed(1).replace(".",",")} promedio`:""].filter(Boolean).join("  ·  ");
 show(x,s,.8,()=>{x.font=sans(44,"700");x.fillStyle="#EAAE92";x.fillText(facts,540,620);
  if(data.format){x.fillStyle="#F7F5F0";x.font=sans(36);x.fillText(`${data.format.emoji} ${data.format.title}`,540,672)}},20);
 // Las repisas: se achican solas para que quepan todos los libros.
 const n=Math.min(MAX,covers.length),cols=n<=4?Math.max(n,1):n<=8?4:n<=15?5:n<=24?6:7,rows=Math.ceil(n/cols);
 const gap=cols>5?14:22,top=710,room=1470-top,h=Math.min(330,(room-rows*46)/rows,((940-(cols-1)*gap)/cols)*1.5),w=h/1.5,first=top+(room-rows*(h+46))/2;
 for(let row=0;row<rows;row++){const py=first+row*(h+46),p=ease(s,.6+row*.25,.5);x.fillStyle="#EAAE92";x.fillRect(540-480*p,py+h,960*p,18)}
 for(let i=0;i<n;i++){const row=Math.floor(i/cols),inRow=Math.min(cols,n-row*cols),px=540-(inRow*(w+gap)-gap)/2+(i%cols)*(w+gap),py=first+row*(h+46);
  const from=1+i*(2.4/n),p=ease(s,from,.7);if(!p)continue;
  const float=still||p<1?0:Math.sin(m*2.2+i*.8)*5-5;
  x.save();x.globalAlpha=Math.min(1,p*1.5);x.drawImage(sprite(covers[i],w,h),px-PAD,py+(1-p)*380+float-PAD);x.restore()}
 if(covers.length>MAX){x.fillStyle="#F7F5F0";x.font=sans(32);x.fillText(`+ ${covers.length-MAX} más`,540,first+rows*(h+46)+2)}
 const boxes=[data.genres[0]&&["MI GÉNERO FAVORITO",data.genres[0][0]],data.writer&&["MI PLUMA FAVORITA",data.writer]].filter(Boolean);
 boxes.forEach(([label,value],i)=>show(x,s,3.6+i*.4,()=>{const w=boxes.length>1?455:700,left=540-(boxes.length*w+(boxes.length-1)*30)/2+i*(w+30);
  x.fillStyle="#F7F5F0";x.beginPath();x.roundRect?.(left,1495,w,170,34);x.fill();
  x.fillStyle="#176F76";x.font=sans(28,"700");x.fillText(label,left+w/2,1545,w-30);x.fillStyle="#202829";x.font=serif(46);wrap(x,value,left+w/2,1601,2,46,w-40)}));
 footer(x,logo);
}
export async function yearCard(data,year,covers,logo){
 const [c,x]=canvas("#176F76");paintYear(x,data,year,covers,logo);return toFile(c,`bukmi-mi-${year}.png`);
}
// Colores de la tarjeta de personalidad. Cada persona elige el suyo.
export const THEMES={nube:{name:"Blanco nube",bg:"#F0EEE9",ink:"#202829",box:"#FFFFFF",label:"#176F76",light:true},
 aqua:{name:"Celeste",bg:"#85CED1",ink:"#12343B",box:"#F7F5F0",label:"#14606A",light:true},
 burdeo:{name:"Burdeo",bg:"#6D1F33",ink:"#F7F5F0",box:"#F7F5F0",label:"#6D1F33",light:false}};
// Tarjeta de personalidad en el segundo "s" de la animación (sin "s": quieta, con todo a la vista).
function paintType(x,data,year,logo,s=99,theme=THEMES.nube){
 const t=data.type;
 const still=s>=99, m=still?0:s;
 x.textAlign="center";x.fillStyle=theme.bg;x.fillRect(0,0,W,H);
 x.fillStyle=theme.light?theme.ink+"12":"#ffffff18";[[80,230,210],[1030,560,170],[60,1250,150],[960,1500,90]].forEach(([px,py,r],i)=>{x.beginPath();x.arc(px+Math.sin(m*1.1+i*2)*40,py+Math.cos(m*.9+i)*55,r,0,7);x.fill()});
 x.font=sans(34);for(let i=0;i<9;i++){x.save();x.globalAlpha=still?.5:.25+.6*Math.abs(Math.sin(m*2+i*1.7));x.fillStyle=theme.ink;x.fillText("✦",90+(i*397)%920,120+(i*523)%1480);x.restore()}
 x.fillStyle=theme.ink;x.font=sans(44);x.fillText(`En ${year} fui…`,540,140);
 x.save();const pop=still?1:.6+.4*ease(s,0,.8);x.translate(540,340+Math.sin(m*2.4)*16);x.rotate(still?0:Math.sin(m*1.8)*.09);x.scale(pop,pop);x.fillStyle=theme.ink;x.font=sans(230);x.fillText(t.emoji,0,80);x.restore();
 let y;x.font=serif(108);show(x,s,.5,()=>{x.fillStyle=theme.ink;y=wrap(x,t.name,540,560,2,112)});
 y??=560+112;x.font=sans(44);const textY=y;y+=x.measureText(t.text).width>1760?174:x.measureText(t.text).width>880?116:58;
 show(x,s,1.1,()=>{x.fillStyle=theme.ink;x.font=sans(44);wrap(x,t.text,540,textY,3,58,880)});
 y+=20;[["MI SUPERPODER",t.power],["MI DEBILIDAD",t.weak],["MI FRASE","«"+t.phrase+"»"]].forEach(([label,value],i)=>{const top=y;y+=215;
  show(x,s,1.7+i*.6,()=>{x.fillStyle=theme.box;x.beginPath();x.roundRect?.(80,top,920,190,36);x.fill();
  x.fillStyle=theme.label;x.font=sans(32,"700");x.fillText(label,540,top+55);x.fillStyle="#202829";x.font=sans(40);wrap(x,value,540,top+112,2,48,850)})});
 if(data.mix.length)show(x,s,3.6,()=>{x.fillStyle=theme.ink;x.font=sans(40,"700");wrap(x,data.mix.map(m=>`${m[1]}% ${m[0]}`).join("  ·  "),540,y+55,2,52)});
 footer(x,logo,theme.light);
}
export async function typeCard(data,year,topImg,logo,theme){
 const [c,x]=canvas("#000");paintType(x,data,year,logo,99,theme);return toFile(c,"bukmi-personalidad.png");
}
// Arma el video cuadro por cuadro, cada uno con su hora exacta: si el teléfono es lento solo demora más,
// pero el video no se pega ni queda con una duración rara. Devuelve null si el teléfono no puede hacerlo así.
const FPS=30,SECONDS=6;
async function encode(view,paint,name){
 if(!globalThis.VideoEncoder||!globalThis.VideoFrame)return null;
 const config={codec:"avc1.4d0028",width:720,height:1280,bitrate:5e6,framerate:FPS};
 if(!(await VideoEncoder.isConfigSupported(config)).supported)return null;
 const {Muxer,ArrayBufferTarget}=await import("./mp4-muxer.js");
 const c=document.createElement("canvas");c.width=720;c.height=1280;const x=c.getContext("2d");x.scale(2/3,2/3);
 const muxer=new Muxer({target:new ArrayBufferTarget(),video:{codec:"avc",width:720,height:1280},fastStart:"in-memory"});
 let failed=null;
 const encoder=new VideoEncoder({output:(chunk,meta)=>muxer.addVideoChunk(chunk,meta),error:e=>failed=e});
 encoder.configure(config);
 const pause=()=>new Promise(ok=>setTimeout(ok,0));
 try{for(let i=0;i<FPS*SECONDS;i++){if(failed)throw failed;if(!view.isConnected)return null;
   paint(x,i/FPS);const frame=new VideoFrame(c,{timestamp:Math.round(i*1e6/FPS),duration:Math.round(1e6/FPS)});
   encoder.encode(frame,{keyFrame:i%FPS==0});frame.close();
   do await pause();while(encoder.encodeQueueSize>4&&!failed)}
  await encoder.flush();if(failed)throw failed;muxer.finalize();
  return new File([muxer.target.buffer],name,{type:"video/mp4"})}
 finally{if(encoder.state!="closed")encoder.close()}
}
// Muestra la tarjeta animada en pantalla (mientras esté a la vista).
function play(view,paint){
 view.width=720;view.height=1280;const x=view.getContext("2d");x.scale(2/3,2/3);let start;
 const frame=now=>{if(!view.isConnected)return;start??=now;const r=view.getBoundingClientRect();
  if(r.bottom>0&&r.top<innerHeight)paint(x,((now-start)/1000)%8);requestAnimationFrame(frame)};
 paint(x,99);requestAnimationFrame(frame);
}
async function record(view,paint,name){
 const video=await encode(view,paint,name).catch(()=>null);
 if(!view.isConnected)return null;
 if(video){play(view,paint);return video}
 return live(view,paint,name);
}
// Para teléfonos sin lo anterior: graba la animación en vivo durante 6 segundos.
function live(view,paint,name){
 view.width=720;view.height=1280;const x=view.getContext("2d");x.scale(2/3,2/3);
 const mime=["video/mp4;codecs=avc1","video/mp4"].find(m=>globalThis.MediaRecorder?.isTypeSupported(m));
 return new Promise(done=>{let rec,start;const parts=[];
  const frame=now=>{if(!view.isConnected){if(rec?.state=="recording")rec.stop();return}
   start??=now;const s=(now-start)/1000,busy=rec?.state=="recording",r=view.getBoundingClientRect();
   if(busy||(r.bottom>0&&r.top<innerHeight))paint(x,s%8);
   if(busy&&s>=6)rec.stop();requestAnimationFrame(frame)};
  paint(x,99);paint(x,0); // prepara las portadas antes de empezar a grabar
  try{if(!mime||!view.captureStream)throw 0;
   rec=new MediaRecorder(view.captureStream(30),{mimeType:mime,videoBitsPerSecond:5e6});
   rec.ondataavailable=e=>e.data.size&&parts.push(e.data);
   rec.onstop=()=>done(view.isConnected&&parts.length?new File(parts,name,{type:"video/mp4"}):null);
   rec.onerror=()=>done(null);rec.start()}
  catch{rec=null;done(null)}
  requestAnimationFrame(frame)});
}
export const typeVideo=(view,data,year,logo,theme)=>record(view,(x,s)=>paintType(x,data,year,logo,s,theme),"bukmi-personalidad.mp4");
export const yearVideo=(view,data,year,covers,logo)=>record(view,(x,s)=>paintYear(x,data,year,covers,logo,s),`bukmi-mi-${year}.mp4`);

// "Acabo de terminar": la historia de un libro, con su portada difuminada de fondo.
// Safari no tiene desenfoque en canvas, así que se difumina achicando la portada y volviendo a agrandarla.
const soft=new WeakMap();
function blurred(img){if(!soft.has(img)){const step=(src,w,h)=>{const c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(src,0,0,w,h);return c};
 soft.set(img,step(step(step(img,18,32),54,96),162,288))}return soft.get(img)}
function paintFinish(x,book,logo,s=99){
 const still=s>=99,m=still?0:s;x.textAlign="center";x.fillStyle="#6D1F33";x.fillRect(0,0,W,H);
 if(book.img){const k=1.08+Math.sin(m*.6)*.05;x.drawImage(blurred(book.img),(W-W*k)/2,(H-H*k)/2,W*k,H*k);x.fillStyle="#1B101899";x.fillRect(0,0,W,H)}
 show(x,s,0,()=>{x.fillStyle="#F7F5F0";x.font=sans(40,"700");x.fillText("A C A B O   D E   T E R M I N A R",540,145,960)},-40);
 const up=ease(s,.2,.9),float=still?0:Math.sin(m*1.9)*10;
 if(up){x.save();x.globalAlpha=up;x.shadowColor="#0009";x.shadowBlur=60;x.shadowOffsetY=28;drawCover(x,book.img,book.title,260,220+(1-up)*260+float,560,840);x.restore()}
 let y=1160;show(x,s,.9,()=>{x.fillStyle="#F7F5F0";x.font=serif(70);y=wrap(x,book.title,540,1160,2,78)},30);
 x.font=serif(70);const author=y>1160?y-12:x.measureText(book.title).width>940?1304:1226;
 show(x,s,1.2,()=>{x.fillStyle="#F7F5F0cc";x.font=sans(42);x.fillText(book.author,540,author,900)},30);
 if(book.rating){const n=Number(book.rating),fill=n*ease(s,1.5,1.2);
  x.font="92px serif";x.textAlign="left";const w=x.measureText("★★★★★").width,left=540-w/2;
  x.fillStyle="#ffffff40";x.fillText("★★★★★",left,1435);x.save();x.beginPath();x.rect(left,1340,w*fill/5,130);x.clip();x.fillStyle="#EAAE92";x.fillText("★★★★★",left,1435);x.restore();x.textAlign="center"}
 if(book.word){const p=ease(s,2.6,.5);if(p){x.save();x.globalAlpha=p;const bounce=still?1:1+(1-p)*.5+Math.sin(m*3)*.015;x.translate(540,book.rating?1560:1480);x.rotate(-.035);x.scale(bounce,bounce);
  x.font=serif(66);const w=Math.min(940,x.measureText(book.word).width+100);x.fillStyle="#F0EEE9";x.beginPath();x.roundRect?.(-w/2,-62,w,124,62);x.fill();x.fillStyle="#6D1F33";x.fillText(book.word,0,23,w-60);x.restore()}}
 footer(x,logo);
}
export async function finishCard(book,logo){const [c,x]=canvas("#6D1F33");paintFinish(x,book,logo);return toFile(c,"bukmi-terminado.png")}
export const finishVideo=(view,book,logo)=>record(view,(x,s)=>paintFinish(x,book,logo,s),"bukmi-terminado.mp4");
