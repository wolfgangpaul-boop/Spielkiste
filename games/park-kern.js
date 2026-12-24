// Pfotenpark: Spielregeln der Dreierreihen (ohne Bild und Ton, läuft auch in Node).
// Ein Zug liefert eine Liste von Ereignissen, die park.html nacheinander zeigt:
//   {t:'weg',…} Steine verschwinden · {t:'fall',…} Steine rutschen nach · {t:'honig',…} · {t:'mischen',…}
// Steine: {id,c,k}  c = Farbe 0–5 (−1 = keine), k = 'n' Frucht, 'h'/'v' Rakete quer/hoch, 'b' Knallkugel, 'l' Hummel, 'r' Zauberkugel, 'e' Eichel
// Hindernisse (statt Stein): kiste, stein, eis, honig, knospe mit Treffern hp. Unter dem Stein: laub 0–2. Über dem Stein: ranke.
(function(root){
'use strict';
const HP={kiste:1,stein:3,eis:1,honig:1,knospe:3};
const rngVon=s=>{s=(s>>>0)||1;return()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};

class Spiel{
 // L: {w,h,feld:[Zeilen],farben:[…],ziele:{f0:20,…},zuege}
 constructor(L,rng){
  this.L=L;this.w=L.w;this.h=L.h;this.n=L.w*L.h;this.rng=rng||Math.random;this.nid=1;
  const n=this.n;this.da=new Array(n).fill(false);this.p=new Array(n).fill(null);this.bl=new Array(n).fill(null);this.laub=new Array(n).fill(0);this.ranke=new Array(n).fill(false);
  this.zuege=L.zuege;this.ziel={...L.ziele};
  const nuss=[];
  for(let i=0;i<n;i++){const z=L.feld[i/this.w|0][i%this.w];if(z==='#')continue;this.da[i]=true;
   if(z==='l'||z==='R')this.laub[i]=1;if(z==='L')this.laub[i]=2;if(z==='r'||z==='R')this.ranke[i]=true;
   if(z==='k')this.bl[i]={t:'kiste',hp:1};if(z==='K')this.bl[i]={t:'kiste',hp:2};if(z==='s')this.bl[i]={t:'stein',hp:3};if(z==='e')this.bl[i]={t:'eis',hp:1};if(z==='h')this.bl[i]={t:'honig',hp:1};if(z==='b')this.bl[i]={t:'knospe',hp:3};
   if(z==='n')nuss.push(i)}
  // Mengen, die sich aus dem Feld ergeben
  for(const k of Object.keys(this.ziel))if(this.ziel[k]===true)this.ziel[k]=this.zaehle(k);
  this.nussRest=(this.ziel.nuss||0)-nuss.length;
  for(const i of nuss)this.p[i]={id:this.nid++,c:-1,k:'e'};
  this.fuelle();
 }
 zaehle(k){let s=0;for(let i=0;i<this.n;i++){if(k==='laub')s+=this.laub[i]?1:0;else if(k==='ranke')s+=this.ranke[i]?1:0;else if(this.bl[i]&&this.bl[i].t===k)s++}return s}
 farbe(){const f=this.L.farben;return f[this.rng()*f.length|0]}
 // Anfang: keine fertige Reihe, aber mindestens ein möglicher Zug
 fuelle(){for(let v=0;v<80;v++){
   for(let i=0;i<this.n;i++)if(this.da[i]&&!this.bl[i]&&!(this.p[i]&&this.p[i].k!=='n'))this.p[i]=null;
   for(let i=0;i<this.n;i++){if(!this.da[i]||this.bl[i]||this.p[i])continue;let c,g=0;do{c=this.farbe()}while(this.passt(i,c)&&g++<30);this.p[i]={id:this.nid++,c,k:'n'}}
   if(!this.gruppen().length&&this.zuegeAlle(1).length)return true}return false}
 passt(i,c){const w=this.w,x=i%w,y=i/w|0,f=(a,b)=>a>=0&&b>=0&&a<w&&b<this.h&&this.p[b*w+a]&&this.p[b*w+a].c===c;
  return f(x-1,y)&&f(x-2,y)||f(x,y-1)&&f(x,y-2)||f(x-1,y)&&f(x,y-1)&&f(x-1,y-1)||f(x+1,y)&&f(x,y-1)&&f(x+1,y-1)}
 klon(){const s=Object.create(Spiel.prototype);Object.assign(s,this);s.p=this.p.map(p=>p&&{...p});s.bl=this.bl.map(b=>b&&{...b});s.laub=this.laub.slice();s.ranke=this.ranke.slice();s.ziel={...this.ziel};return s}
 nb(a,b){const w=this.w,dx=Math.abs(a%w-b%w),dy=Math.abs((a/w|0)-(b/w|0));return dx+dy===1}
 frei(i){return this.da[i]&&this.p[i]&&!this.ranke[i]}
 get gewonnen(){for(const k in this.ziel)if(this.ziel[k]>0)return false;return true}

 // ---------- Reihen, Vierecke und was daraus wird ----------
 gruppen(vor){const{w,h,p}=this,lauf=[],cAt=i=>p[i]&&p[i].k==='n'?p[i].c:-9;
  for(let y=0;y<h;y++)for(let x=0;x<w;){const c=cAt(y*w+x);let e=x+1;while(e<w&&cAt(y*w+e)===c)e++;if(c>=0&&e-x>=3)lauf.push({d:'h',c,z:Array.from({length:e-x},(_,k)=>y*w+x+k)});x=e}
  for(let x=0;x<w;x++)for(let y=0;y<h;){const c=cAt(y*w+x);let e=y+1;while(e<h&&cAt(e*w+x)===c)e++;if(c>=0&&e-y>=3)lauf.push({d:'v',c,z:Array.from({length:e-y},(_,k)=>(y+k)*w+x)});y=e}
  for(let y=0;y<h-1;y++)for(let x=0;x<w-1;x++){const i=y*w+x,c=cAt(i);if(c>=0&&cAt(i+1)===c&&cAt(i+w)===c&&cAt(i+w+1)===c)lauf.push({d:'q',c,z:[i,i+1,i+w,i+w+1]})}
  if(!lauf.length)return[];
  // zusammenhängende Läufe gleicher Farbe vereinen
  const an=new Map(),gr=[];
  for(const l of lauf){const t=new Set();for(const i of l.z)if(an.has(i))t.add(an.get(i));let g;if(t.size){const a=[...t];g=a[0];for(const o of a.slice(1)){g.l.push(...o.l);for(const i of o.z){g.z.add(i);an.set(i,g)}o.tot=true}}else{g={c:l.c,l:[],z:new Set()};gr.push(g)}
   g.l.push(l);for(const i of l.z){g.z.add(i);an.set(i,g)}}
  return gr.filter(g=>!g.tot).map(g=>{const z=[...g.z],lh=Math.max(0,...g.l.filter(l=>l.d==='h').map(l=>l.z.length)),lv=Math.max(0,...g.l.filter(l=>l.d==='v').map(l=>l.z.length)),q=g.l.some(l=>l.d==='q');
   const k=lh>=5||lv>=5?'r':lh&&lv?'b':lh===4?'v':lv===4?'h':q?'l':null;
   let at=null;if(k){at=(vor||[]).find(i=>g.z.has(i)&&!this.ranke[i]);if(at===undefined||at===null){const o=z.filter(i=>!this.ranke[i]);at=o.length?o[o.length>>1]:null}}
   return{c:g.c,z,k:at===null?null:k,at}})}

 // ---------- Eine Explosionswelle ausrechnen und anwenden ----------
 // start: {gruppen:[…], akt:[{i,k,t,…}], treffer:[{i,t}]}
 welle(start){
  const{w,h}=this,ev={t:'weg',steine:[],neu:[],block:[],laub:[],ranke:[],fx:[]},weg=new Map(),dmg=new Set(),rk=new Set(),ziele=new Set(),q=[];let gen=0;
  const inn=(x,y)=>x>=0&&y>=0&&x<w&&y<h;
  const block=(i,t,src)=>{const b=this.bl[i];if(!b||b.hp<=0||dmg.has(src+'_'+i))return;dmg.add(src+'_'+i);b.hp--;
   if(b.hp<=0&&b.t==='knospe')for(let k=0;k<3;k++)q.push({k:'flug',i,t:t+.15+k*.1});
   ev.block.push({i,t,a:b.t,hp:b.hp})};
  const treffer=(i,t,src)=>{if(!this.da[i])return;if(this.bl[i]){block(i,t,src);return}const p=this.p[i];if(!p)return;
   if(rk.has(i))return;if(this.ranke[i]){this.ranke[i]=false;rk.add(i);ev.ranke.push({i,t});return}
   if(p.k==='e'||weg.has(i))return;weg.set(i,t);if(p.k!=='n'&&!p.aus){p.aus=true;q.push({k:p.k,i,t:t+.07})}};
  const zielFeld=()=>{let best=-1,bw=0;for(let i=0;i<this.n;i++){if(!this.da[i]||weg.has(i)||ziele.has(i))continue;const v=this.wert(i)+this.rng()*.5;if((this.p[i]&&this.p[i].k!=='e'||this.bl[i])&&v>bw){bw=v;best=i}}if(best>=0)ziele.add(best);return best};
  const haeufig=()=>{const z={};for(let i=0;i<this.n;i++){const p=this.p[i];if(p&&p.k==='n'&&!weg.has(i))z[p.c]=(z[p.c]||0)+1+(this.ziel['f'+p.c]>0?.6:0)}let b=-1,bv=0;for(const c in z)if(z[c]>bv){bv=z[c];b=+c}return b};
  for(const g of start.gruppen||[]){const src='m'+gen++;
   for(const i of g.z){treffer(i,0,src);const x=i%w,y=i/w|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(inn(x+a,y+b)){const j=(y+b)*w+x+a;if(this.bl[j])block(j,.05,src)}}
   if(g.k)ev.neu.push({i:g.at,k:g.k,aus:g.z})}
  for(const a of start.akt||[]){const p=a.stein===undefined?this.p[a.i]:null;if(p&&p.k!=='n'&&p.k!=='e'&&!weg.has(a.i)&&!this.ranke[a.i]){p.aus=true;weg.set(a.i,a.t||0)}q.push({t:0,...a})}
  for(const a of start.treffer||[])treffer(a.i,a.t||0,'z');
  while(q.length){q.sort((a,b)=>a.t-b.t);const a=q.shift(),x=a.i%w,y=a.i/w|0,src='a'+gen++,t=a.t;
   const zeile=yy=>{if(yy<0||yy>=h)return;ev.fx.push({k:'h',i:yy*w+x,t});for(let c=0;c<w;c++)treffer(yy*w+c,t+Math.abs(c-x)*.055,src)},spalte=xx=>{if(xx<0||xx>=w)return;ev.fx.push({k:'v',i:y*w+xx,t});for(let r=0;r<h;r++)treffer(r*w+xx,t+Math.abs(r-y)*.055,src)};
   const kreis=(r,ecke)=>{ev.fx.push({k:'b',i:a.i,t,r});for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++)if(inn(x+dx,y+dy)&&!(ecke&&Math.abs(dx)===r&&Math.abs(dy)===r))treffer((y+dy)*w+x+dx,t+.05+Math.hypot(dx,dy)*.03,src)};
   const flug=mit=>{const j=zielFeld();if(j<0)return;ev.fx.push({k:'l',i:a.i,j,t,mit});if(mit)q.push({k:mit,i:j,t:t+.55,stein:1});else q.push({k:'stich',i:j,t:t+.55})};
   if(a.k==='h')zeile(y);else if(a.k==='v')spalte(x);else if(a.k==='b')kreis(2,true);
   else if(a.k==='l'){ev.fx.push({k:'puff',i:a.i,t});for(const[c,d]of[[1,0],[-1,0],[0,1],[0,-1]])if(inn(x+c,y+d))treffer((y+d)*w+x+c,t+.04,src);flug()}
   else if(a.k==='flug')flug(a.mit);else if(a.k==='stich')treffer(a.i,t,src);
   else if(a.k==='kreuz'){zeile(y);spalte(x)}else if(a.k==='kreuz3'){for(let d=-1;d<=1;d++){zeile(y+d);spalte(x+d)}}else if(a.k==='gross')kreis(3,true);
   else if(a.k==='alles'){ev.fx.push({k:'alles',i:a.i,t});for(let i=0;i<this.n;i++)treffer(i,t+.2+Math.hypot(i%w-x,(i/w|0)-y)*.07,src)}
   else if(a.k==='r'){const c=a.c===undefined?haeufig():a.c,l=[];for(let i=0;i<this.n;i++)if(this.p[i]&&this.p[i].k==='n'&&this.p[i].c===c&&!weg.has(i))l.push(i);l.sort((m,n)=>Math.hypot(m%w-x,(m/w|0)-y)-Math.hypot(n%w-x,(n/w|0)-y));
     ev.fx.push({k:'r',i:a.i,t,z:l,c});
     l.forEach((i,k)=>{const tt=t+.25+k*.035;if(a.wird&&!this.ranke[i]){const kk=a.wird==='h'||a.wird==='v'?(this.rng()<.5?'h':'v'):a.wird;const p=this.p[i];this.zaehl(p.c);p.k=kk;p.c=-1;ev.fx.push({k:'wird',i,t:tt,wird:kk});q.push({k:'zuende',i,t:t+.75+k*.09})}else treffer(i,tt,src)})}
   else if(a.k==='zuende'){const p=this.p[a.i];if(p&&!weg.has(a.i)&&!p.aus){p.aus=true;weg.set(a.i,t);q.push({k:p.k,i:a.i,t})}}
  }
  // anwenden
  for(const[i,t]of weg){const p=this.p[i];ev.steine.push({i,t,id:p.id,c:p.c,k:p.k});if(p.k==='n')this.zaehl(p.c);this.p[i]=null;if(this.laub[i]){this.laub[i]--;ev.laub.push({i,t,rest:this.laub[i]});if(!this.laub[i])this.zaehl('laub')}}
  for(const r of ev.ranke)this.zaehl('ranke');
  for(let i=0;i<this.n;i++)if(this.bl[i]&&this.bl[i].hp<=0){if(this.bl[i].t==='honig')this.honigWeg=true;else this.zaehl(this.bl[i].t);this.bl[i]=null}
  if('honig'in this.ziel)this.ziel.honig=this.zaehle('honig');
  for(const s of ev.neu){const p={id:this.nid++,c:-1,k:s.k};s.id=p.id;this.p[s.i]=p}
  ev.dauer=Math.max(0,...ev.steine.map(s=>s.t),...ev.block.map(s=>s.t),...ev.fx.map(f=>f.t+(f.k==='l'?.55:f.k==='h'||f.k==='v'?.2:.1)));
  ev.ziel={...this.ziel};this.letzte=ev;return ev}
 zaehl(c){const k=typeof c==='number'?'f'+c:c;if(this.ziel[k]>0)this.ziel[k]--}

 // ---------- Nachrutschen ----------
 fall(){const{w,h,p,da,bl}=this,bew=new Map(),raus=[];let tick=0,alles=[];
  const unten=i=>{for(let j=i+w;j<this.n;j+=w)if(da[j])return false;return true};
  const oben=(x,y)=>{for(let r=y-1;r>=0;r--)if(da[r*w+x])return r;return -1};
  const kommt=(x,y)=>{for(let r=y-1;r>=0;r--){const j=r*w+x;if(!da[j])continue;if(bl[j]||this.ranke[j])return false;if(p[j])return true}return true};
  const merk=(q,vx,vy,x,y)=>{let b=bew.get(q.id);if(!b){b={id:q.id,c:q.c,k:q.k,weg:[[vx,vy,tick]]};bew.set(q.id,b)}const l=b.weg[b.weg.length-1];if(l[2]!==tick)b.weg.push([vx,vy,tick]);b.weg.push([x,y,tick+1])};
  for(;;){
   for(;tick<200;tick++){let reg=false;const zog=new Set();
    for(let y=h-1;y>=0;y--)for(let x=0;x<w;x++){const i=y*w+x;if(!da[i]||p[i]||bl[i])continue;const r=oben(x,y);
     if(r<0){const q=this.neuerStein(x);p[i]=q;zog.add(q.id);merk(q,x,y-1,x,y);bew.get(q.id).neu=true;reg=true;continue}
     const j=r*w+x,q=p[j];
     if(q&&!this.ranke[j]&&!bl[j]){if(zog.has(q.id)){reg=true;continue}p[i]=q;p[j]=null;zog.add(q.id);merk(q,x,r,x,y);reg=true;continue}
     if(!kommt(x,y)&&y>0){const s=this.rng()<.5?[-1,1]:[1,-1];for(const d of s){const xx=x+d;if(xx<0||xx>=w)continue;const jj=(y-1)*w+xx,qq=p[jj];if(qq&&da[jj]&&!this.ranke[jj]&&!zog.has(qq.id)){p[i]=qq;p[jj]=null;zog.add(qq.id);merk(qq,xx,y-1,x,y);reg=true;break}}}
     else if(kommt(x,y))reg=true}
    if(!reg)break}
   let ei=false;for(let i=0;i<this.n;i++)if(p[i]&&p[i].k==='e'&&unten(i)){raus.push({id:p[i].id,i,tick});p[i]=null;this.zaehl('nuss');ei=true}
   if(!ei)break}
  alles=[...bew.values()];return alles.length||raus.length?{t:'fall',bew:alles,raus,ticks:tick,ziel:{...this.ziel}}:null}
 neuerStein(){
  if(this.nussRest>0){const an=this.p.filter(q=>q&&q.k==='e').length;if(an===0||an<2&&this.rng()<.04){this.nussRest--;return{id:this.nid++,c:-1,k:'e'}}}
  return{id:this.nid++,c:this.farbe(),k:'n'}}

 // ---------- Züge ----------
 darf(a,b){if(!this.nb(a,b)||!this.frei(a)||!this.frei(b))return false;const A=this.p[a],B=this.p[b],s=k=>k!=='n'&&k!=='e';if(s(A.k)||s(B.k))return true;
  this.p[a]=B;this.p[b]=A;const ok=this.beruehrt(a)||this.beruehrt(b);this.p[a]=A;this.p[b]=B;return ok}
 beruehrt(i){const p=this.p[i];if(!p||p.k!=='n')return false;const w=this.w,h=this.h,x=i%w,y=i/w|0,c=p.c,f=(a,b)=>{if(a<0||b<0||a>=w||b>=h)return false;const q=this.p[b*w+a];return!!q&&q.k==='n'&&q.c===c};
  let l=1;for(let a=x-1;f(a,y);a--)l++;for(let a=x+1;f(a,y);a++)l++;if(l>2)return true;l=1;for(let b=y-1;f(x,b);b--)l++;for(let b=y+1;f(x,b);b++)l++;if(l>2)return true;
  for(const[a,b]of[[1,1],[1,-1],[-1,1],[-1,-1]])if(f(x+a,y)&&f(x,y+b)&&f(x+a,y+b))return true;return false}
 zuegeAlle(max){const o=[],w=this.w;for(let i=0;i<this.n;i++){if(!this.frei(i))continue;if(i%w<w-1&&this.darf(i,i+1))o.push([i,i+1]);if(i+w<this.n&&this.darf(i,i+w))o.push([i,i+w]);const k=this.p[i].k;if(k!=='n'&&k!=='e')o.push([i,i]);if(max&&o.length>=max)return o}return o}
 // Erste Welle eines Zugs (a===b: Sonderstein antippen)
 anfang(a,b){const s=k=>k!=='n'&&k!=='e';
  if(a===b)return this.welle({akt:[{i:a,k:this.p[a].k}]});
  const A=this.p[a],B=this.p[b];this.p[a]=B;this.p[b]=A; // A liegt jetzt auf b
  if(s(A.k)&&s(B.k)){const ks=[A.k,B.k],hat=k=>ks.includes(k),rak=k=>k==='h'||k==='v',i=b;A.aus=B.aus=true;
   const beide=x=>this.welle({akt:[{i:a,k:'leer'},...x]});
   if(A.k==='r'&&B.k==='r')return beide([{i,k:'alles'}]);
   if(hat('r'))return beide([{i,k:'r',wird:ks.find(k=>k!=='r')}]);
   if(A.k==='l'&&B.k==='l')return beide([0,.1,.2].map(t=>({i,k:'flug',t})));
   if(hat('l'))return beide([{i,k:'flug',mit:ks.find(k=>k!=='l')}]);
   if(A.k==='b'&&B.k==='b')return beide([{i,k:'gross'}]);
   if(hat('b'))return beide([{i,k:'kreuz3'}]);
   return beide([{i,k:'kreuz'}])}
  const i=s(A.k)?b:s(B.k)?a:-1;
  if(i>=0){const p=this.p[i],o=this.p[i===a?b:a];return this.welle({akt:[{i,k:p.k,...(p.k==='r'?{c:o.k==='n'?o.c:undefined}:{})}],gruppen:p.k==='r'?[]:this.gruppen([a,b])})}
  return this.welle({gruppen:this.gruppen([b,a])})}
 zug(a,b){if(this.zuege<=0)return null;if(a===b){if(!this.frei(a)||'ne'.includes(this.p[a].k))return null}else if(!this.darf(a,b))return null;
  this.zuege--;this.honigWeg=false;const ev=[this.anfang(a,b)];this.nach(ev);
  if('honig'in this.ziel&&this.ziel.honig>0&&!this.honigWeg&&!this.gewonnen)this.honigWaechst(ev);
  this.pruefMischen(ev);return ev}
 nach(ev){for(let k=0;k<60;k++){const f=this.fall();if(f)ev.push(f);const g=this.gruppen();if(!g.length)break;const e=this.welle({gruppen:g});e.kette=k+2;ev.push(e)}}
 honigWaechst(ev){const w=this.w,k=[];for(let i=0;i<this.n;i++){if(!this.bl[i]||this.bl[i].t!=='honig')continue;const x=i%w;for(const j of[x?i-1:-1,x<w-1?i+1:-1,i-w,i+w])if(j>=0&&j<this.n&&this.da[j]&&this.p[j]&&this.p[j].k==='n'&&!this.ranke[j])k.push([i,j])}
  if(!k.length)return;const[i,j]=k[this.rng()*k.length|0];const id=this.p[j].id;this.p[j]=null;this.bl[j]={t:'honig',hp:1};this.ziel.honig=this.zaehle('honig');ev.push({t:'honig',i,j,id,ziel:{...this.ziel}})}
 // Kein Zug mehr möglich: Früchte neu mischen (Sondersteine bleiben)
 pruefMischen(ev){if(this.zuegeAlle(1).length)return;const pl=[],st=[];for(let i=0;i<this.n;i++)if(this.p[i]&&this.p[i].k==='n'&&!this.ranke[i]){pl.push(i);st.push(this.p[i])}
  for(let v=0;v<120;v++){for(let i=st.length-1;i>0;i--){const j=this.rng()*(i+1)|0;[st[i],st[j]]=[st[j],st[i]]}if(v>60)st.forEach(s=>s.c=this.farbe());pl.forEach((i,k)=>this.p[i]=st[k]);if(!this.gruppen().length&&this.zuegeAlle(1).length)break}
  ev.push({t:'mischen',steine:pl.map(i=>({i,id:this.p[i].id,c:this.p[i].c}))})}
 // Wie viel ein Treffer auf dieses Feld fürs Ziel bringt
 wert(i){const z=this.ziel,b=this.bl[i];if(b)return z[b.t]>0?3.2:b.t==='knospe'?1.5:.7;let v=.12;if(this.laub[i]&&z.laub>0)v+=2.6;if(this.ranke[i])v+=z.ranke>0?2.6:.6;const p=this.p[i];if(p&&p.k==='n'&&z['f'+p.c]>0)v+=1;
  if(z.nuss>0){for(let j=i-this.w;j>=0;j-=this.w)if(this.p[j]&&this.p[j].k==='e'){v+=1.3;break}}return v}

 // ---------- Tiere helfen (kostet keinen Zug) ----------
 bestes(art){const w=this.w,h=this.h,s=(l)=>l.reduce((a,i)=>a+(this.da[i]?this.wert(i):0),0);let b=0,bv=-1;
  if(art==='h')for(let y=0;y<h;y++){const v=s(Array.from({length:w},(_,x)=>y*w+x));if(v>bv){bv=v;b=y*w+(w>>1)}}
  if(art==='v')for(let x=0;x<w;x++){const v=s(Array.from({length:h},(_,y)=>y*w+x));if(v>bv){bv=v;b=(h>>1)*w+x}}
  if(art[0]==='b'){const r=+art[1];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const l=[];for(let d=-r;d<=r;d++)for(let e=-r;e<=r;e++)if(x+e>=0&&x+e<w&&y+d>=0&&y+d<h)l.push((y+d)*w+x+e);const v=s(l)-Math.hypot(x-w/2,y-h/2)*.01;if(v>bv){bv=v;b=y*w+x}}}
  return b}
 helfer(art){const w=this.w,mitte=(this.h>>1)*w+(w>>1),A=[];let ev;const zuf=(n,f)=>{const l=[];for(let i=0;i<this.n;i++)if(this.frei(i)&&f(i))l.push([this.rng(),i]);return l.sort((a,b)=>a[0]-b[0]).slice(0,n).map(x=>x[1])};
  if(art==='reihe')A.push({i:this.bestes('h'),k:'h',stein:1});
  else if(art==='spalte')A.push({i:this.bestes('v'),k:'v',stein:1});
  else if(art==='reihen'){const i=this.bestes('h'),y=i/w|0;A.push({i,k:'h',stein:1});if(y>0)A.push({i:i-w,k:'h',stein:1,t:.12});if(y<this.h-1)A.push({i:i+w,k:'h',stein:1,t:.24})}
  else if(art==='spalten'){const i=this.bestes('v'),x=i%w;A.push({i,k:'v',stein:1});if(x>0)A.push({i:i-1,k:'v',stein:1,t:.12});if(x<w-1)A.push({i:i+1,k:'v',stein:1,t:.24})}
  else if(art==='hummeln'||art==='schwarm')for(let k=0;k<(art==='schwarm'?7:4);k++)A.push({i:mitte,k:'flug',t:k*.09,stein:1});
  else if(art==='kreis')A.push({i:this.bestes('b2'),k:'b',stein:1});
  else if(art==='grosskreis')A.push({i:this.bestes('b3'),k:'gross',stein:1});
  else if(art==='kreuz')A.push({i:this.bestes('b1'),k:'kreuz3',stein:1});
  else if(art==='farbe')A.push({i:mitte,k:'r',stein:1});
  else{const bo=art.startsWith('bomben'),neu=zuf(+art.slice(-1)||(bo?3:4),i=>this.p[i].k==='n');ev={t:'wird',z:neu.map((i,k)=>{const p=this.p[i];this.zaehl(p.c);p.k=bo?'b':k%2?'h':'v';p.c=-1;return{i,id:p.id,k:p.k,t:k*.12}}),ziel:{...this.ziel}};return[ev]}
  ev=[this.welle({akt:A})];this.nach(ev);this.pruefMischen(ev);return ev}
 // Nach dem Sieg: übrige Züge werden zu Raketen und Kugeln und gehen hoch
 feuerwerk(n){const ev=[],l=[];for(let i=0;i<this.n;i++)if(this.frei(i)&&this.p[i].k==='n')l.push([this.rng(),i]);l.sort((a,b)=>a[0]-b[0]);const z=l.slice(0,n).map(([,i],k)=>{const p=this.p[i];p.k=k%4===3?'b':k%2?'h':'v';p.c=-1;return{i,id:p.id,k:p.k,t:k*.09}});
  if(z.length)ev.push({t:'wird',z,ziel:{...this.ziel}});
  const an=[];for(let i=0;i<this.n;i++)if(this.frei(i)&&!'ne'.includes(this.p[i].k))an.push({i,k:'zuende',t:an.length*.12,stein:1});
  if(an.length){ev.push(this.welle({akt:an}));const f=this.fall();if(f)ev.push(f)}return ev}
}

