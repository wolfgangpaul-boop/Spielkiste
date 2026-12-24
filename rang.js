// Gemeinsamer Rang und Tagesaufgaben der Startseite. Nur Rechnen, keine Oberfläche; so lässt es sich auch in Node prüfen.
(function(root){
// ---------- Sterne ----------
// Jedes Levelspiel speichert seine Sterne je Level: stars (Pfeilwege …), done (Farbröhrchen, ältere Stände), tst (Blockregen-Aufgaben),
// dazu daily (Tagesrätsel je Tag). Je Level zählt der beste Wert.
function sterneSpiel(s){
 if(!s)return 0;const je={};
 const auf=(m,vor)=>{if(m&&typeof m==='object')for(const k in m){const v=+m[k];if(v>0&&v<=3)je[vor+k]=Math.max(je[vor+k]||0,Math.floor(v))}};
 auf(s.stars,'l');auf(s.done,'l');auf(s.tst,'a');if(s.daily&&!s.daily.d)auf(s.daily,'t');
 let n=0;for(const k in je)n+=je[k];return n}
// p = Profil, lokal(id) = Spielstand auf diesem Gerät (nur beim eigenen Profil). p.progress._tag trägt die Sterne aus den Tagesaufgaben.
function sterne(p,ids,lokal){
 const pr=(p&&p.progress)||{};let n=(pr._tag&&+pr._tag.s)||0;
 for(const id of ids)n+=Math.max(sterneSpiel(pr[id]),lokal?sterneSpiel(lokal(id)):0);return n}

// ---------- Rang ----------
// Rang 2 braucht 10 Sterne, jeder weitere 5 mehr als der davor: anfangs geht es schnell, ein Ende gibt es nicht.
const ab=r=>5*(r-1)*(r+2)/2;
const STUFEN=['Holz','Bronze','Silber','Gold','Saphir','Smaragd','Rubin','Diamant'];
function rang(n){let r=1;while(ab(r+1)<=n)r++;const st=Math.min(STUFEN.length-1,Math.floor(r/5));
 return{r,stufe:st,name:STUFEN[st],von:ab(r),bis:ab(r+1),n}}

// ---------- Tagesaufgaben ----------
// Für alle Spieler dieselben drei: einmal Geschick, einmal Knobeln, einmal etwas anderes. z = Anzahl, tag = nur das Tagesrätsel zählt.
const GESCHICK=[['igel',3],['steine',2],['flipper',1,'Runde'],['laternen',3],['perlen',2],['bloecke',1,'Runde'],['happs',3],['minigolf',3],['golf',3],['turmsturz',3]];
const KNOBELN=[['sudoku',1,'Tagesrätsel',1],['farben',3],['wortgarten',1,'Tagesrätsel',1],['murmeln',2],['pfeile',1,'Tagesrätsel',1],['wortgarten',3],['wortschatz',3]];
const DRITTE=[['puzzle',1,'Bild'],['farben',2],['malen',1,'Bild'],['laternen',2],['bienen3d',10,'Gläser'],['zahlen',2],['hafen3d',10,'Fahrten'],['park',2],['weltkonzern',10,'Lieferungen']];
const BIENEN_AB=20810; // Tag 23.12.2026: Der Bienenhof kommt erst ab dem nächsten Tag dazu, damit sich laufende Aufgaben nicht ändern
const NEU_AB=20811; // Tag 24.12.2026: ab da gehört Wortschatz zu den Knobelaufgaben, Zahlenschatz, Leuchtturmhafen und Pfotenpark zu den dritten, Happs, Minigolf und Golf zu den Geschickaufgaben
const TURM_AB=20812; // Tag 25.12.2026: ab da gehört Turmsturz zu den Geschickaufgaben
const WELT_AB=20813; // Tag 26.12.2026: ab da gehört Weltkonzern zu den dritten. Beim Freischalten auf den nächsten Tag setzen
const heute=(d=new Date())=>Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);
const mod=(a,n)=>((a%n)+n)%n;
function aufgaben(tag){
 const a=GESCHICK[tag<NEU_AB?mod(tag,6):mod(tag,tag<TURM_AB?9:10)],b=tag<NEU_AB?KNOBELN[mod(tag+Math.floor(tag/6),6)]:KNOBELN[mod(tag,7)];const z=tag<BIENEN_AB?4:tag<NEU_AB?5:tag<WELT_AB?8:DRITTE.length;let k=mod(tag<NEU_AB?tag:tag-Math.floor(tag/6),z);
 while(DRITTE[k][0]===a[0]||DRITTE[k][0]===b[0])k=(k+1)%z;
 return[a,b,DRITTE[k]].map(([id,z,was,t])=>({id,z,was:was||'Level',tag:!!t}))}
const JE=3,ALLE=6;
const leer=(alt,tag)=>({d:tag,n:[0,0,0],s:(alt&&+alt.s)||0});
// Meldung „Level geschafft / Runde zu Ende“ verbuchen. Liefert die neu geschafften Aufgaben; t wird verändert.
function melde(t,spiel,istTag){
 const A=aufgaben(t.d),neu=[];
 A.forEach((a,i)=>{if(a.id!==spiel||t.n[i]>=a.z||(a.tag&&!istTag))return;t.n[i]++;if(t.n[i]>=a.z){t.s+=JE;neu.push(a)}});
 const alle=neu.length>0&&A.every((a,i)=>t.n[i]>=a.z);if(alle)t.s+=ALLE;
 return{neu,alle}}
const api={sterneSpiel,sterne,rang,ab,STUFEN,aufgaben,heute,leer,melde,JE,ALLE};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Rang=api;
})(typeof window!=='undefined'?window:globalThis);
