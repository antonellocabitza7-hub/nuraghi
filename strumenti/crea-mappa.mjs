// Disegna i territori: contorno vero della Sardegna, confini interni inventati attorno a un punto per territorio.
import fs from 'node:fs';
const ZONE=[['Gallura',3],['Logudoro',4],['Barbagia',4],['Arborea',4],['Ogliastra',3],['Capo di Sotto',5]];
// nome, zona, longitudine, latitudine, etichetta corta
const T=[['La Maddalena',0,9.36,41.17],['Tempio',0,9.05,40.98],['Olbia',0,9.47,40.94],['San Teodoro',0,9.60,40.72],
['Nurra',1,8.27,40.76],['Alghero',1,8.42,40.52],['Sassari',1,8.58,40.76],['Anglona',1,8.82,40.86],['Meilogu',1,8.74,40.52],['Monte Acuto',1,9.08,40.68],
['Goceano',2,9.00,40.42],['Baronia',2,9.64,40.49],['Nuoro',2,9.34,40.42],['Supramonte',2,9.48,40.21],['Mandrolisai',2,9.03,40.05],['Gennargentu',2,9.27,40.11],
['Planargia',3,8.54,40.29],['Marghine',3,8.80,40.24],['Sinis',3,8.52,40.02],['Barigadu',3,8.82,40.02],['Arcidano',3,8.62,39.77],['Marmilla',3,8.89,39.76],
['Baunei',4,9.62,40.03],['Lanusei',4,9.50,39.85],['Sarcidano',4,9.17,39.80],['Perdasdefogu',4,9.45,39.63],
['Iglesiente',5,8.50,39.43],['Medio Campidano',5,8.80,39.50],['Trexenta',5,9.10,39.55],['Sarrabus',5,9.48,39.33],['Cagliari',5,9.13,39.25],['Sulcis',5,8.74,39.08],["Sant'Antioco",5,8.42,39.06]];
const W=600,K=W/((9.86-8.10)*Math.cos(40.05*Math.PI/180)),px=([x,y])=>[(x-8.10)*Math.cos(40.05*Math.PI/180)*K,(41.33-y)*K],H=Math.round((41.33-38.83)*K);
const semp=(r,e)=>{ // semplifica la costa
  const d=(p,a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],l=x*x+y*y,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/l)):0;return Math.hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*y)};
  const f=(i,j)=>{let m=0,k=-1;for(let q=i+1;q<j;q++){const z=d(r[q],r[i],r[j]);if(z>m){m=z;k=q}}return m>e?[...f(i,k),...f(k,j).slice(1)]:[r[i],r[j]]};const h=r.length>>1;return[...f(0,h),...f(h,r.length-1).slice(1)]};
const isole=JSON.parse(fs.readFileSync('strumenti/sardegna.json')).map(r=>semp(r.map(px),1.1));
const dentro=(p,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if(a[1]>p[1]!==b[1]>p[1]&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c},terra=p=>isole.some(r=>dentro(p,r));
const onda=([x,y])=>[x+7*Math.sin(y/17+x/41)+3.5*Math.sin(y/6.3+1.7)+2*Math.sin((x+y)/4.1),y+7*Math.sin(x/19-y/37+2)+3.5*Math.sin(x/7.1)+2*Math.sin((x-y)/4.7)];
const semi=T.map(t=>px([t[2],t[3]]));
const celle=semi.map((s,i)=>{let P=[[-60,-60,-1],[W+60,-60,-1],[W+60,H+60,-1],[-60,H+60,-1]];
  semi.forEach((q,j)=>{if(j===i)return;const mx=(s[0]+q[0])/2,my=(s[1]+q[1])/2,nx=q[0]-s[0],ny=q[1]-s[1],f=p=>(p[0]-mx)*nx+(p[1]-my)*ny,N=[];
    P.forEach((a,k)=>{const b=P[(k+1)%P.length],fa=f(a),fb=f(b);if(fa<=0)N.push(a);if(fa<0!==fb<0){const t=fa/(fa-fb);N.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),fa<=0?j:a[2]])}});P=N});return P});