// ---------- Rechenspieler: findet gute Züge (für Hinweise und um die Zugzahl jedes Levels auszurechnen) ----------
const SW={r:7,b:4.5,h:3,v:3,l:2.6};
function bewerte(S,a,b){const s=S.klon();s.rng=()=>.5;let v=0;const k0=S.p[a].k,k1=S.p[b].k,e=s.anfang(a,b);
 for(const x of e.steine)v+=S.p[x.i]||true?S.wert(x.i):0;for(const x of e.block)v+=S.ziel[x.a]>0?3.2:x.a==='knospe'?1.5:.8;for(const x of e.ranke)v+=S.ziel.ranke>0?2.6:.8;for(const x of e.neu)v+=SW[x.k];
 // Sondersteine nicht für Kleinigkeiten verbrauchen
 if(k0!=='n'&&k0!=='e')v-=SW[k0]*1.1;if(a!==b&&k1!=='n'&&k1!=='e')v-=SW[k1]*.6;return v+(a/S.n)*.4}
function besterZug(S,schlamp=0){let b=null,bv=-1e9;for(const z of S.zuegeAlle()){const v=bewerte(S,z[0],z[1])*(1-schlamp*S.rng());if(v>bv){bv=v;b=z}}return b}
// Spielt ein Level bis zum Ziel; liefert die gebrauchten Züge (höchstens max)
// team: Tiere, die mitspielen: [{c Frucht, need Ladung, art Kraft}]
function probelauf(L,rng,max=60,schlamp=.45,team=[]){const S=new Spiel({...L,zuege:max},rng),T=team.map(t=>({...t,v:t.need*.15})),lade=ev=>{for(const e of ev)if(e.t==='weg')for(const s of e.steine)if(s.k==='n')for(const t of T)if(t.c===s.c)t.v++};
 while(S.zuege>0&&!S.gewonnen){const h=T.find(t=>t.v>=t.need);if(h){h.v=0;S.helfer(h.art);continue}const z=besterZug(S,schlamp);if(!z)return max+1;lade(S.zug(z[0],z[1]))}return S.gewonnen?max-S.zuege:max+1}

