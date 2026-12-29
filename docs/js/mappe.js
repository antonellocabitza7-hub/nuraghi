// Le due mappe. usaMappa cambia quella in gioco per tutti i file che importano da qui.
import * as isola from './mappa.js';import * as mondo from './mappa-mondo.js';
export const MAPPE={isola:{...isola,n:'Sardegna',PONTI:[],scala:1,box:[8,24,584,1077],partenza:{2:32,3:25,4:21,5:18,6:16}},mondo:{...mondo,n:'Mondo',scala:.86,box:[8,2,mondo.L-16,mondo.A-6],partenza:{2:42,3:33,4:28,5:24,6:21}}};
export let TERR,ZONE,PONTI,SCALA,NOME,PARTENZA,L,A,COSTA,CONFINI,BOX;
export function usaMappa(k){const m=MAPPE[k]||MAPPE.isola;NOME=MAPPE[k]?k:'isola';({TERR,ZONE,PONTI,L,A,COSTA,CONFINI}=m);SCALA=m.scala;BOX=m.box;PARTENZA=m.partenza}
usaMappa('isola');
