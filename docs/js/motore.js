// Regole del gioco. Gira solo sul telefono di chi crea la partita; gli altri ricevono una copia.
import {TERR,ZONE,NOME,PARTENZA,usaMappa} from './mappe.js';
export const TRIBU=['Iliesi','Balari','Corsi','Shardana','Fenici','Giganti'];
export const MAXG=6,MAXDONI=5;
export const DONI={
 navi:{n:'Navi',d:'In questo turno puoi attaccare via mare: da una tua costa a qualunque altra costa, fino alla prima conquista.'},
 festa:{n:'Festa grande',d:'Arrivano 4 guerrieri in un tuo territorio.',su:'mio'},
 torre:{n:'Mastri di pietra',d:'Costruisci un nuraghe in un tuo territorio che non ce l’ha.',su:'miolibero'},
 grandine:{n:'Grandine',d:'Un territorio nemico perde metà dei guerrieri, al massimo 4.',su:'nemico'},
 giara:{n:'Cavallini della Giara',d:'In questo turno puoi fare una marcia in più.'},
 spia:{n:'Occhi nella macchia',d:'Scopri l’obiettivo segreto di un avversario. Lo vedi solo tu.',su:'chi'},
 tregua:{n:'Tregua',d:'Un avversario non può attaccarti fino al tuo prossimo turno.',su:'chi'}};
const MAZZO=['navi','navi','festa','festa','festa','torre','torre','grandine','grandine','giara','spia','tregua','tregua'];
export const diZona=z=>TERR.map((t,i)=>i).filter(i=>TERR[i].z===z);
const COSTA_EST=[0,2,3,11,13,22,23,25,29],COSTA_OVEST=[4,5,16,18,20,26,32];
const quanti=(n,a)=>({2:a,3:a-3,4:a-5,5:a-6,6:a-7})[n];
export function obiettivi(n,torri=true){if(NOME==='mondo')return mondo(n,torri);const L=[
 {k:'zone',z:[0,4]},{k:'zone',z:[0,3]},{k:'zone',z:[4,1]},{k:'zone',z:[2,4]},{k:'zone',z:[3,4]},{k:'zone',z:[2,0]},{k:'zone',z:[1,0]},
 {k:'terre',n:quanti(n,22)},{k:'torri',n:n<4?4:3,t:quanti(n,n<4?18:21)},{k:'costa',l:'est',d:'tutta la costa est',L:COSTA_EST},{k:'costa',l:'ovest',d:'tutta la costa ovest',L:COSTA_OVEST,t:quanti(n,n<4?17:19)}];if(n===2)for(const o of L)if(o.k==='zone'||o.l==='est')o.t=20;return torri?L:L.filter(o=>o.k!=='torri')}
// obiettivi della mappa del mondo: viaggi e rotte
const lista=(l,d,nomi)=>({k:'costa',l,d,L:nomi.map(n=>{const i=TERR.findIndex(t=>t.n===n);if(i<0)throw Error(n);return i})});
function mondo(n,torri){const q=a=>({2:a,3:a-5,4:a-8,5:a-10,6:a-11})[n],L=[{k:'zone',z:[0,1]},{k:'zone',z:[1,3]},{k:'zone',z:[7,5]},{k:'zone',z:[4,2]},{k:'zone',z:[7,6]},{k:'zone',z:[0,7]},{k:'zone',z:[3,4]},{k:'zone',z:[1,2]},
 lista('seta','la Via della seta, da un capo all’altro',['Cina del Sud','Cina del Nord','Mongolia','Tibet','Steppe','Persia','Mesopotamia','Anatolia']),
 lista('mediterraneo','tutto il giro del Mediterraneo',['Iberia','Francia','Italia','Balcani','Anatolia','Mesopotamia','Nilo','Maghreb']),
 lista('pacifico','la grande rotta del Pacifico',['Grande Nord','Rocciose','Mesoamerica','Ande','Lena','Giappone','Sonda','Nuova Guinea','Australia Est']),
 lista('nord','tutte le terre del Grande Freddo',['Grande Nord','Québec','Groenlandia','Scandinavia','Volga','Urali','Siberia','Lena']),
 {k:'terre',n:q(31)}];if(torri)L.push({k:'torri',n:n<4?4:3,t:q(n<4?25:28)});if(n===2)for(const o of L)if(o.L||o.k==='zone')o.t=27;return L}