// ---------- Level ----------
// Jedes Level entsteht aus seiner Nummer: Form des Felds, Hindernisse, Ziele. Die Zugzahl steht in park-tabelle.js,
// ausgerechnet mit dem Rechenspieler (Projektdateien spielkiste/plan/park-tests/tabelle.js).
const FORMEN={
 voll:()=>0,
 ecken:(x,y,w,h)=>(x===0||x===w-1)&&(y===0||y===h-1),
 rund:(x,y,w,h)=>Math.min(x,w-1-x)+Math.min(y,h-1-y)<2,
 taille:(x,y,w,h)=>(x===0||x===w-1)&&Math.abs(y-(h-1)/2)<=1,
 fenster:(x,y,w,h)=>Math.abs(x-(w-1)/2)<=.5&&Math.abs(y-(h-1)/2)<=.5,
 augen:(x,y,w,h)=>y===(h>>1)-1&&(x===1||x===w-2),
 kelch:(x,y,w,h)=>y>=h-2&&Math.min(x,w-1-x)<y-(h-3),
 giebel:(x,y,w)=>y<2&&Math.min(x,w-1-x)<2-y,
 kreuz:(x,y,w,h)=>Math.min(x,w-1-x)<2&&Math.min(y,h-1-y)<2,
 kerben:(x,y,w,h)=>(x===0||x===w-1)&&y%3===1,
 boden:(x,y,w,h)=>y===h-1&&Math.abs(x-(w-1)/2)<=1,
 krone:(x,y,w)=>y===0&&x%2===1};
