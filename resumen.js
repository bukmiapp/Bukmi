// "Mi año lector": todo sale de los libros que la persona marcó como leídos.
const TYPES=[
 {name:"Corazón romántico",emoji:"💘",genres:["Romance"],text:"Lees con el corazón y siempre quieres saber si terminan juntos."},
 {name:"Detective de medianoche",emoji:"🕵️",genres:["Thriller","Policial"],text:"Un capítulo más… y otro. No duermes hasta saber quién fue."},
 {name:"Alma de otros mundos",emoji:"🐉",genres:["Fantasía","Ciencia ficción"],text:"Este mundo te queda chico: lees para viajar a otros."},
 {name:"Sin miedo a la oscuridad",emoji:"🌘",genres:["Terror"],text:"Te gusta ese escalofrío que obliga a mirar detrás de la puerta."},
 {name:"Viaje en el tiempo",emoji:"🕰️",genres:["Histórica"],text:"Cada libro es un boleto a otra época."},
 {name:"Mente curiosa",emoji:"🔎",genres:["Biografía","No ficción","Autoayuda"],text:"Lees para entender la vida real, y un poco a ti."},
 {name:"Alma clásica",emoji:"🕯️",genres:["Clásicos","Poesía"],text:"Las buenas palabras no pasan de moda."},
 {name:"Corazón de novela",emoji:"📖",genres:["Novela"],text:"Lo tuyo son las buenas historias y los personajes que se quedan contigo."},
 {name:"Espíritu joven",emoji:"✨",genres:["Juvenil","Cómic y manga"],text:"Lees con intensidad y sin pedir permiso."}];
const EXPLORER={name:"Espíritu explorador",emoji:"🧭",text:"No te casas con un género: pruebas de todo."};

export function summary(all,year){
 const read=all.filter(s=>s.status=="leido"&&s.finished?.startsWith(year));
 const rated=read.filter(s=>s.rating), withPages=read.map(s=>s.pages||s.books.pages).filter(Boolean);
 const count=list=>Object.entries(list.reduce((o,k)=>(k&&(o[k]=(o[k]||0)+1),o),{})).sort((a,b)=>b[1]-a[1]);
 const genres=count(read.map(s=>s.genre)), tagged=genres.reduce((t,g)=>t+g[1],0);
 let type=null;
 if(tagged){const scores=TYPES.map(t=>[t,genres.filter(g=>t.genres.includes(g[0])).reduce((n,g)=>n+g[1],0)]).sort((a,b)=>b[1]-a[1]);
  type=genres.length>=3&&scores[0][1]/tagged<0.4?EXPLORER:scores[0][0]}
 const pages=withPages.reduce((a,b)=>a+Number(b),0), average=rated.length?rated.reduce((a,s)=>a+Number(s.rating),0)/rated.length:0;
 const author=count(read.map(s=>s.books.author))[0];
 const traits=[];
 if(average>=4.3)traits.push("Repartes estrellas con generosidad");else if(average&&average<=3)traits.push("Tienes un paladar exigente");
 if(withPages.length&&pages/withPages.length>=400)traits.push("No te asustan los libros gorditos");
 if(author?.[1]>=2)traits.push("Fiel a "+author[0]);
 const top=[...rated].sort((a,b)=>b.rating-a.rating||b.favorite-a.favorite)[0]||read.find(s=>s.favorite)||null;
 return {read,pages,withPages:withPages.length,average,top,genres,type,traits,untagged:read.filter(s=>!s.genre)};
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
function footer(x,logo){if(!logo)return;const h=200,w=h*logo.width/logo.height;x.fillStyle="#E4F0F1";x.beginPath();x.roundRect?.(540-w/2-40,1680,w+80,h+30,40);x.fill();x.drawImage(logo,540-w/2,1695,w,h)}

export async function yearCard(data,year,covers,logo){
 const [c,x]=canvas("#176F76");
 x.fillStyle="#F2D6C8";x.font=serif(84);x.fillText(`Mi ${year} en libros`,540,170);
 x.fillStyle="#F7F5F0";x.font=serif(300);x.fillText(String(data.read.length),540,470);
 x.font=sans(52);x.fillText(data.read.length==1?"libro leído":"libros leídos",540,545);
 const facts=[data.pages?`${data.pages.toLocaleString("es-CL")} páginas`:"",data.average?`★ ${data.average.toFixed(1).replace(".",",")} promedio`:""].filter(Boolean).join("  ·  ");
 x.font=sans(44,"700");x.fillStyle="#EAAE92";x.fillText(facts,540,625);
 const n=Math.min(8,covers.length),cols=Math.min(4,n),w=220,h=330;
 for(let i=0;i<n;i++){const row=Math.floor(i/4),inRow=Math.min(cols,n-row*4),px=540-(inRow*240-20)/2+(i%4)*240,py=700+row*390;
  drawCover(x,covers[i].img,covers[i].title,px,py,w,h);x.fillStyle="#EAAE92";x.fillRect(60,py+h,960,22)}
 if(data.type){x.fillStyle="#F7F5F0";x.font=sans(40);x.fillText("Mi personalidad lectora",540,1545);x.font=serif(64);x.fillText(`${data.type.emoji} ${data.type.name}`,540,1625,1000)}
 footer(x,logo);return toFile(c,`bukmi-mi-${year}.png`);
}
export async function typeCard(data,year,topImg,logo){
 const [c,x]=canvas("#F2D6C8");
 x.fillStyle="#176F76";x.font=sans(52,"700");x.fillText(`Mi personalidad lectora ${year}`,540,170);
 x.font=sans(220);x.fillText(data.type.emoji,540,450);
 x.fillStyle="#202829";x.font=serif(104);let y=wrap(x,data.type.name,540,610,2,112);
 x.font=sans(48);y=wrap(x,data.type.text,540,y+30,4,64,860);
 x.fillStyle="#176F76";x.font=sans(40,"700");for(const t of data.traits.slice(0,2)){y=wrap(x,"• "+t,540,y+36,1,52)}
 if(data.top){x.fillStyle="#202829";x.font=sans(40);x.fillText("Mi libro del año",540,1180);drawCover(x,topImg,data.top.books.title,390,1220,300,440)}
 footer(x,logo);return toFile(c,"bukmi-personalidad.png");
}