export function dettoObiettivo(o){return!o?'':o.k==='zone'?`Conquista per intero ${ZONE[o.z[0]].n} e ${ZONE[o.z[1]].n}${o.t?`, con almeno ${o.t} territori in tutto`:''}.`:o.k==='terre'?`Arriva a ${o.n} territori.`:o.k==='torri'?`Possiedi ${o.n} nuraghi e almeno ${o.t} territori.`:`Conquista ${o.d||'tutta la costa '+o.l}${o.t?` e almeno ${o.t} territori`:''}.`}
export const terreDi=(S,p)=>S.t.reduce((a,t,i)=>(t.p===p&&a.push(i),a),[]);
export const zoneDi=(S,p)=>ZONE.map((_,z)=>z).filter(z=>diZona(z).every(i=>S.t[i].p===p));
export const torriDi=(S,p)=>S.t.filter(t=>t.p===p&&t.nur).length;
export function progresso(S,p,o=S.g[p].ob){const T=terreDi(S,p);if(!o)return[0,1];
 if(o.k==='zone'){const L=[...diZona(o.z[0]),...diZona(o.z[1])];return[L.filter(i=>S.t[i].p===p).length+(o.t?Math.min(T.length,o.t):0),L.length+(o.t||0)]}
 if(o.k==='terre')return[Math.min(T.length,o.n),o.n];if(o.k==='torri')return[Math.min(torriDi(S,p),o.n)+Math.min(T.length,o.t),o.n+o.t];
 return[o.L.filter(i=>S.t[i].p===p).length+(o.t?Math.min(T.length,o.t):0),o.L.length+(o.t||0)]}
export const rinforzi=(S,p)=>2+Math.floor(terreDi(S,p).length/4)+zoneDi(S,p).reduce((a,z)=>a+ZONE[z].b,0);
export const punti=(S,p)=>S.g[p].vivo?terreDi(S,p).length+zoneDi(S,p).reduce((a,z)=>a+ZONE[z].b,0)+2*torriDi(S,p):0;
export const inTregua=(S,att,dif)=>S.tregue.some(x=>x.con===att&&x.da===dif);
export function bersagli(S,da){const t=S.t[da];if(!t||t.n<2)return[];const L=new Set(TERR[da].v);if(S.mare&&TERR[da].mare)TERR.forEach((x,i)=>x.mare&&i!==da&&L.add(i));return[...L].filter(i=>S.t[i].p!==t.p&&!inTregua(S,t.p,S.t[i].p))}
export function raggiungibili(S,da){const p=S.t[da].p,V=new Set([da]),C=[da];while(C.length)for(const j of TERR[C.pop()].v)if(S.t[j].p===p&&!V.has(j)){V.add(j);C.push(j)}V.delete(da);return[...V]}
export const chiGioca=S=>S.turno;