const MUSTER={ // Reihenfolge, in der Felder belegt werden (kleine Werte zuerst), immer spiegelgleich
 unten:(x,y,w,h)=>-y*10+Math.abs(x-(w-1)/2),
 mitte:(x,y,w,h)=>Math.hypot(x-(w-1)/2,(y-(h-1)/2)*1.05),
 rand:(x,y,w,h)=>Math.min(x,w-1-x)*10-y*.1,
 saeulen:(x,y,w,h)=>(Math.min(x,w-1-x)%2?0:100)-y,
 schach:(x,y,w,h)=>((x+y)%2?100:0)+Math.abs(y-h*.6),
 ring:(x,y,w,h)=>Math.abs(Math.max(Math.abs(x-(w-1)/2)*1.15,Math.abs(y-(h-1)/2))-2.4),
 streifen:(x,y,w,h)=>(y%3===1?0:100)-y*.5,
 winkel:(x,y,w,h)=>Math.abs(h-2-y-Math.min(x,w-1-x))};
const AB={laub:3,kiste:8,nuss:12,ranke:21,kiste2:26,honig:41,knospe:50,stein:61,eis:81};
const NEU={3:'laub',4:'laub',8:'kiste',9:'kiste',12:'nuss',13:'nuss',21:'ranke',22:'ranke',26:'kiste2',41:'honig',42:'honig',50:'knospe',51:'knospe',61:'stein',62:'stein',81:'eis',82:'eis'};
const ZEICHEN={kiste:'k',kiste2:'K',stein:'s',eis:'e',honig:'h',knospe:'b',ranke:'r',laub:'l'};
function thema(n){if(NEU[n])return NEU[n];const r=rngVon(n*7919+13),l=Object.keys(AB).filter(k=>AB[k]<=n);if(n<8)return n<3||n%2?'':'laub';if(r()<.14)return'';return l[(n*5+(n/l.length|0)*3)%l.length]}
function bau(n,extra=0,wahl={}){
 const r=rngVon(n*104729+extra*31+7),pick=l=>l[r()*l.length|0],wo=Math.min(5,(n-1)/20|0);
 const w=wahl.w||(n<6?6:n<30?7:pick([7,7,8])),h=wahl.h||(n<6?7:n<20?8:pick([8,8,9]));
 const fl=n<=2?['voll']:n<8?['voll','ecken']:n<20?['voll','ecken','rund','taille','boden']:Object.keys(FORMEN),form=FORMEN[wahl.form||pick(fl)];
 const f=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>form(x,y,w,h)?'#':'.'));
 const farben=[0,1,2,3,4,5],nf=wahl.farben||(n<=6?4:n>60&&r()<.12?6:r()<.12?4:5);while(farben.length>nf)farben.splice(r()*farben.length|0,1);
 const ziele={},t1=wahl.thema!==undefined?wahl.thema:thema(n),haupt=[];if(t1)haupt.push(t1);
 // zweites Hindernis ab Level 16, ein drittes ab Level 70
 const auf=Object.keys(AB).filter(k=>AB[k]<n-2&&k!==t1&&!(k[0]==='k'&&t1[0]==='k'&&t1!=='knospe'&&k!=='knospe'));if(!wahl.rein){if(t1&&auf.length&&n>=16&&!NEU[n]&&r()<.62)haupt.push(auf.splice(r()*auf.length|0,1)[0]);if(auf.length&&n>=70&&r()<.3)haupt.push(auf.splice(r()*auf.length|0,1)[0])}
 const lege=(k,anz,ms)=>{const m=MUSTER[ms||pick(Object.keys(MUSTER))],l=[];for(let y=0;y<h;y++)for(let x=0;x<=(w-1)/2;x++)l.push([m(x,y,w,h)+r()*.3,x,y]);l.sort((a,b)=>a[0]-b[0]);let z=0;
  for(const[,x,y]of l){if(z>=anz)break;const xs=x===w-1-x?[x]:[x,w-1-x];if(k!=='laub'&&k!=='ranke'&&y<2)continue;for(const X of xs){const c=f[y][X];if(k==='laub'){if(c==='.'){f[y][X]='l';z++}else if(c==='r'){f[y][X]='R';z++}}else if(k==='ranke'){if(c==='.'){f[y][X]='r';z++}else if(c==='l'){f[y][X]='R';z++}}else if(c==='.'){f[y][X]=ZEICHEN[k];z++}}}};
 const st=Math.min(1,n/90),viel=haupt.length>1?.7:1;
 for(const k of haupt){
  if(k==='laub'){const v=(n<8?8:14+st*14+r()*8)*viel;lege('laub',v);if(n>30&&r()<.4)for(const z of f)for(let x=0;x<=(w-1)/2;x++)if(z[x]==='l'&&z[w-1-x]==='l'&&r()<.4)z[x]=z[w-1-x]='L';ziele.laub=true}
  else if(k==='nuss')ziele.nuss=n<16?2:2+(r()*(2+st*2)|0);
  else if(k==='kiste'||k==='kiste2'){lege(k,(n<12?6:8+st*6+r()*5)*viel);ziele.kiste=true}
  else if(k==='ranke'){lege(k,(6+st*6+r()*5)*viel);ziele.ranke=true}
  else if(k==='honig'){lege(k,(4+st*3+r()*4)*viel,pick(['unten','mitte','rand']));ziele.honig=true}
  else if(k==='knospe'){lege(k,2+(r()*3|0)*2,pick(['schach','ring','winkel','rand']));ziele.knospe=true}
  else if(k==='stein'){lege(k,(3+r()*4)*viel,pick(['unten','winkel','mitte','saeulen']));ziele.stein=true}
  else if(k==='eis'){lege(k,(8+r()*8)*viel,pick(['streifen','unten','ring','mitte']));ziele.eis=true}}
 // Früchte sammeln: allein im Mittelpunkt oder als Beigabe
 const nz=!t1?(n===1?1:n<8?2:2+(r()*2|0)):n>=20?1:haupt.length>1?(r()<.4?1:0):(r()<.7?1:0);
 const fr=farben.slice();for(let k=0;k<nz&&Object.keys(ziele).length<4;k++){const c=fr.splice(r()*fr.length|0,1)[0];ziele['f'+c]=n===1?14:Math.round((t1?14:22/Math.sqrt(nz)+4)+st*8+r()*8)}
 if(n===1){farben.length=4;delete ziele.laub}
 return{w,h,feld:f.map(z=>z.join('')),farben,ziele}}
