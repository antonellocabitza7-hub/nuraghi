// N telefoni finti giocano una partita intera passando dalla rete vera e toccando la mappa. N=3 node strumenti/prova-partita.mjs [indirizzo]
import puppeteer from 'puppeteer-core';import fs from 'node:fs';import {server} from './server.mjs';import {pensa} from '../docs/js/bot.js';import {TERR} from '../docs/js/mappa.js';
const N=+process.env.N||3,url=process.argv[2]||'http://localhost:5192/',s=process.argv[2]?null:await server(),DIR='prove/schermate';fs.rmSync(DIR,{recursive:true,force:true});fs.mkdirSync(DIR,{recursive:true});
const b=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--mute-audio','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
const errori=[],nap=ms=>new Promise(r=>setTimeout(r,ms)),MIS=[[390,844],[360,640],[412,915],[1280,800],[375,667],[390,844]],tel=[];
for(let i=0;i<N;i++){const c=await b.createBrowserContext(),p=await c.newPage(),[w,h]=MIS[i];await p.setViewport({width:w,height:h,isMobile:w<900,hasTouch:w<900});p.on('pageerror',e=>errori.push(i+': '+e.message));p.on('console',m=>m.type()==='error'&&errori.push(i+': '+m.text()));await p.goto(url);tel.push(p)}
const visti=new Set(),foto=async(p,n)=>{if(visti.has(n))return;visti.add(n);await nap(450);const o=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,document.querySelector('.gioco')?Math.max(document.documentElement.scrollHeight-innerHeight,document.querySelector('.banco').scrollHeight-document.querySelector('.banco').clientHeight):0,...[...document.querySelectorAll('.b,.piedi button,.posto')].filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>x.textContent)]);if(o[0]>0||o[1]>0||o.length>2)errori.push(n+' esce: '+o);await p.screenshot({path:`${DIR}/${n}.png`})};
const clic=(p,sel)=>p.evaluate(s=>{const e=[...document.querySelectorAll(s)].find(x=>!x.disabled);e?.click();return!!e},sel);
// tocco vero, nel punto della pedina
const terra=async(p,i)=>{const r=await p.evaluate(([x,y])=>{const m=document.querySelector('#mappa'),q=new DOMPoint(x,y).matrixTransform(m.getScreenCTM());return[q.x,q.y]},[TERR[i].x,TERR[i].y]);const m=p.viewport().isMobile;m?await p.touchscreen.tap(...r):await p.mouse.click(...r)};
const A=tel[0];await foto(A,'0-casa');await clic(A,'[data-x=regole]');await foto(A,'0-regole');await clic(A,'[data-f=casa]');await clic(A,'[data-x=crea]');await A.type('#nome','Anna');await foto(A,'0-crea');await clic(A,'form .b');await A.waitForSelector('.codice');const cod=await A.$eval('.codice',e=>e.textContent);
for(let i=1;i<N;i++){const p=tel[i];await p.goto(url+'#'+cod);await p.reload();await p.waitForSelector('#cod');await p.type('#nome',['','Bruno','Massimiliano','Carla','Elsa','Ugo'][i]);await clic(p,'form .b');await p.waitForSelector('.chi',{timeout:25000})}
if(N<6)await clic(A,'[data-f=bot][data-x=normale]');await nap(1500);await foto(A,'0-sala');await foto(tel[1],'1-sala');await clic(A,`[data-f=giri][data-x="${process.env.GIRI||8}"]`);await clic(A,'[data-f=inizia]');for(const p of tel)await p.waitForSelector('.gioco',{timeout:20000});
const leggi=p=>p.evaluate(()=>{const G=__nur().G;return G?.S&&{S:G.S,io:G.S.g.findIndex(g=>g.id===__nur().memo.id)}});
const t0=Date.now();let ricarica=false,mosse=0,rifiuti=0,caduto=false;
for(;;){if(Date.now()-t0>560000)throw Error('troppo lunga');let finiti=0;
 for(const[i,p]of tel.entries()){const x=await leggi(p);if(!x)continue;const{S,io}=x;if(S.fase==='fine'){finiti++;continue}
  if(!ricarica&&i===1&&S.giro===3){ricarica=true;await p.reload();await foto(p,'1-riprendi');await clic(p,'[data-f=riprendi]');const r=Date.now();await p.waitForSelector('.gioco',{timeout:20000});console.log('telefono 1 rientrato in',Date.now()-r,'ms');continue}
  if(!caduto&&i===0&&S.giro===4&&S.turno===0){caduto=true;await p.reload();await clic(p,'[data-f=riprendi]');await p.waitForSelector('.gioco',{timeout:20000});console.log('chi ospita ha ricaricato e ripreso');await nap(3000);continue}
  if(S.turno!==io||!S.g[io].vivo){await foto(p,i+'-guarda-'+(S.ult?.tipo||''));continue}
  const a=pensa(S,io);if(!a)continue;const v=S.v;mosse++;
  if(a.t==='piazza'){for(const[k,n]of Object.entries(a.dove))for(let q=0;q<n;q++)await terra(p,+k);await foto(p,i+'-rinforzi');if(!await clic(p,'[data-f=schiera]'))errori.push(i+' schiera spento')}
  else if(a.t==='attacca'){const da=await p.evaluate(()=>__nur().sel.da);if(da!==a.da)await terra(p,a.da);await foto(p,i+'-scelta');await terra(p,a.a);await foto(p,i+'-attacco');if(!await clic(p,a.tutto?'[data-f=attaccatutto]':'[data-f=attacca]'))errori.push(i+' attacco non pronto '+TERR[a.da].n+'>'+TERR[a.a].n)}
  else if(a.t==='basta'){await p.evaluate(()=>__nur().sel.a!=null&&document.querySelector('[data-f=annulla]').click());await foto(p,i+'-dopo-attacchi');await clic(p,'[data-f=basta]')}
  else if(a.t==='occupa'){await foto(p,i+'-occupa');await clic(p,'[data-f=occupa]')}
  else if(a.t==='marcia'){await terra(p,a.da);await terra(p,a.a);await foto(p,i+'-marcia');await clic(p,'[data-f=marcia]')}
  else if(a.t==='fine')await clic(p,'[data-f=fineturno]');
  else if(a.t==='dono'){const k=S.g[io].doni[a.i];await clic(p,'[data-f=foglio][data-x=doni]');await foto(p,i+'-doni');await clic(p,`[data-f=usa][data-x="${a.i}"]`);if(['spia','tregua'].includes(k)){await foto(p,i+'-su-chi');await clic(p,`[data-f=sudichi][data-x="${a.su}"]`);await nap(700);if(k==='spia')await foto(p,i+'-spia');await clic(p,'[data-f=chiudi]')}else if(a.su!=null)await terra(p,a.su)}
  try{await p.waitForFunction(v=>__nur().G.S.v>v,{timeout:6000},v)}catch{rifiuti++;errori.push(`${i} mossa ferma ${JSON.stringify(a)}`)}
  if(a.t==='attacca'&&!a.tutto)await foto(p,i+'-dadi')}
 if(finiti===N)break;await nap(120)}
await nap(1500);const fin=await Promise.all(tel.map(async p=>{const{S}=await leggi(p);return JSON.stringify([S.vince,S.t,S.giro])}));console.log(fin.every(x=>x===fin[0])?`stesso risultato su ${N} telefoni`:'RISULTATI DIVERSI',Math.round((Date.now()-t0)/1000)+'s',mosse,'mosse,',rifiuti,'ferme');
for(const[i,p]of tel.entries())await foto(p,i+'-fine');await clic(A,'[data-f=chiudi]');await clic(A,'[data-f=foglio][data-x=punti]');await foto(A,'0-punti');await clic(A,'[data-f=chiudi]');await clic(A,'[data-f=foglio][data-x=ob]');await foto(A,'0-obiettivo');await clic(A,'[data-f=chiudi]');await clic(A,'[data-f=foglio][data-x=fine]');await clic(A,'[data-f=ancora]');await tel[1].waitForSelector('.codice',{timeout:15000});await foto(tel[1],'1-ancora');
console.log('errori:',errori.length?[...new Set(errori)].join('\n'):'nessuno');console.log(fs.readdirSync(DIR).join(' '));await b.close();s?.close();process.exit(0);