export class Motore{
 constructor({S,rnd=Math.random}={}){this.rnd=rnd;usaMappa(S?.imp.mappa);this.S=S||{v:1,fase:'sala',g:[],t:[],imp:{giri:12,mappa:'isola',semplici:false},turno:0,giro:1,dar:0,occ:null,preso:false,mare:false,marce:1,tregue:[],ult:null,nu:0,cron:[],vince:null,perche:''}}
 caso(n){return Math.floor(this.rnd()*n)}
 mescola(L){L=[...L];for(let i=L.length-1;i>0;i--){const j=this.caso(i+1);[L[i],L[j]]=[L[j],L[i]]}return L}
 dado(){return 1+this.caso(6)}
 dico(t,x={}){const S=this.S;S.cron.push(t);if(S.cron.length>40)S.cron.shift();S.ult={...x,n:++S.nu,testo:t}}
 fai(p,a){const S=this.S,ok=this.#fai(p,a);if(ok)S.v++;return!!ok}
 #fai(p,a){const S=this.S,g=S.g[p];
  if(a.t==='entra'){if(S.g.some(x=>x.id===a.id)){const x=S.g.find(x=>x.id===a.id);if(!x.bot&&!x.sost)return false;x.sost=false;this.dico(`${x.nome} è di nuovo in gioco.`);return true}
   if(S.fase!=='sala'||S.g.length>=MAXG)return false;const usate=S.g.map(x=>x.tr);let nome=String(a.nome||'Senza nome').slice(0,12);while(S.g.some(x=>x.nome===nome))nome=nome.slice(0,10)+' 2';
   const tr=!usate.includes(a.tr)&&TRIBU[a.tr]?a.tr:TRIBU.findIndex((_,i)=>!usate.includes(i));S.g.push({id:a.id,nome,tr,bot:!!a.bot,liv:a.liv||'normale',vivo:true,ob:null,doni:[],visti:{}});return true}
  if(a.t==='tribu'&&S.fase==='sala'&&g&&TRIBU[a.x]&&!S.g.some(x=>x.tr===a.x)){g.tr=a.x;return true}
  if(p===0){ // cose che può fare solo chi ospita
   if(a.t==='togli'&&S.fase==='sala'&&a.p>0&&S.g[a.p]){S.g.splice(a.p,1);return true}
   if(a.t==='giri'&&S.fase==='sala'){S.imp.giri=a.x;return true}
   if(a.t==='mappa'&&S.fase==='sala'){S.imp.mappa=a.x==='mondo'?'mondo':'isola';usaMappa(S.imp.mappa);return true}
   if(a.t==='semplici'&&S.fase==='sala'){S.imp.semplici=!!a.x;return true}
   if(a.t==='sostituisci'&&S.g[a.p]&&!S.g[a.p].bot&&a.p>0){S.g[a.p].sost=true;this.dico(`Per ${S.g[a.p].nome} ora gioca il telefono.`);return true}
   if(a.t==='inizia'&&S.fase==='sala'&&S.g.length>1)return this.inizia();
   if(a.t==='ancora'&&S.fase==='fine'){Object.assign(S,{fase:'sala',t:[],vince:null,cron:[],ult:null,occ:null});S.g=S.g.filter(x=>!x.via);S.g.forEach(x=>Object.assign(x,{vivo:true,ob:null,doni:[],visti:{},sost:false}));return true}}
  if(a.t==='via'&&g&&p>0){if(S.fase==='sala'){S.g.splice(p,1);return true}if(S.fase!=='fine'&&g.vivo&&!g.sost){g.sost=true;this.dico(`${g.nome} ha lasciato: al suo posto gioca il telefono.`);return true}g.via=true;return true}
  if(p!==S.turno||!g||!g.vivo)return false;
  const mia=i=>Number.isInteger(i)&&S.t[i]?.p===p;
  if(a.t==='piazza'&&S.fase==='rinforzi'){const L=Object.entries(a.dove||{}).map(([i,n])=>[+i,n]);let s=0;for(const[i,n]of L){if(!mia(i)||!Number.isInteger(n)||n<1)return false;s+=n}if(s!==S.dar)return false;
   for(const[i,n]of L)S.t[i].n+=n;S.dar=0;S.fase='attacco';this.dico(`${g.nome} schiera ${s} ${s===1?'guerriero':'guerrieri'}.`,{tipo:'piazza',dove:L.map(x=>x[0])});return true}
  if(a.t==='attacca'&&S.fase==='attacco'){if(!mia(a.da)||!bersagli(S,a.da).includes(a.a))return false;return this.battaglia(p,a.da,a.a,!!a.tutto)}
  if(a.t==='occupa'&&S.fase==='occupa'){const o=S.occ;if(!Number.isInteger(a.n)||a.n<0||a.n>o.max)return false;S.t[o.da].n-=a.n;S.t[o.a].n+=a.n;S.occ=null;S.fase='attacco';return true}
  if(a.t==='basta'&&S.fase==='attacco'){S.fase='marcia';return true}
  if(a.t==='marcia'&&(S.fase==='marcia')){if(S.marce<1||!mia(a.da)||!mia(a.a)||a.da===a.a||!Number.isInteger(a.n)||a.n<1||a.n>=S.t[a.da].n||!raggiungibili(S,a.da).includes(a.a))return false;
   S.t[a.da].n-=a.n;S.t[a.a].n+=a.n;S.marce--;this.dico(`${g.nome} marcia da ${TERR[a.da].n} a ${TERR[a.a].n} con ${a.n}.`,{tipo:'marcia',da:a.da,a:a.a});if(S.marce<1)this.passa();return true}
  if(a.t==='fine'&&(S.fase==='marcia'||S.fase==='attacco')){this.passa();return true}
  if(a.t==='dono'&&['rinforzi','attacco','marcia'].includes(S.fase))return this.dono(p,a);
  return false}
 inizia(){const S=this.S;usaMappa(S.imp.mappa);const n=S.g.length;S.g=[S.g[0],...S.g.slice(1)];S.t=TERR.map(()=>({p:0,n:1,nur:false}));const ordine=this.mescola(S.g.map((_,i)=>i));S.ord=ordine;
  this.mescola(TERR.map((_,i)=>i)).forEach((i,k)=>S.t[i].p=ordine[k%n]);const tot=PARTENZA[n],ob=this.mescola(obiettivi(n,!S.imp.semplici));
  // nessuno parte con un obiettivo quasi fatto
  S.g.forEach((g,p)=>{Object.assign(g,{vivo:true,doni:[],visti:{},pers:0,vinte:0});let k=ob.findIndex(o=>{const[a,b]=progresso(S,p,o);return a/b<(n===2?.75:.62)});g.ob=ob.splice(Math.max(0,k),1)[0];
   const T=terreDi(S,p);if(!S.imp.semplici)S.t[T[this.caso(T.length)]].nur=true;for(let q=T.length;q<tot+Math.ceil(ordine.indexOf(p)/2)*(n===2?4:1);q++){const c=[T[this.caso(T.length)],T[this.caso(T.length)]];S.t[c.sort((x,y)=>S.t[x].n-S.t[y].n)[0]].n++}});
  Object.assign(S,{giro:1,turno:ordine[0],tregue:[],mazzo:this.mescola(MAZZO),vince:null,perche:'',cron:[],classe:null});this.apri();this.dico(`Si comincia! Tocca a ${S.g[S.turno].nome}.`,{tipo:'inizio'});return true}
 apri(){const S=this.S;S.tregue=S.tregue.filter(x=>x.da!==S.turno);S.dar=rinforzi(S,S.turno);if(S.giro===1&&S.ord[0]===S.turno)S.dar=Math.max(2,S.dar-2);Object.assign(S,{fase:'rinforzi',occ:null,preso:false,mare:false,marce:1})}
 pesca(p){const S=this.S,g=S.g[p];if(g.doni.length>=MAXDONI)return;if(!S.mazzo.length)S.mazzo=this.mescola(MAZZO);g.doni.push(S.mazzo.pop())}
 battaglia(p,da,a,tutto){const S=this.S,A=S.t[da],D=S.t[a],q=D.p,g=S.g[p],v=S.g[q];let at,di,pa=0,pd=0,giri=0;
  do{at=Array.from({length:Math.min(3,A.n-1)},()=>this.dado()).sort((x,y)=>y-x);di=Array.from({length:Math.min(2,D.n)},()=>this.dado()).sort((x,y)=>y-x);giri++;
   for(let i=0;i<Math.min(at.length,di.length);i++)if(at[i]>di[i]+(D.nur&&i===0?1:0)){D.n--;pd++}else{A.n--;pa++}}while(tutto&&D.n>0&&A.n>1);
  g.pers+=pa;v.pers+=pd;const x={tipo:'lotta',da,a,p,q,at,di,pa,pd,giri,nur:D.nur,preso:D.n===0};
  if(D.n>0){this.dico(`${g.nome} attacca ${TERR[a].n}: perde ${pa}, ${v.nome} perde ${pd}.`,x);return true}
  const m=Math.min(at.length,A.n-1);D.p=p;D.n=m;A.n-=m;S.preso=true;g.vinte++;if(S.mare&&!TERR[da].v.includes(a))S.mare=false;let t=`${g.nome} conquista ${TERR[a].n}!`;
  if(!terreDi(S,q).length){v.vivo=false;t+=` ${v.nome} è fuori dal gioco.`;x.fuori=q;for(const d of v.doni)if(g.doni.length<MAXDONI)g.doni.push(d);v.doni=[]}
  this.dico(t,x);if(this.vinto(p))return true;if(A.n>1){S.occ={da,a,max:A.n-1};S.fase='occupa'}return true}
 vinto(p){const S=this.S,soli=S.g.filter(g=>g.vivo).length===1,[a,b]=progresso(S,p);if(!soli&&a<b)return false;this.chiudi(p,soli?'È rimasta una sola tribù.':'Obiettivo raggiunto: '+dettoObiettivo(S.g[p].ob));return true}
 chiudi(p,perche){const S=this.S;Object.assign(S,{fase:'fine',vince:p,perche,occ:null});S.classe=S.g.map((_,i)=>i).sort((x,y)=>(y===p)-(x===p)||punti(S,y)-punti(S,x));this.dico(`Vince ${S.g[p].nome}!`,{tipo:'fine'})}
 dono(p,a){const S=this.S,g=S.g[p],k=g.doni[a.i];if(!k)return false;const t=S.t[a.su],N=TERR[a.su]?.n,altro=S.g[a.su];let testo,x={tipo:'dono',k,p};
  if(k==='navi'){if(S.mare||S.fase==='marcia')return false;S.mare=true;testo=`${g.nome} mette in mare le navi.`}
  else if(k==='giara'){S.marce++;testo=`${g.nome} chiama i cavallini della Giara: una marcia in più.`}
  else if(k==='festa'){if(t?.p!==p)return false;t.n+=4;x.su=a.su;testo=`Festa grande a ${N}: 4 guerrieri in più per ${g.nome}.`}
  else if(k==='torre'){if(t?.p!==p||t.nur)return false;t.nur=true;x.su=a.su;testo=`${g.nome} costruisce un nuraghe a ${N}.`}
  else if(k==='grandine'){if(!t||t.p===p||t.n<2)return false;const m=Math.min(4,Math.floor(t.n/2));t.n-=m;x.su=a.su;testo=`Grandine su ${N}: ${S.g[t.p].nome} perde ${m}.`}
  else{if(!altro||a.su===p||!altro.vivo)return false;if(k==='spia'){g.visti[a.su]=true;testo=`${g.nome} ha scoperto l’obiettivo di ${altro.nome}.`}else{S.tregue.push({da:p,con:a.su});testo=`Tregua: ${altro.nome} non può attaccare ${g.nome} fino al suo prossimo turno.`}}
  g.doni.splice(a.i,1);this.dico(testo,x);this.vinto(p);return true}
 passa(){const S=this.S,p=S.turno;if(S.preso&&!S.imp.semplici)this.pesca(p);let k=S.ord.indexOf(p),giro=false;do{k++;if(k>=S.ord.length){k=0;giro=true}}while(!S.g[S.ord[k]].vivo);
  if(giro){if(S.imp.giri&&S.giro>=S.imp.giri){const L=S.g.map((_,i)=>i).filter(i=>S.g[i].vivo).sort((x,y)=>punti(S,y)-punti(S,x)||S.g[y].vinte-S.g[x].vinte);return this.chiudi(L[0],`Fine dei ${S.imp.giri} giri: ha più punti di tutti (${punti(S,L[0])}).`)}S.giro++}
  S.turno=S.ord[k];this.apri();this.dico(`Tocca a ${S.g[S.turno].nome}.`,{tipo:'turno'})}
}
// Quello che può vedere il giocatore p: niente obiettivi e doni degli altri.
export function perChi(S,p){const fine=S.fase==='fine';return{...S,mazzo:undefined,g:S.g.map((g,i)=>i===p?g:{...g,visti:undefined,ob:fine||S.g[p]?.visti?.[i]?g.ob:null,doni:g.doni.map(()=>'?')})}}