const zielzuege=n=>n<6?7+n:n%10===0?26:n%5===0?24:18+(n*7%6);
// Früchteziele strecken oder kürzen
const mal=(L,k)=>{const z={...L.ziele};for(const q in z)if(q[0]==='f')z[q]=Math.max(8,Math.round(z[q]*k));return{...L,ziele:z}};
// Zugzahl aus vielen Probespielen. q = Anteil der Probespiele, die es schaffen sollen
// Mit welchen Tieren man ungefähr bei diesem Level ankommt
const teamFuer=(n,L)=>{const a=n<3?[]:n<18?['reihe']:n<45?['reihe','hummeln']:n<100?['reihe','hummeln','kreis']:['reihen','schwarm','grosskreis'];return a.map((art,k)=>({art,c:L.farben[k%L.farben.length],need:n<18?25:n<45?23:n<100?21:17}))};
function messe(L,n,q,spiele,max=50,team=[]){const rng=rngVon(n*31+5),l=[];for(let i=0;i<spiele;i++)l.push(probelauf(L,rng,max,.45,team));l.sort((a,b)=>a-b);const Q=p=>l[Math.min(l.length-1,Math.floor(p*l.length))];return{zuege:Q(q),s3:Q(.3),s2:Q(.6),mitte:Q(.5),s75:Q(.75)}}
const anteil=n=>n<=10?.97:n%10===0?.55:n%5===0?.7:.84;
const T=()=>(typeof self!=='undefined'&&self.PARK_TABELLE)||null,FEST=1000;
const spiegel=L=>({...L,feld:L.feld.map(z=>[...z].reverse().join(''))});
function level(n){
 // Nach Level 1000 kommen die Level 101 bis 1000 wieder: gespiegelt und mit anderen Früchten
 const rund=n>FEST?Math.floor((n-FEST-1)/(FEST-100))+1:0,m=rund?101+(n-FEST-1)%(FEST-100):n,t=T()[m-1];let L=mal(bau(m,t[4]||0),(t[3]||100)/100);
 if(rund){const v=(rund*(1+m%5))%6,f=c=>(+c+v)%6,z={};for(const k in L.ziele)z[k[0]==='f'?'f'+f(k[1]):k]=L.ziele[k];L={...L,farben:L.farben.map(f),ziele:z};if(rund%2)L=spiegel(L)}
 L.n=n;L.zuege=t[0];L.rest3=t[1];L.rest2=t[2];L.schwer=n%10===0?2:n%5===0?1:0;if(n<=6){L.rest3=Math.max(3,L.rest3-6);L.rest2=Math.max(1,L.rest3-3)}return L}
