# Nuraghi

Gioco di conquista originale da 2 a 6 giocatori (o da soli contro il telefono) sulla mappa della Sardegna o del mondo, ognuno dal suo telefono.

## In breve
- L'app è la cartella `docs`. Nessun account, nessuna installazione, nessun costo.
- Chi crea la partita tiene le regole sul suo telefono; gli altri ricevono una copia senza i segreti altrui. Il collegamento è quello di "Chi la sa?": messaggi cifrati con il codice della partita, attraverso due servizi pubblici gratuiti (HiveMQ ed EMQX), senza garanzia.
- Se chi deve giocare manca per un minuto e mezzo gioca il telefono al suo posto finché non torna. Se manca chi ospita, la partita aspetta.

## Dove si cambia cosa
- Regole, doni, obiettivi, guerrieri di partenza: `docs/js/motore.js`. Giocatore automatico: `docs/js/bot.js`.
- Mondo: territori, zone, passaggi sul mare e proiezione in `strumenti/crea-mondo.mjs`, poi `node strumenti/crea-mondo.mjs`. Coste e stati da Natural Earth (pubblico dominio); 46 territori, 8 zone, divisione e obiettivi originali. Le due mappe si scelgono in `docs/js/mappe.js` (guerrieri di partenza compresi).
- Regole semplici: `imp.semplici` in `motore.js`, toglie nuraghi e doni.
- Sardegna: territori, zone e premi in `strumenti/crea-mappa.mjs`, poi `node strumenti/crea-mappa.mjs`. La costa è vera, i confini interni sono inventati. Se cambia l'ordine dei territori, aggiornare le due coste in `motore.js`.
- Colori, forme, torri, dadi, scena iniziale: `docs/js/disegni.js`. Schermate e tocchi: `docs/js/app.js`.

## Prove
- `npm test`: regole e simulazioni di equilibrio.
- `npm run giro`: telefoni finti giocano una partita intera in rete (`N=6` per sei, `MAPPA=mondo`, `SEMPLICI=1`). `node strumenti/prova-vista.mjs`: mappa grande, intera e telefono girato.
- `node strumenti/prova-guai.mjs`: giocatore che sparisce, chi ospita che sparisce, codice sbagliato, partita da solo.
- `npm run avvia`: apre il gioco su http://localhost:5192

## Pubblicare
`node strumenti/versione.mjs`, poi commit e push su GitHub Pages. La versione si legge in "Come si gioca" e deve essere uguale su tutti i telefoni.
