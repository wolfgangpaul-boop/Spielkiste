// Ganze Partien: Regeln für normales Schach und die Spielarten, dazu der Computergegner. Eigene Entwicklung, läuft auf der Seite,
// als Worker (rechnet im Hintergrund) und in Node (Prüfskripte vergleichen die Zugzahlen mit python-chess).
// Feld = Reihe*16+Linie (0x88, Reihe 0 = Reihe 1). Figur: Weiß 1–6 (B S L T D K), Schwarz 9–14.
(function(root){
'use strict';
const P=1,N=2,B=3,R=4,Q=5,K=6,ZEI='.PNBRQK..pnbrqk';
const SP=[33,31,18,14,-33,-31,-18,-14],DI=[17,15,-17,-15],GE=[16,1,-16,-1],ALL=[...DI,...GE],RICHT=[,,SP,DI,GE,ALL,ALL];
const EP=1,DOPPEL=2,ROCHADE=4,DROP=8; // Zug = von | nach<<7 | Umwandlung<<14 | Art<<18; bei der Rochade ist „nach“ das Feld des Turms, beim Einsetzen „von“ die Figur
const von=z=>z&127,nach=z=>z>>7&127,um=z=>z>>14&15,artV=z=>z>>18;
const NORMAL=0,HUEGEL=1,DREI=2,RAEUBER=3,ATOM=4,HORDE=5,RENNEN=6,EINSETZ=7;
const START={[HORDE]:'rnbqkbnr/pppppppp/8/1PP2PP1/PPPPPPPP/PPPPPPPP/PPPPPPPP/PPPPPPPP w kq -',[RENNEN]:'8/8/8/8/8/8/krbnNBRK/qrbnNBRQ w - -',[RAEUBER]:'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w - -'};
const GRUND='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -';
// Zufallszahlen für den Stellungsschlüssel
let zs=20261224;const zr=()=>{zs^=zs<<13;zs^=zs>>>17;zs^=zs<<5;return zs|0};
const ZA=new Int32Array(16*128),ZB=new Int32Array(16*128);for(let i=0;i<2048;i++){ZA[i]=zr();ZB[i]=zr()}
const ZH=new Int32Array(1024);for(let i=0;i<1024;i++)ZH[i]=zr();
// Wertetafeln (Mittelspiel, Endspiel), aus Sicht von Weiß, Reihe 1 zuerst
const T={
 [P]:[[0,0,0,0,0,0,0,0,-6,2,-4,-14,-14,14,14,-4,-6,-2,2,4,6,-6,4,-4,-8,-2,8,22,24,8,-6,-10,0,8,10,26,28,12,8,0,14,20,34,40,40,40,24,10,60,70,62,74,74,62,50,40,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,4,4,2,2,2,2,2,2,2,2,0,2,2,0,0,0,10,6,-2,-6,-6,-4,2,4,26,20,10,2,2,6,16,18,60,56,44,36,34,40,52,56,110,104,94,84,84,90,104,110,0,0,0,0,0,0,0,0]],
 [N]:[[-70,-18,-30,-20,-16,-20,-18,-50,-24,-26,-6,4,4,8,-12,-18,-20,-4,10,14,16,14,8,-14,-10,4,14,14,22,18,14,-6,-6,14,20,38,30,40,16,10,-20,30,36,46,56,70,40,10,-40,-20,36,26,24,44,0,-20,-120,-60,-30,-30,10,-70,-20,-90],[-30,-40,-22,-14,-20,-18,-40,-50,-34,-18,-8,-4,-2,-16,-22,-36,-20,-2,0,14,10,-2,-16,-20,-14,-4,16,24,16,16,4,-14,-14,4,20,22,22,12,8,-14,-22,-16,8,8,0,-6,-16,-32,-22,-8,-22,-2,-6,-22,-20,-44,-50,-34,-12,-26,-26,-24,-50,-80]],
 [B]:[[-26,-4,-14,-18,-14,-12,-30,-18,2,14,16,0,6,18,30,0,0,14,14,14,14,22,16,8,-6,12,12,24,30,12,10,2,-4,6,18,44,34,32,6,-2,-14,30,38,34,32,44,32,-2,-22,12,-14,-10,24,50,14,-40,-26,2,-70,-34,-24,-38,6,-8],[-20,-8,-20,-4,-8,-14,-4,-16,-12,-16,-6,0,4,-8,-14,-24,-10,-2,8,10,12,4,-6,-12,-6,4,12,18,8,10,-2,-8,-2,8,12,10,14,10,4,2,2,-8,0,0,-2,6,0,4,-8,-4,6,-12,-2,-12,-4,-12,-12,-20,-10,-8,-6,-8,-16,-22]],
 [R]:[[-16,-10,4,16,16,8,-28,-20,-40,-14,-18,-8,0,10,-4,-60,-40,-22,-14,-14,4,2,-4,-30,-34,-24,-10,0,8,-6,6,-20,-22,-10,8,24,22,34,-6,-18,-4,18,24,34,18,42,56,16,26,30,54,58,74,62,26,40,30,40,30,48,60,10,30,40],[-8,2,4,0,-4,-12,4,-18,-6,-6,0,2,-8,-8,-10,-4,-4,0,-4,0,-6,-12,-8,-16,4,4,8,4,-4,-6,-8,-10,4,4,12,2,2,2,0,2,6,6,6,4,4,-2,-4,-2,10,12,12,10,-2,4,8,4,12,10,16,14,12,12,8,6]],
 [Q]:[[0,-16,-8,10,-14,-24,-30,-48,-34,-8,10,2,8,14,-2,0,-14,2,-10,-2,-4,2,14,4,-8,-26,-8,-10,-2,-4,4,-2,-26,-26,-16,-16,0,16,-2,2,-12,-16,6,8,28,54,46,56,-24,-38,-4,2,-16,56,28,54,-28,0,28,12,58,44,42,44],[-32,-28,-22,-42,-6,-32,-20,-40,-22,-22,-30,-16,-16,-22,-36,-32,-16,-26,14,6,8,16,10,4,-18,28,18,46,30,34,38,22,2,22,24,44,56,40,56,36,-20,6,8,48,46,34,18,8,-16,20,32,40,58,24,30,0,-8,22,22,26,26,18,10,20]],
 [K]:[[-14,36,16,-52,6,-30,28,14,2,6,-8,-62,-42,-16,10,8,-14,-14,-22,-46,-44,-30,-14,-26,-48,0,-26,-38,-46,-44,-32,-50,-16,-20,-12,-26,-30,-24,-14,-36,-8,24,2,-16,-20,6,22,-22,30,0,-20,-6,-8,-4,-38,-28,-64,22,16,-14,-56,-34,2,12],[-52,-34,-20,-10,-28,-14,-24,-42,-26,-10,4,14,14,4,-4,-16,-18,-2,12,22,22,16,6,-8,-18,-4,22,26,28,24,8,-10,-8,22,24,28,26,32,26,2,10,16,24,16,20,44,44,14,-12,16,14,16,16,38,22,10,-74,-34,-18,-18,-10,14,4,-16]]};
const WM=[0,86,335,360,478,1010,0],WE=[0,98,290,305,520,945,0],PH=[0,0,1,1,2,4,0];
const TM=new Int16Array(16*128),TE=new Int16Array(16*128);for(let p=1;p<7;p++)for(let y=0;y<8;y++)for(let x=0;x<8;x++){const s=y*16+x,i=y*8+x,q=(7-y)*8+x;TM[p<<7|s]=WM[p]+T[p][0][i];TE[p<<7|s]=WE[p]+T[p][1][i];TM[(p|8)<<7|s]=-WM[p]-T[p][0][q];TE[(p|8)<<7|s]=-WE[p]-T[p][1][q]}

class Partie{
 constructor(v=0,fen){this.v=v;this.b=new Uint8Array(128);this.J=new Int32Array(4096);this.jn=0;this.U=[];this.k=[-1,-1];this.hand=[new Uint8Array(6),new Uint8Array(6)];this.gew=new Uint8Array(128);this.laden(fen||START[v]||GRUND)}
 laden(fen){const[a,w,r,e,...x]=fen.split(' ');this.b.fill(0);this.gew.fill(0);this.h1=this.h2=0;this.mg=this.eg=this.ph=0;this.k=[-1,-1];this.anz=[0,0];this.hand[0].fill(0);this.hand[1].fill(0);this.jn=0;this.U.length=0;let y=7,s=0;
  const hd=a.match(/\[(.*)\]/);for(const c of a.replace(/\[.*\]/,'')){if(c==='/'){y--;s=0}else if(c>'0'&&c<'9')s+=+c;else if(c==='~')this.gew[y*16+s-1]=1;else this.setz(y*16+s++,ZEI.indexOf(c))}this.jn=0;
  if(hd)for(const c of hd[1]){const p=ZEI.indexOf(c);this.hand[p>>3][p&7]++}
  this.w=w==='b'?8:0;this.ro=[-1,-1,-1,-1];if(r&&r!=='-')for(const c of r){const s=c<'a'?0:1,k=this.k[s],y=s*112;let t=-1;const g=c.toLowerCase();
   if(g==='k'){for(let i=7;i>(k&7);i--)if(this.b[y+i]===(R|s*8)){t=y+i;break}}else if(g==='q'){for(let i=0;i<(k&7);i++)if(this.b[y+i]===(R|s*8)){t=y+i;break}}else t=y+g.charCodeAt(0)-97;if(t>=0)this.ro[s*2+(t>k?0:1)]=t}
  this.ep=!e||e==='-'?-1:(e[1]-1)*16+e.charCodeAt(0)-97;this.halb=0;this.sch=[0,0];const c3=x.find(q=>/^\+\d\+\d$/.test(q));if(c3)this.sch=[+c3[1],+c3[3]];this.nr=this.nullN=0;this.ver=[this.schluessel()]}
 fen(){let o='';for(let y=7;y>=0;y--){let n=0;for(let x=0;x<8;x++){const p=this.b[y*16+x];if(p){if(n)o+=n;n=0;o+=ZEI[p]+(this.v===EINSETZ&&this.gew[y*16+x]?'~':'')}else n++}if(n)o+=n;if(y)o+='/'}
  if(this.v===EINSETZ){o+='[';for(const s of[0,1])for(let p=1;p<6;p++)o+=ZEI[p|s*8].repeat(this.hand[s][p]);o+=']'}
  const r=this.ro.map((t,i)=>t<0?'':(i<2?s=>s.toUpperCase():s=>s)('abcdefgh'[t&7])).join('');return o+(this.w?' b ':' w ')+(r||'-')+' '+(this.ep<0?'-':'abcdefgh'[this.ep&7]+((this.ep>>4)+1))+(this.v===DREI?` +${this.sch[0]}+${this.sch[1]}`:'')}
 // Jede Änderung am Brett läuft hier durch und lässt sich über das Protokoll J zurücknehmen
 setz(s,p){const a=this.b[s];this.J[this.jn++]=s<<5|a<<1|this.gew[s];if(a){const i=a<<7|s;this.h1^=ZA[i];this.h2^=ZB[i];this.mg-=TM[i];this.eg-=TE[i];this.ph-=PH[a&7];this.anz[a>>3]--;if((a&7)===K&&this.k[a>>3]===s)this.k[a>>3]=-1}
  this.b[s]=p;this.gew[s]=0;if(p){const i=p<<7|s;this.h1^=ZA[i];this.h2^=ZB[i];this.mg+=TM[i];this.eg+=TE[i];this.ph+=PH[p&7];this.anz[p>>3]++;if((p&7)===K)this.k[p>>3]=s}}
 schluessel(){let h=this.h1^(this.w?0x5bd1e995:0);if(this.ep>=0)h^=ZH[this.ep];for(let i=0;i<4;i++)if(this.ro[i]>=0)h^=ZH[128+i*128+this.ro[i]];if(this.v===DREI)h^=ZH[640+this.sch[0]]^ZH[650+this.sch[1]];if(this.v===EINSETZ)for(let s=0;s<2;s++)for(let p=1;p<6;p++)h^=Math.imul(ZH[660+s*8+p],this.hand[s][p]);return h}
 // Greift die Seite s (0/8) das Feld an?
 angriff(f,s){const b=this.b,d=s?16:-16;let q=f+d-1;if(!(q&0x88)&&b[q]===(P|s))return true;q=f+d+1;if(!(q&0x88)&&b[q]===(P|s))return true;
  for(let i=0;i<8;i++){q=f+SP[i];if(!(q&0x88)&&b[q]===(N|s))return true}
  for(let i=0;i<8;i++){const r=ALL[i],l=i<4?B|s:R|s;q=f+r;if(!(q&0x88)&&b[q]===(K|s))return true;while(!(q&0x88)){const p=b[q];if(p){if(p===l||p===(Q|s))return true;break}q+=r}}return false}
 nahe(){const[a,c]=this.k;if(a<0||c<0)return false;return Math.max(Math.abs((a&7)-(c&7)),Math.abs((a>>4)-(c>>4)))<=1}
 schach(s=this.w){const k=this.k[s>>3];if(k<0||this.v===RAEUBER)return false;if(this.v===ATOM&&this.nahe())return false;return this.angriff(k,s^8)}
 zieh(z){const{b,w,v}=this,f=von(z),t=nach(z),a=artV(z),g=w^8;this.U.push(this.jn,this.ep,this.ro[0]&255|(this.ro[1]&255)<<8|(this.ro[2]&255)<<16|this.ro[3]<<24,this.halb,this.sch[0]|this.sch[1]<<4,0);let e=-1,hx=0;
  if(a&DROP){this.setz(t,f|w);this.hand[w>>3][f]--;hx=1<<16|w<<8|f;this.halb=0}
  else if(a&ROCHADE){const y=w?112:0,ks=t>f,T_=b[t],Kp=b[f];this.setz(f,0);this.setz(t,0);this.setz(y+(ks?6:2),Kp);this.setz(y+(ks?5:3),T_);this.ro[w>>2]=this.ro[(w>>2)+1]=-1;this.halb++}
  else{const p=b[f],c=b[t],G=this.gew[f];let cp=c,cs=t;if(a&EP){cs=t+(w?16:-16);cp=b[cs]}
   const cg=cp?this.gew[cs]:0;if(a&EP)this.setz(cs,0);this.setz(f,0);this.setz(t,um(z)?um(z)|w:p);if(v===EINSETZ)this.gew[t]=um(z)?1:G;
   if(cp&&v===EINSETZ){const h=cg?P:cp&7;this.hand[w>>3][h]++;hx=2<<16|w<<8|h}
   if(cp&&v===ATOM){this.setz(t,0);for(let i=0;i<8;i++){const q=t+ALL[i];if(!(q&0x88)&&b[q]&&(b[q]&7)!==P)this.setz(q,0)}}
   if(a&DOPPEL)e=(f+t)>>1;
   if((p&7)===K&&v!==RAEUBER)this.ro[w>>2]=this.ro[(w>>2)+1]=-1;for(let i=0;i<4;i++){const r=this.ro[i];if(r>=0&&(b[r]!==(R|(i>1?8:0))||this.k[i>>1]<0))this.ro[i]=-1}
   this.halb=cp||(p&7)===P?0:this.halb+1}
  this.U[this.U.length-1]=hx;this.ep=e;this.w=g;if(v===DREI&&this.schach(g))this.sch[w>>3]++;this.ver.push(this.schluessel())}
 zurueck(){const U=this.U;this.ver.pop();const hx=U.pop(),sc=U.pop();this.halb=U.pop();const r=U.pop();this.ro=[r<<24>>24,r<<16>>24,r<<8>>24,r>>24];this.ep=U.pop();const j=U.pop();this.w^=8;this.sch[0]=sc&15;this.sch[1]=sc>>4;
  while(this.jn>j){const e=this.J[--this.jn],s=e>>5,n=this.jn;this.setz(s,e>>1&15);this.gew[s]=e&1;this.jn=n}
  if(hx){const s=hx>>11&1,p=hx&7;if(hx>>16===1)this.hand[s][p]++;else this.hand[s][p]--}}
 // Alle Züge ohne Prüfung auf eigenes Schach. nur = nur Schläge und Umwandlungen
 roh(nur){const{b,w,v}=this,L=[],s=w>>3,d=w?-16:16,G=w?1:6,anf=w?6:1;
  for(let f=0;f<120;f++){if(f&0x88){f+=7;continue}const p=b[f];if(!p||(p&8)!==w)continue;const k=p&7;
   if(k===P){let t=f+d;const y=f>>4;if(t&0x88)continue;const zu=(t,a)=>{if(y===G){for(let u=v===RAEUBER?6:5;u>1;u--)L.push(f|t<<7|u<<14|a<<18)}else L.push(f|t<<7|a<<18)};
    if(!b[t]&&(!nur||y===G)){zu(t,0);if(!nur&&(y===anf||(v===HORDE&&!w&&y===0))&&!b[t+d])L.push(f|(t+d)<<7|(y===0&&v===HORDE?0:DOPPEL)<<18)}
    for(let i=-1;i<2;i+=2){const q=t+i;if(q&0x88)continue;if(b[q]){if((b[q]&8)!==w)zu(q,0)}else if(q===this.ep)L.push(f|q<<7|EP<<18)}continue}
   const D=RICHT[k],lang=k>2&&k<6;for(let i=0;i<D.length;i++){let t=f+D[i];while(!(t&0x88)){const c=b[t];if(c){if((c&8)!==w)L.push(f|t<<7);break}if(!nur)L.push(f|t<<7);if(!lang)break;t+=D[i]}}
   if(k===K&&!nur&&v!==RAEUBER)for(let i=0;i<2;i++){const r=this.ro[s*2+i];if(r>=0&&this.rochadeFrei(f,r,i))L.push(f|r<<7|ROCHADE<<18)}}
  if(v===EINSETZ&&!nur){const H=this.hand[s];for(let p=5;p>0;p--)if(H[p])for(let t=0;t<120;t++){if(t&0x88){t+=7;continue}if(b[t]||(p===P&&(t<8||t>111)))continue;L.push(p|t<<7|DROP<<18)}}
  return L}
 rochadeFrei(k,r,i){const y=this.w?112:0,kz=y+(i?2:6),rz=y+(i?3:5),b=this.b,a=Math.min(k,r,kz,rz),e=Math.max(k,r,kz,rz);for(let q=a;q<=e;q++)if(b[q]&&q!==k&&q!==r)return false;
  const at=q=>{if(this.v===ATOM){const o=this.k[(this.w^8)>>3];if(o>=0&&Math.max(Math.abs((o&7)-(q&7)),Math.abs((o>>4)-(q>>4)))<=1)return false}return this.angriff(q,this.w^8)};
  const K_=b[k];b[k]=0;let ok=true;for(let q=Math.min(k,kz);q<=Math.max(k,kz)&&ok;q++)if(at(q))ok=false;b[k]=K_;return ok}
 // Ist der gerade ausgeführte Zug (Gegner jetzt am Zug) erlaubt?
 erlaubt(z){const s=this.w^8,v=this.v,k=this.k[s>>3];if(v===RAEUBER)return true;if(v===HORDE&&s===0)return true;if(v===ATOM){if(k<0)return false;if(this.k[this.w>>3]<0)return true;if(this.nahe())return true;return!this.angriff(k,this.w)}
  if(v===RENNEN&&this.schach(this.w))return false;return!this.angriff(k,this.w)}
 ende(){const v=this.v,g=this.w^8;if(v===HUEGEL){const k=this.k[g>>3];if(k===51||k===52||k===67||k===68)return g?-1:1}
  if(v===DREI&&this.sch[g>>3]>=3)return g?-1:1;if(v===ATOM&&this.k[this.w>>3]<0)return g?-1:1;
  if(v===HORDE&&!this.anz[0])return-1;if(v===RAEUBER&&!this.anz[this.w>>3])return this.w?-1:1;
  if(v===RENNEN){const a=this.k[0]>=112,c=this.k[1]>=112;if(a&&c)return 0;if(c)return-1;if(a){if(!this.w)return 1;/* Schwarz darf noch gleichziehen */const L=this.roh();let r=false;for(const z of L){if(von(z)!==this.k[1]||nach(z)<112)continue;this.zieh(z);r=this.erlaubt(z);this.zurueck();if(r)break}return r?null:1}}
  return null} // 1 Weiß gewinnt, -1 Schwarz, 0 remis, null geht weiter
 zuege(){if(this.ende()!==null)return[];let L=this.roh();if(this.v===RAEUBER){const S=L.filter(z=>this.b[nach(z)]||artV(z)&EP);if(S.length)L=S;return L}
  return L.filter(z=>{if(this.v===ATOM&&(this.b[von(z)]&7)===K&&this.b[nach(z)]&&!(artV(z)&ROCHADE))return false;this.zieh(z);const ok=this.erlaubt(z);this.zurueck();return ok})}
 // {e: 1/-1/0, g: Grund} oder null
 ergebnis(){const e=this.ende(),v=this.v;if(e!==null)return{e,g:{1:'huegel',2:'drei',3:'raeuber',4:'atom',5:'horde',6:'rennen'}[v]};const L=this.zuege();if(!L.length){const s=this.w?1:-1;if(v===RAEUBER)return{e:-s,g:'raeuber'};if(this.schach())return{e:s,g:'matt'};return{e:0,g:'patt'}}
  if(this.halb>=100)return{e:0,g:'50'};const h=this.ver[this.ver.length-1];let n=0;for(let i=this.ver.length-1;i>=Math.max(0,this.ver.length-1-this.halb);i-=2)if(this.ver[i]===h)n++;if(n>=3)return{e:0,g:'dreimal'};
  if(v===NORMAL||v===DREI&&0){let kl=0;for(let i=0;i<128;i++){if(i&0x88)continue;const k=this.b[i]&7;if(k===P||k===R||k===Q)return null;if(k===N||k===B)kl++}if(kl<=1)return{e:0,g:'material'}}return null}
 uci(z){const F=s=>'abcdefgh'[s&7]+((s>>4)+1),a=artV(z);if(a&DROP)return ZEI[von(z)]+'@'+F(nach(z));return F(von(z))+F(nach(z))+(um(z)?ZEI[um(z)|8]:'')}
 // Deutsche Kurzschrift
 san(z){const DE=' BSLTDK',F=s=>'abcdefgh'[s&7]+((s>>4)+1),a=artV(z),f=von(z),t=nach(z);let o;if(a&ROCHADE)o=t>f?'0-0':'0-0-0';else if(a&DROP)o=(f===P?'':DE[f])+'@'+F(t);else{const k=this.b[f]&7,s=this.b[t]||a&EP?'x':'';if(k===P)o=(s?F(f)[0]+'x':'')+F(t)+(um(z)?DE[um(z)]:'');else{const M=this.zuege().filter(q=>!(artV(q)&(DROP|ROCHADE))&&nach(q)===t&&von(q)!==f&&this.b[von(q)]===this.b[f]);o=DE[k]+(M.length?!M.some(q=>(von(q)&7)===(f&7))?F(f)[0]:!M.some(q=>von(q)>>4===f>>4)?F(f)[1]:F(f):'')+s+F(t)}}
  this.zieh(z);const r=this.schach();if(r)o+=this.zuege().length?'+':'#';this.zurueck();return o}
}
function start960(n){const A=Array(8).fill('');let q=n%4;n>>=2;A[q*2+1]='b';q=n%4;n>>=2;A[q*2]='b';const frei=()=>[...A.keys()].filter(i=>!A[i]);q=n%6;n=n/6|0;A[frei()[q]]='q';const S=[[0,1],[0,2],[0,3],[0,4],[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]][n],F=frei();A[F[S[0]]]='n';A[F[S[1]]]='n';const G=frei();A[G[0]]='r';A[G[1]]='k';A[G[2]]='r';const r=A.join('');return`${r}/pppppppp/8/8/8/8/PPPPPPPP/${r.toUpperCase()} w KQkq -`}

// ---------- Computergegner ----------
const MATT=30000,TTN=1<<19,ttK=new Int32Array(TTN),ttD=new Int32Array(TTN),ttM=new Int32Array(TTN),hist=new Int32Array(16*128),killer=new Int32Array(256);
let kn=0,bis=0,stopp=false,maxK=1e9;
function wert(S){const v=S.v,b=S.b;let ph=Math.min(24,S.ph),s;
 if(v===RAEUBER){let m=0;for(let f=0;f<120;f++){if(f&0x88){f+=7;continue}const p=b[f];if(p)m+=(p&8?1:-1)*[0,100,130,110,150,130,90][p&7]}return(S.w?-m:m)+(S.anz[S.w>>3]<S.anz[(S.w^8)>>3]?30:0)}
 s=(S.mg*ph+S.eg*(24-ph))/24;
 // Freibauern, Läuferpaar, offene Linien, Schutz des Königs, Beweglichkeit
 const bl=[0,0],bw=new Uint8Array(16);for(let f=16;f<112;f++){if(f&0x88){f+=7;continue}if((b[f]&7)===P)bw[(b[f]&8)|(f&7)]++}
 let m=0;for(let f=0;f<120;f++){if(f&0x88){f+=7;continue}const p=b[f];if(!p)continue;const c=p&8,k=p&7,x=f&7,g=c?-1:1;
  if(k===P){if(v===HORDE)continue;if(bw[c|x]>1)m-=g*8;if(!(x&&bw[c|x-1])&&!(x<7&&bw[c|x+1]))m-=g*11;let frei=true;for(let q=f+(c?-16:16);!(q&0x88)&&frei;q+=c?-16:16)for(let i=-1;i<2;i++)if(!((q+i)&0x88)&&b[q+i]===(P|(c^8))){frei=false;break}if(frei){const y=c?7-(f>>4):f>>4;m+=g*(y*y*(ph<12?3:1.6)+4)}}
  else if(k<6){const D=RICHT[k];let n=0;for(let i=0;i<D.length;i++){let q=f+D[i];while(!(q&0x88)){if(b[q]){if((b[q]&8)!==c)n++;break}n++;if(k===N)break;q+=D[i]}}m+=g*n*(k===Q?1.5:k===R?2.4:4);if(k===B&&++bl[c>>3]===2)m+=g*32;if(k===R&&!bw[c|x])m+=g*(bw[(c^8)|x]?10:20)}
  else if(k===K&&ph>8){const d=c?-16:16;let sch=0;for(let i=-1;i<2;i++){const q=f+d+i;if(!(q&0x88)&&b[q]===(P|c))sch++;if(x+i>=0&&x+i<8&&!bw[c|x+i])sch-=.8}m+=g*sch*11}}
 s+=m;
 const mi=k=>k<0?0:6-Math.max(Math.abs((k&7)-3.5),Math.abs((k>>4)-3.5))*2;
 if(v===HUEGEL){s+=(mi(S.k[0])**2-mi(S.k[1])**2)*7}
 else if(v===DREI)s+=[0,130,420,0][S.sch[0]]-[0,130,420,0][S.sch[1]];
 else if(v===RENNEN){s=s*.35+(S.k[0]>>4)*110-(S.k[1]>>4)*110}
 else if(v===EINSETZ){const H=[0,110,300,300,420,850];for(let p=1;p<6;p++)s+=H[p]*(S.hand[0][p]-S.hand[1][p])}
 else if(v===ATOM){s*=1.1}
 else if(v===HORDE)s+=250;
 return Math.round(S.w?-s:s)+8}
const istSchlag=(S,z)=>S.b[nach(z)]&&!(artV(z)&(ROCHADE))||artV(z)&EP||um(z);
function ordne(S,L,tt,p){const n=L.length,O=new Array(n);for(let i=0;i<n;i++){const z=L[i],c=artV(z)&ROCHADE?0:S.b[nach(z)];O[i]=z===tt?1e9:c?1e8+(c&7)*100-(S.b[von(z)]&7):um(z)===Q?9e7:z===killer[p*2]?8e7:z===killer[p*2+1]?7e7:hist[(artV(z)&DROP?von(z)|S.w:S.b[von(z)])<<7|nach(z)]}
 const I=[...O.keys()].sort((a,b)=>O[b]-O[a]);return I.map(i=>L[i])}
const pruefZeit=()=>{if((++kn&1023)===0&&performance.now()>bis||kn>maxK)stopp=true};
const mattWert=(e,S,p)=>e===0?0:(e>0)===(S.w===0)?MATT-p:p-MATT;
function qs(S,a,b,p,t){pruefZeit();if(stopp)return 0;const e=S.ende();if(e!==null)return mattWert(e,S,p);const v=S.v,sch=v!==RAEUBER&&S.schach();let s=wert(S);
 if(v===RAEUBER){const L=S.zuege();if(!L.length)return MATT-p;if(!(S.b[nach(L[0])]||artV(L[0])&EP)||t<=0)return s;for(const z of L){S.zieh(z);const x=-qs(S,-b,-a,p+1,t-1);S.zurueck();if(stopp)return 0;if(x>=b)return x;if(x>a)a=x}return a}
 if(!sch||t<-2){if(s>=b)return s;if(s>a)a=s;if(t<-6)return a}let L=ordne(S,S.roh(!sch),0,p),n=0;
 for(const z of L){const c=S.b[nach(z)];if(!sch&&c&&v===NORMAL&&!um(z)){if(s+WM[c&7]+150<a)continue;if((S.b[von(z)]&7)>(c&7)+0&&(c&7)<4&&S.angriff(nach(z),S.w^8)&&WM[S.b[von(z)]&7]>WM[c&7]+60)continue}if(v===ATOM&&(S.b[von(z)]&7)===K&&c)continue;S.zieh(z);if(!S.erlaubt(z)){S.zurueck();continue}n++;const x=-qs(S,-b,-a,p+1,t-1);S.zurueck();if(stopp)return 0;if(x>=b)return x;if(x>a)a=x}
 if(sch&&!n&&!S.zuege().length)return p-MATT;return a}
function such(S,t,a,b,p,nul){pruefZeit();if(stopp)return 0;const v=S.v,e=S.ende();if(e!==null)return mattWert(e,S,p);
 const h=S.ver[S.ver.length-1];if(p){if(S.halb>=100)return 0;for(let i=S.ver.length-3,n=S.halb-2;i>=0&&n>=0;i-=2,n-=2)if(S.ver[i]===h)return 0}
 const sch=v!==RAEUBER&&S.schach();if(sch&&p<40)t++;if(t<=0)return qs(S,a,b,p,4);
 const i=(h^S.h2)&TTN-1,key=S.h2^h*7;let tt=0;if(ttK[i]===key){tt=ttM[i];const d=ttD[i],dd=d&255,fl=d>>8&3;let w=d>>10;if(w>MATT-500)w-=p;else if(w<500-MATT)w+=p;if(p&&dd>=t&&b-a<2&&(fl===0||fl===1&&w>=b||fl===2&&w<=a))return w}
 const pv=b-a>1,s=sch?0:wert(S);
 if(!pv&&!sch&&p&&t<4&&v!==RAEUBER&&s-110*t>=b&&Math.abs(b)<MATT-500)return s;
 if(!pv&&!sch&&nul&&t>=3&&s>=b&&(v===NORMAL||v===HUEGEL||v===DREI||v===EINSETZ)&&S.ph>4){const ep=S.ep;S.ep=-1;S.w^=8;S.ver.push(S.schluessel());const hb=S.halb;S.halb=0;const x=-such(S,t-3-(t>6?1:0),-b,-b+1,p+1,false);S.halb=hb;S.ver.pop();S.w^=8;S.ep=ep;if(stopp)return 0;if(x>=b)return x>MATT-500?b:x}
 let L=v===RAEUBER?S.zuege():S.roh();if(v===RAEUBER&&!L.length)return MATT-p;L=ordne(S,L,tt,p);let best=-1e9,bz=0,n=0;const a0=a;
 for(const z of L){if(v===ATOM&&(S.b[von(z)]&7)===K&&S.b[nach(z)]&&!(artV(z)&ROCHADE))continue;const ru=!istSchlag(S,z),hi=(artV(z)&DROP?von(z)|S.w:S.b[von(z)])<<7|nach(z);S.zieh(z);if(!S.erlaubt(z)){S.zurueck();continue}n++;let x;
  if(n===1)x=-such(S,t-1,-b,-a,p+1,true);else{let r=0;if(ru&&t>2&&n>3&&!sch){r=1+(n>8?1:0)+(t>6&&n>16?1:0);if(hist[hi]>4000)r--;if(S.schach())r=0}x=-such(S,t-1-r,-a-1,-a,p+1,true);if(!stopp&&r&&x>a)x=-such(S,t-1,-a-1,-a,p+1,true);if(!stopp&&x>a&&x<b)x=-such(S,t-1,-b,-a,p+1,true)}
  S.zurueck();if(stopp)return 0;if(x>best){best=x;bz=z;if(x>a){a=x;if(a>=b){if(ru){if(killer[p*2]!==z){killer[p*2+1]=killer[p*2];killer[p*2]=z}hist[hi]+=t*t;if(hist[hi]>5e7)for(let q=0;q<hist.length;q++)hist[q]>>=3}break}}}}
 if(!n)return sch?p-MATT:0;
 let w=best;if(w>MATT-500)w+=p;else if(w<500-MATT)w-=p;ttK[i]=key;ttM[i]=bz;ttD[i]=Math.min(255,Math.max(0,t))|(best>=b?1:best>a0?0:2)<<8|w<<10;return best}
// Bester Zug. o = {ms, tiefe, rausch: Zufall in Hundertstel Bauern, patzer: Wahrscheinlichkeit für einen unbedachten Zug, zufall}
function denke(S,o={}){const R_=o.zufall||Math.random,L=S.zuege();if(!L.length)return null;if(L.length===1&&!o.wert)return{z:L[0],w:0,t:0};kn=0;stopp=false;maxK=o.knoten||1e9;bis=performance.now()+(o.ms||1000);hist.fill(0);killer.fill(0);ttK.fill(0);
 if(o.rausch){ // schwächere Gegner: jeden Zug einzeln bewerten, dann mit Zufall wählen
  const W=L.map(z=>{S.zieh(z);const x=-such(S,(o.tiefe||1)-1,-1e6,1e6,1,false);S.zurueck();return{z,x:stopp?-9999:x}});const m=Math.max(...W.map(q=>q.x));
  if(R_()<(o.patzer||0)&&m<MATT-500){const C=W.filter(q=>q.x>m-450&&q.x>500-MATT);if(C.length)return{z:C[Math.floor(R_()*C.length)].z,w:m,t:1}}
  let b=W[0],bx=-1e9;for(const q of W){const x=q.x>MATT-500?1e8+q.x:q.x+(R_()+R_()-1)*o.rausch;if(x>bx){bx=x;b=q}}return{z:b.z,w:b.x,t:o.tiefe||1}}
 let best={z:L[0],w:0,t:0};for(let t=1;t<=(o.tiefe||40);t++){const w=such(S,t,-1e6,1e6,0,false);if(stopp&&t>1)break;const h=S.ver[S.ver.length-1],i=(h^S.h2)&TTN-1;const z=ttM[i];if(L.includes(z))best={z,w,t,kn};if(Math.abs(w)>MATT-500&&t>MATT-Math.abs(w)||performance.now()>bis-(o.ms||1000)*.45)break}
 return best}
const api={Partie,start960,denke,NORMAL,HUEGEL,DREI,RAEUBER,ATOM,HORDE,RENNEN,EINSETZ,von,nach,um,artV,EP,DOPPEL,ROCHADE,DROP,ZEI,GRUND,START,get knoten(){return kn}};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else if(typeof document!=='undefined')root.SS=api;
else root.onmessage=e=>{const d=e.data;try{const S=new Partie(d.v,d.fen);for(const u of d.zuege){const z=S.zuege().find(q=>S.uci(q)===u);if(!z)break;S.zieh(z)}const r=denke(S,d.o);root.postMessage({id:d.id,z:r&&S.uci(r.z),w:r&&r.w,t:r&&r.t})}catch(x){root.postMessage({id:d.id,z:null,f:String(x)})}};
})(typeof window!=='undefined'?window:globalThis);