// Tagesrätsel und Freies Spiel: Zugzahl gleich im Gerät ausrechnen (rund 0,2 Sekunden)
function frisch(n,wahl={},q=.8,spiele=24){let L=bau(n,0,wahl),tm=teamFuer(60,L),e=messe(L,n,q,spiele,45,tm);
 for(let v=0;v<4&&(e.zuege>36||e.zuege<10);v++){L=e.zuege>36?mal(bau(n,v+1,wahl),.7):mal(L,1.6);e=messe(L,n+v,q,spiele,45,tm)}
 L.n=n;L.zuege=Math.min(40,Math.max(10,e.zuege+1));L.rest3=Math.max(1,L.zuege-e.s3);L.rest2=Math.max(0,L.zuege-e.s2);if(L.rest3<=L.rest2)L.rest3=L.rest2+1;L.schwer=0;return L}
// Tagesrätsel: für alle gleich, darum mit nur einem helfenden Tier ausgerechnet (so weit ist man nach wenigen Leveln).
// Fast jeder Probelauf soll es schaffen; zwei Sterne gibt es in drei von vier Fällen, drei Sterne knapp in jedem zweiten.
function tages(n){let L=bau(n),e;const eins=L=>[{art:'reihe',c:L.farben[0],need:25}],miss=v=>e=messe(L,n+v,.95,32,45,eins(L));miss(0);
 for(let v=0;v<4&&(e.zuege>34||e.zuege<12);v++){L=e.zuege>34?mal(bau(n,v+1),.7):mal(L,1.6);miss(v)}
 L.n=n;L.zuege=Math.min(40,Math.max(12,e.zuege+2));L.rest3=Math.max(2,L.zuege-e.mitte);L.rest2=Math.max(1,L.zuege-e.s75);if(L.rest3<=L.rest2)L.rest3=L.rest2+1;L.schwer=0;return L}

const Kern={Spiel,rngVon,besterZug,probelauf,HP,bau,mal,messe,teamFuer,anteil,zielzuege,level,frisch,tages,NEU,AB,FORMEN};
if(typeof module!=='undefined'&&module.exports)module.exports=Kern;else root.ParkKern=Kern;
})(typeof self!=='undefined'?self:this);
