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

export const FORMATS={papel:{emoji:"📖",name:"Papel",title:"Team papel",text:"Amas pasar las páginas y oler libro nuevo."},
 digital:{emoji:"📱",name:"Kindle / digital",title:"Team digital",text:"Tu biblioteca entera cabe en la cartera."},
 audio:{emoji:"🎧",name:"Audiolibro",title:"Team audiolibro",text:"Las historias te acompañan a todas partes."}};
const HYBRID={emoji:"🔀",title:"Team híbrido",text:"Papel, pantalla o audífonos: lo importante es la historia."};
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
  if(love/tagged>=0.6)type=byName("Corazón sin remedio");
  else if(love&&heart/tagged>=0.5)type=FEELINGS;
  else if(top/tagged>=0.4)type=TYPES.find(t=>t.genres.includes(g));
  else if(n("Novela")/tagged>=0.4)type=byName("Adicto al drama ajeno");
  else if(genres.length>=4&&genres[0][1]/tagged<0.35)type=EXPLORER;
  else type=TYPES.find(t=>t.genres.includes(genres[0][0]))||EXPLORER}
 else if(read.length)type=BY_COUNT.find(c=>read.length>=c[0])[1];
 const mix=genres.slice(0,3).map(([g,n])=>[g,Math.round(100*n/tagged)]);
 const average=rated.length?rated.reduce((a,s)=>a+Number(s.rating),0)/rated.length:0;
 const top=[...rated].sort((a,b)=>b.rating-a.rating||b.favorite-a.favorite)[0]||read.find(s=>s.favorite)||null;
 const formats=count(read.map(s=>s.format)),known=formats.reduce((t,f)=>t+f[1],0);
 let format=null;
 if(known){const [key,n]=formats[0];format={...(n/known>=0.6?FORMATS[key]:HYBRID),mix:formats.map(([k,n])=>`${FORMATS[k].name} ${Math.round(100*n/known)}%`).join(" · ")}}
 return {read,average,top,genres,mix,type,format,favorites:read.filter(s=>s.favorite).length};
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
function footer(x,logo){if(!logo)return;const c=document.createElement("canvas");c.width=logo.width;c.height=logo.height;const l=c.getContext("2d");l.drawImage(logo,0,0);
 const top=Math.round(c.height*0.744),img=l.getImageData(0,top,c.width,c.height-top),p=img.data;
 for(let i=0;i<p.length;i+=4)if(p[i]<90&&p[i+1]<90&&p[i+2]<90){p[i]=247;p[i+1]=245;p[i+2]=240}
 l.putImageData(img,0,top);const h=220,w=h*c.width/c.height;x.drawImage(c,540-w/2,1678,w,h)}

export async function yearCard(data,year,covers,logo){
 const [c,x]=canvas("#176F76");
 x.fillStyle="#F2D6C8";x.font=serif(84);x.fillText(`Mi ${year} en libros`,540,170);
 x.fillStyle="#F7F5F0";x.font=serif(300);x.fillText(String(data.read.length),540,470);
 x.font=sans(52);x.fillText(data.read.length==1?"libro leído":"libros leídos",540,545);
 const facts=[data.favorites?`♥ ${data.favorites} ${data.favorites==1?"favorito":"favoritos"}`:"",data.average?`★ ${data.average.toFixed(1).replace(".",",")} promedio`:""].filter(Boolean).join("  ·  ");
 x.font=sans(44,"700");x.fillStyle="#EAAE92";x.fillText(facts,540,625);
 if(data.format){x.fillStyle="#F7F5F0";x.font=sans(36);x.fillText(`${data.format.emoji} ${data.format.title}`,540,678)}
 const n=Math.min(8,covers.length),cols=Math.min(4,n),w=220,h=330;
 for(let i=0;i<n;i++){const row=Math.floor(i/4),inRow=Math.min(cols,n-row*4),px=540-(inRow*240-20)/2+(i%4)*240,py=700+row*390;
  drawCover(x,covers[i].img,covers[i].title,px,py,w,h);x.fillStyle="#EAAE92";x.fillRect(60,py+h,960,22)}
 if(data.type){x.fillStyle="#F7F5F0";x.font=sans(40);x.fillText("Mi personalidad lectora",540,1545);x.font=serif(64);x.fillText(`${data.type.emoji} ${data.type.name}`,540,1625,1000)}
 footer(x,logo);return toFile(c,`bukmi-mi-${year}.png`);
}
export async function typeCard(data,year,topImg,logo){
 const t=data.type,[c,x]=canvas(t.color);
 x.fillStyle="#ffffff18";for(const [px,py,r] of [[80,230,210],[1030,560,170],[60,1250,150]]){x.beginPath();x.arc(px,py,r,0,7);x.fill()}
 x.fillStyle="#F7F5F0";x.font=sans(44);x.fillText(`En ${year} fui…`,540,140);
 x.font=sans(230);x.fillText(t.emoji,540,420);
 x.font=serif(108);let y=wrap(x,t.name,540,560,2,112);
 x.font=sans(44);y=wrap(x,t.text,540,y,3,58,880);
 y+=20;for(const [label,value] of [["MI SUPERPODER",t.power],["MI DEBILIDAD",t.weak],["MI FRASE","«"+t.phrase+"»"]]){
  x.fillStyle="#F7F5F0";x.beginPath();x.roundRect?.(80,y,920,190,36);x.fill();
  x.fillStyle=t.color;x.font=sans(32,"700");x.fillText(label,540,y+55);x.fillStyle="#202829";x.font=sans(40);wrap(x,value,540,y+112,2,48,850);y+=215}
 if(data.mix.length){x.fillStyle="#F7F5F0";x.font=sans(40,"700");wrap(x,data.mix.map(m=>`${m[1]}% ${m[0]}`).join("  ·  "),540,y+55,2,52)}
 footer(x,logo);return toFile(c,"bukmi-personalidad.png");
}
