// Collegamento tra i telefoni (uno ospita, da uno a cinque si uniscono). I messaggi passano, cifrati con il codice della partita,
// da due servizi pubblici gratuiti (MQTT su WebSocket) usati insieme: se uno cade resta l'altro.
export const SERVIZI=['wss://broker.hivemq.com:8884/mqtt','wss://broker.emqx.io:8084/mqtt'];
const enc=new TextEncoder(),dec=new TextDecoder(),caso=()=>Math.random().toString(36).slice(2,12);
const str=s=>{const b=enc.encode(s);return[b.length>>8,b.length&255,...b]};
export function pacchetto(h,b){let n=b.length;const l=[];do{let d=n%128;n=Math.floor(n/128);l.push(n?d|128:d)}while(n);const o=new Uint8Array(1+l.length+b.length);o[0]=h;o.set(l,1);o.set(b,1+l.length);return o}
export function leggi(buf){// restituisce i pacchetti completi e l'avanzo
  const L=[];let i=0;while(i<buf.length){let n=0,m=1,j=i+1,b;do{if(j>=buf.length)return[L,buf.slice(i)];b=buf[j++];n+=(b&127)*m;m*=128}while(b&128);if(j+n>buf.length)return[L,buf.slice(i)];L.push([buf[i],buf.slice(j,j+n)]);i=j+n}return[L,new Uint8Array(0)]}

class Filo{ // una connessione a un servizio
  constructor(url,topic,suMsg,suStato){Object.assign(this,{url,topic,suMsg,suStato,vivo:false,att:0,chiuso:false});this.apri()}
  apri(){if(this.chiuso)return;clearTimeout(this.rit);let w;try{w=this.w=new WebSocket(this.url,'mqtt')}catch{return this.riprova()}
    w.binaryType='arraybuffer';let resto=new Uint8Array(0);const scad=setTimeout(()=>{if(!this.vivo)w.close()},9000);
    w.onopen=()=>w.send(pacchetto(0x10,[...str('MQTT'),4,2,0,40,...str('nur'+caso())]));
    w.onmessage=e=>{if(w!==this.w)return;this.sentito=Date.now();const n=new Uint8Array(e.data),t=new Uint8Array(resto.length+n.length);t.set(resto);t.set(n,resto.length);let L;[L,resto]=leggi(t);
      for(const[h,b]of L){const tipo=h>>4;if(tipo===2){if(b[1])w.close();else w.send(pacchetto(0x82,[0,1,...str(this.topic),0]))}
        else if(tipo===9){clearTimeout(scad);this.vivo=true;this.att=0;this.suStato()}
        else if(tipo===3){const l=b[0]<<8|b[1];this.suMsg(b.slice(2+l))}}};
    w.onclose=()=>{clearTimeout(scad);if(w!==this.w)return;this.vivo=false;this.suStato();this.riprova()};w.onerror=()=>{};
    clearInterval(this.ping);this.ping=setInterval(()=>{if(w.readyState!==1)return;if(this.vivo&&Date.now()-this.sentito>35000){w.close();return}w.send(new Uint8Array([0xc0,0]))},15000)}
  riprova(){if(!this.chiuso){clearTimeout(this.rit);this.rit=setTimeout(()=>this.apri(),Math.min(8000,500*2**this.att++))}}
  manda(p){if(this.vivo&&this.w.readyState===1){this.w.send(pacchetto(0x30,[...str(this.topic),...p]));return true}return false}
  sveglia(){if(this.chiuso)return;if(!this.w||this.w.readyState>1){this.att=0;this.apri()}}
  chiudi(){this.chiuso=true;clearInterval(this.ping);clearTimeout(this.rit);try{this.w.close()}catch{}}
}
async function chiave(codice){const sub=globalThis.crypto?.subtle;if(!sub)return{topic:'nuraghi1/x'+codice,k:null};
  const h=new Uint8Array(await sub.digest('SHA-256',enc.encode('nuraghi/stanza/'+codice)));
  const b=await sub.importKey('raw',enc.encode(codice),'PBKDF2',false,['deriveKey']);
  const k=await sub.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:enc.encode('nuraghi'),iterations:60000},b,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  return{topic:'nuraghi1/'+[...h.slice(0,10)].map(x=>x.toString(16).padStart(2,'0')).join(''),k}}

export class Rete{
  // suMessaggio(m) riceve ogni messaggio una volta sola. Chi ospita sente solo gli altri, gli altri sentono solo chi ospita.
  constructor({codice,id,ospite=false,suMessaggio,suStato=()=>{},servizi=SERVIZI}){Object.assign(this,{codice,id,ospite,suMessaggio,suStato,ultimi:new Map(),visti:new Set(),attesa:new Map(),fili:[],ultimo:0,chiusa:false});this.avvia(servizi)}
  async avvia(servizi){const{topic,k}=await chiave(this.codice);if(this.chiusa)return;this.k=k;this.fili=servizi.map(u=>new Filo(u,topic,b=>this.arriva(b),()=>this.suStato(this.attiva)));
    this.giro=setInterval(()=>this.rimanda(),1200);this.sv=()=>{if(!globalThis.document||!document.hidden)this.fili.forEach(f=>f.sveglia())};globalThis.document?.addEventListener('visibilitychange',this.sv);globalThis.window?.addEventListener('online',this.sv)}
  get attiva(){return this.fili.some(f=>f.vivo)}
  async arriva(b){try{let t;if(b[0]===1){if(!this.k)return;t=dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(1,13)},this.k,b.slice(13)))}else t=dec.decode(b.slice(1));
      const m=JSON.parse(t);if(m.da===this.id||!!m.o===this.ospite||(m.per&&m.per!==this.id))return;this.ultimo=Date.now();this.ultimi.set(m.da,this.ultimo);
      if(m.conf){const x=this.attesa.get(m.conf);if(x){x.da?.delete(m.da);if(!x.da?.size)this.attesa.delete(m.conf)}return}
      if(m.c)this.manda({conf:m.m,per:m.da});if(this.visti.has(m.m))return;this.visti.add(m.m);if(this.visti.size>600)this.visti=new Set([...this.visti].slice(-300));this.suMessaggio(m)}catch{}}
  async manda(m){m={m:caso(),...m,da:this.id};if(this.ospite)m.o=1;const t=enc.encode(JSON.stringify(m));let p;
    if(this.k){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},this.k,t));p=new Uint8Array(13+c.length);p[0]=1;p.set(iv,1);p.set(c,13)}else{p=new Uint8Array(1+t.length);p.set(t,1)}
    return this.fili.map(f=>f.manda(p)).some(Boolean)}
  // messaggio importante: si ripete finché non l'hanno confermato tutti (da = elenco di chi deve riceverlo)
  sicuro(m,da){m={m:caso(),c:1,...m};this.attesa.set(m.m,{m,n:0,da:da&&new Set(da)});this.manda(m)}
  rimanda(){for(const[k,x]of this.attesa){if(++x.n>25)this.attesa.delete(k);else this.manda(x.m)}}
  chiudi(){this.chiusa=true;clearInterval(this.giro);this.fili.forEach(f=>f.chiudi());globalThis.document?.removeEventListener('visibilitychange',this.sv);globalThis.window?.removeEventListener('online',this.sv)}
}
export function nuovoCodice(lungo=5){const c='BCDFGLMNPRSTVZ',v='AEIOU',a=globalThis.crypto.getRandomValues(new Uint8Array(lungo));return[...a].map((x,i)=>i%2?v[x%5]:c[x%14]).join('')}
