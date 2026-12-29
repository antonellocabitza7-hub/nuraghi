// Il telefono che gioca da solo. pensa(S,p) restituisce la prossima mossa.
import {TERR,ZONE} from './mappa.js';
import {bersagli,raggiungibili,terreDi,diZona,inTregua} from './motore.js';
function voglia(S,p,i){ // quanto fa gola il territorio i
 const o=S.g[p].ob,t=S.t[i];let v=1;if(o){if(o.k==='zone'&&o.z.includes(TERR[i].z))v+=4;if(o.L?.includes(i))v+=4;if(o.k==='torri'&&t.nur)v+=5}
 const Z=diZona(TERR[i].z),mie=Z.filter(j=>S.t[j].p===p).length;v+=3*mie/Z.length;if(mie===Z.length-1&&t.p!==p)v+=ZONE[TERR[i].z].b;if(t.nur)v+=1;
 if(t.p!==p){const L=diZona(TERR[i].z);if(L.every(j=>S.t[j].p===t.p))v+=3;if(terreDi(S,t.p).length<3)v+=2+S.g[t.p].doni.length}return v}
const nemici=(S,i)=>TERR[i].v.filter(j=>S.t[j].p!==S.t[i].p),forza=(S,i)=>S.t[i].n+(S.t[i].nur?1.5:0);
export function pensa(S,p,rnd=Math.random){const g=S.g[p],T=terreDi(S,p),facile=g.liv==='facile',fr=T.filter(i=>nemici(S,i).length);
 const mossaMigliore=()=>{let m=null;for(const i of T)for(const j of bersagli(S,i)){const d=S.t[i].n-1-forza(S,j)*1.05;const s=voglia(S,p,j)+d*.7;if(d>=(facile?2:.6)&&(!m||s>m.s))m={s,da:i,a:j}}return m};
 const dono=k=>g.doni.indexOf(k);
 if(S.fase==='rinforzi'){
  const top=()=>[...(fr.length?fr:T)].sort((a,b)=>val(b)-val(a))[0],val=i=>Math.max(0,...nemici(S,i).map(j=>inTregua(S,p,S.t[j].p)?0:voglia(S,p,j)-forza(S,j)*.35))+S.t[i].n*.25;
  if(!facile||rnd()<.4){let i;if((i=dono('festa'))>=0)return{t:'dono',i,su:top()};if((i=dono('torre'))>=0){const L=fr.filter(x=>!S.t[x].nur).sort((a,b)=>voglia(S,p,b)-voglia(S,p,a));if(L.length)return{t:'dono',i,su:L[0]}}
   if((i=dono('grandine'))>=0){const L=[...new Set(fr.flatMap(x=>nemici(S,x)))].filter(x=>S.t[x].n>=6).sort((a,b)=>S.t[b].n-S.t[a].n);if(L.length)return{t:'dono',i,su:L[0]}}
   const viv=S.g.map((_,q)=>q).filter(q=>q!==p&&S.g[q].vivo);if((i=dono('tregua'))>=0&&viv.length>1){const f=q=>S.t.reduce((a,t)=>a+(t.p===q?t.n:0),0);return{t:'dono',i,su:viv.sort((a,b)=>f(b)-f(a))[0]}}if((i=dono('spia'))>=0)return{t:'dono',i,su:viv[Math.floor(rnd()*viv.length)]}}
  const D={},x=facile?T[Math.floor(rnd()*T.length)]:top();if(facile||S.dar<5)D[x]=S.dar;else{D[x]=Math.ceil(S.dar*.7);const y=fr.filter(i=>i!==x).sort((a,b)=>val(b)-val(a))[0]??x;D[y]=(D[y]||0)+S.dar-Math.ceil(S.dar*.7)}return{t:'piazza',dove:D}}
 if(S.fase==='attacco'){if(facile&&rnd()<.25)return{t:'basta'};const i=dono('navi');if(i>=0&&!S.mare&&T.some(x=>TERR[x].mare&&S.t[x].n>5))return{t:'dono',i};const m=mossaMigliore();if(m)return{t:'attacca',da:m.da,a:m.a,tutto:S.t[m.da].n-1>forza(S,m.a)*1.6};return{t:'basta'}}
 if(S.fase==='occupa'){const{da,a,max}=S.occ,x=nemici(S,da).length,y=nemici(S,a).length;return{t:'occupa',n:!y?0:!x?max:Math.floor(max*.7)}}
 if(S.fase==='marcia'){let m=null;for(const i of T)if(S.t[i].n>1&&!nemici(S,i).length)for(const j of raggiungibili(S,i))if(nemici(S,j).length){const s=S.t[i].n+voglia(S,p,j)*.3+S.t[j].n*.1;if(!m||s>m.s)m={s,t:'marcia',da:i,a:j,n:S.t[i].n-1}}if(m){delete m.s;return m}return{t:'fine'}}
 return null}