const vic=T.map(()=>new Set()),confini=[];
const poli=celle.map((P,i)=>P.flatMap((a,k)=>{const b=P[(k+1)%P.length],capo=a[0]<b[0]||(a[0]===b[0]&&a[1]<b[1]),n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/5)),L=Array.from({length:n},(_,q)=>onda([a[0]+(b[0]-a[0])*q/n,a[1]+(b[1]-a[1])*q/n]));
  if(a[2]>=0){const tutti=[...L,onda(b)];let lung=0;for(let q=1;q<tutti.length;q++)if(terra(tutti[q])&&terra(tutti[q-1]))lung+=Math.hypot(tutti[q][0]-tutti[q-1][0],tutti[q][1]-tutti[q-1][1]);
    if(lung>9){vic[i].add(a[2]);vic[a[2]].add(i)}if(a[2]>i)confini.push([i,a[2],tutti,lung])}return L}));
// punto della pedina: il più lontano dai bordi, dentro la terra
const bordo=isole.flat();
const centri=poli.map(P=>{let m=-1,c;const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);let costa=0,area=0;for(let x=Math.min(...xs);x<Math.max(...xs);x+=4)for(let y=Math.min(...ys);y<Math.max(...ys);y+=4){const p=[x,y];if(!dentro(p,P)||!terra(p))continue;area+=16;let d=1e9;for(const q of P)d=Math.min(d,Math.hypot(q[0]-x,q[1]-y));for(const q of bordo)d=Math.min(d,Math.hypot(q[0]-x,q[1]-y));if(d>m){m=d;c=p}}
  for(const r of isole)for(let k=0;k<r.length;k++)if(dentro(r[k],P))costa++;return{c,m,costa,area}});
const via=(L,z='')=>'M'+L.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+z;
const terr=T.map((t,i)=>({n:t[0],z:t[1],x:Math.round(centri[i].c[0]),y:Math.round(centri[i].c[1]),r:Math.round(centri[i].m),mare:centri[i].costa>3,v:[...vic[i]].sort((a,b)=>a-b),d:via(poli[i],'Z')}));
const spessi=confini.filter(c=>c[3]>0&&T[c[0]][1]!==T[c[1]][1]).map(c=>via(c[2])).join('');
fs.writeFileSync('docs/js/mappa.js','// Generato da strumenti/crea-mappa.mjs: non modificare a mano.\nexport const L='+W+',A='+H+';\nexport const ZONE='+JSON.stringify(ZONE.map(([n,b])=>({n,b})))+';\nexport const TERR='+JSON.stringify(terr).replaceAll('},{','},\n{')+';\nexport const COSTA='+JSON.stringify(isole.map(r=>via(r,'Z')).join(''))+';\nexport const CONFINI='+JSON.stringify(spessi)+';\n');
console.log(W,H,'punti costa',bordo.length);terr.forEach((t,i)=>console.log(i,t.n,'raggio',t.r,'area',centri[i].area,t.mare?'mare':'','->',t.v.map(j=>terr[j].n).join(', ')));
const col=['#7fb069','#e6aa68','#c06c84','#6c8ead','#d6d06b','#9d79bc'];
fs.mkdirSync('prove',{recursive:true});fs.writeFileSync('prove/mappa.html',`<body style="margin:0;background:#12586b"><svg viewBox="0 0 ${W} ${H}" height="1000"><clipPath id="c"><path d="${isole.map(r=>via(r,'Z')).join('')}"/></clipPath><g clip-path="url(#c)">${terr.map(t=>`<path d="${t.d}" fill="${col[t.z]}" stroke="#fff" stroke-width="1.5"/>`).join('')}<path d="${spessi}" fill="none" stroke="#10262c" stroke-width="4"/></g>${terr.map(t=>`<circle cx="${t.x}" cy="${t.y}" r="17" fill="#fff"/><text x="${t.x}" y="${t.y+32}" font-size="13" text-anchor="middle">${t.n}</text>`).join('')}</svg>`);
